import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";
import { seedDatabase } from "./seed.tsx";
import { registerRoutes } from "./routes.tsx";

const app = new Hono();

// Initialize Supabase clients
const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseServiceKey =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";

const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceKey,
);

// Enable logger
app.use("*", logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);



// Auth middleware - extracts and verifies JWT token
const authMiddleware = async (c: any, next: any) => {
  const authHeader = c.req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json(
      {
        error:
          "Authorization header missing or invalid during authentication",
      },
      401,
    );
  }

  const token = authHeader.split(" ")[1];

  try {
    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      console.log(
        "Authentication error during token verification:",
        error,
      );
      return c.json(
        {
          error:
            "Invalid or expired token during authentication",
        },
        401,
      );
    }

    // Attach user to context
    c.set("user", user);
    c.set("token", token);

    await next();
  } catch (error) {
    console.log(
      "Unexpected error during authentication:",
      error,
    );
    return c.json(
      { error: "Authentication failed with unexpected error" },
      401,
    );
  }
};

// Permission middleware - checks user role
const requirePermission = (permission: string) => {
  return async (c: any, next: any) => {
    const user = c.get("user");

    if (!user) {
      return c.json(
        {
          error: "User not authenticated for permission check",
        },
        401,
      );
    }

    // Get user role from metadata
    const userRole = user.user_metadata?.role || "user";

    // Define permission mappings
    const rolePermissions: Record<string, string[]> = {
      admin: [
        "manage_companies",
        "manage_categories",
        "manage_games",
        "view_reports",
        "manage_users",
        "purchase_games",
        "review_games",
        "view_purchase_history",
      ],
      user: [
        "purchase_games",
        "review_games",
        "view_purchase_history",
      ],
    };

    const permissions = rolePermissions[userRole] || [];

    if (!permissions.includes(permission)) {
      return c.json(
        {
          error: `Permission denied. Required permission: ${permission}. User role: ${userRole}`,
        },
        403,
      );
    }

    c.set("userRole", userRole);
    await next();
  };
};

// Health check endpoint
app.get("/make-server-23051d03/health", (c) => {
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// Seed database endpoint (for initial setup)
app.post("/make-server-23051d03/seed", async (c) => {
  try {
    const result = await seedDatabase();
    return c.json(result);
  } catch (error) {
    console.log("Error in seed endpoint:", error);
    return c.json(
      { success: false, error: "Failed to seed database" },
      500,
    );
  }
});

// ===== AUTHENTICATION ROUTES =====

// Sign up endpoint
app.post("/make-server-23051d03/auth/signup", async (c) => {
  try {
    const { name, email, password, role } = await c.req.json();

    if (!name || !email || !password) {
      return c.json(
        {
          error:
            "Missing required fields: name, email, or password during signup",
        },
        400,
      );
    }

    if (password.length < 6) {
      return c.json(
        {
          error: "Password must be at least 6 characters long",
        },
        400,
      );
    }

    // Determine role (default to user, allow admin for setup)
    const userRole =
      role === "admin" && email === "admin@synthx.com"
        ? "admin"
        : "user";

    // Create user with Supabase Auth
    const { data, error } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        user_metadata: {
          name,
          role: userRole,
          joinDate: new Date().toISOString().split("T")[0],
        },
        email_confirm: true, // Auto-confirm since email server not configured
      });

    if (error) {
      console.log("Signup error during user creation:", error);
      return c.json(
        {
          error: `Failed to create user during signup: ${error.message}`,
        },
        400,
      );
    }

    // Store additional user data in KV
    await kv.set(`users:${data.user.id}`, {
      id: data.user.id,
      name,
      email,
      role: userRole,
      joinDate: new Date().toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    });

    return c.json({
      success: true,
      user: {
        id: data.user.id,
        name,
        email,
        role: userRole,
      },
    });
  } catch (error) {
    console.log("Unexpected error during signup:", error);
    return c.json(
      { error: "Signup failed with unexpected error" },
      500,
    );
  }
});

// Login endpoint
app.post("/make-server-23051d03/auth/login", async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json(
        {
          error:
            "Missing required fields: email or password during login",
        },
        400,
      );
    }

    // Sign in with Supabase Auth
    const supabaseClient = createClient(
      supabaseUrl,
      supabaseAnonKey,
    );
    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

    if (error || !data.session) {
      console.log("Login error during authentication:", error);
      console.log("Login attempt for email:", email);
      console.log(
        "Error details:",
        error?.message || "No session returned",
      );
      return c.json(
        {
          error: "Invalid email or password during login",
          hint: "Execute o wizard de setup se for a primeira vez!",
        },
        401,
      );
    }

    // Get user data from KV store
    const userData = await kv.get(`users:${data.user.id}`);
    const userRole = data.user.user_metadata?.role || "user";

    return c.json({
      success: true,
      token: data.session.access_token,
      user: {
        id: data.user.id,
        name: data.user.user_metadata?.name || "",
        email: data.user.email,
        role: userRole,
        joinDate: data.user.user_metadata?.joinDate || "",
      },
    });
  } catch (error) {
    console.log("Unexpected error during login:", error);
    return c.json(
      { error: "Login failed with unexpected error" },
      500,
    );
  }
});

// Verify token endpoint
app.get(
  "/make-server-23051d03/auth/verify",
  authMiddleware,
  async (c) => {
    try {
      const user = c.get("user");
      const userData = await kv.get(`users:${user.id}`);
      const userRole = user.user_metadata?.role || "user";

      return c.json({
        success: true,
        user: {
          id: user.id,
          name: user.user_metadata?.name || "",
          email: user.email,
          role: userRole,
          joinDate: user.user_metadata?.joinDate || "",
        },
      });
    } catch (error) {
      console.log("Error during token verification:", error);
      return c.json(
        { error: "Token verification failed" },
        500,
      );
    }
  },
);

// ===== COMPANIES ROUTES =====

// Get all companies
app.get("/make-server-23051d03/companies", async (c) => {
  try {
    const companies = await kv.getByPrefix("companies:");
    return c.json({
      success: true,
      companies: companies || [],
    });
  } catch (error) {
    console.log("Error fetching companies:", error);
    return c.json({ error: "Failed to fetch companies" }, 500);
  }
});

// Get single company
app.get("/make-server-23051d03/companies/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const company = await kv.get(`companies:${id}`);

    if (!company) {
      return c.json({ error: "Company not found" }, 404);
    }

    return c.json({ success: true, company });
  } catch (error) {
    console.log("Error fetching company:", error);
    return c.json({ error: "Failed to fetch company" }, 500);
  }
});

// Create company (admin only)
app.post(
  "/make-server-23051d03/companies",
  authMiddleware,
  requirePermission("manage_companies"),
  async (c) => {
    try {
      const { name, founded, description } = await c.req.json();

      if (!name || !founded) {
        return c.json(
          {
            error:
              "Missing required fields: name or founded year",
          },
          400,
        );
      }

      const companyId = `company-${Date.now()}`;
      const company = {
        id: companyId,
        name,
        founded,
        description: description || "",
        games: 0,
        revenue: "R$ 0",
        createdAt: new Date().toISOString(),
      };

      await kv.set(`companies:${companyId}`, company);

      return c.json({ success: true, company });
    } catch (error) {
      console.log("Error creating company:", error);
      return c.json({ error: "Failed to create company" }, 500);
    }
  },
);

// Update company (admin only)
app.put(
  "/make-server-23051d03/companies/:id",
  authMiddleware,
  requirePermission("manage_companies"),
  async (c) => {
    try {
      const id = c.req.param("id");
      const updates = await c.req.json();

      const company = await kv.get(`companies:${id}`);
      if (!company) {
        return c.json({ error: "Company not found" }, 404);
      }

      const updatedCompany = {
        ...company,
        ...updates,
        id, // Preserve ID
        updatedAt: new Date().toISOString(),
      };

      await kv.set(`companies:${id}`, updatedCompany);

      return c.json({ success: true, company: updatedCompany });
    } catch (error) {
      console.log("Error updating company:", error);
      return c.json({ error: "Failed to update company" }, 500);
    }
  },
);

// Delete company (admin only)
app.delete(
  "/make-server-23051d03/companies/:id",
  authMiddleware,
  requirePermission("manage_companies"),
  async (c) => {
    try {
      const id = c.req.param("id");

      const company = await kv.get(`companies:${id}`);
      if (!company) {
        return c.json({ error: "Company not found" }, 404);
      }

      await kv.del(`companies:${id}`);

      return c.json({
        success: true,
        message: "Company deleted successfully",
      });
    } catch (error) {
      console.log("Error deleting company:", error);
      return c.json({ error: "Failed to delete company" }, 500);
    }
  },
);

// ===== CATEGORIES ROUTES =====

// Get all categories
app.get("/make-server-23051d03/categories", async (c) => {
  try {
    const categories = await kv.getByPrefix("categories:");
    return c.json({
      success: true,
      categories: categories || [],
    });
  } catch (error) {
    console.log("Error fetching categories:", error);
    return c.json({ error: "Failed to fetch categories" }, 500);
  }
});

// Create category (admin only)
app.post(
  "/make-server-23051d03/categories",
  authMiddleware,
  requirePermission("manage_categories"),
  async (c) => {
    try {
      const { name, description } = await c.req.json();

      if (!name) {
        return c.json(
          { error: "Missing required field: name" },
          400,
        );
      }

      const categoryId = `category-${Date.now()}`;
      const category = {
        id: categoryId,
        name,
        description: description || "",
        games: 0,
        active: true,
        createdAt: new Date().toISOString(),
      };

      await kv.set(`categories:${categoryId}`, category);

      return c.json({ success: true, category });
    } catch (error) {
      console.log("Error creating category:", error);
      return c.json(
        { error: "Failed to create category" },
        500,
      );
    }
  },
);

// Update category (admin only)
app.put(
  "/make-server-23051d03/categories/:id",
  authMiddleware,
  requirePermission("manage_categories"),
  async (c) => {
    try {
      const id = c.req.param("id");
      const updates = await c.req.json();

      const category = await kv.get(`categories:${id}`);
      if (!category) {
        return c.json({ error: "Category not found" }, 404);
      }

      const updatedCategory = {
        ...category,
        ...updates,
        id,
        updatedAt: new Date().toISOString(),
      };

      await kv.set(`categories:${id}`, updatedCategory);

      return c.json({
        success: true,
        category: updatedCategory,
      });
    } catch (error) {
      console.log("Error updating category:", error);
      return c.json(
        { error: "Failed to update category" },
        500,
      );
    }
  },
);

// Delete category (admin only)
app.delete(
  "/make-server-23051d03/categories/:id",
  authMiddleware,
  requirePermission("manage_categories"),
  async (c) => {
    try {
      const id = c.req.param("id");

      const category = await kv.get(`categories:${id}`);
      if (!category) {
        return c.json({ error: "Category not found" }, 404);
      }

      await kv.del(`categories:${id}`);

      return c.json({
        success: true,
        message: "Category deleted successfully",
      });
    } catch (error) {
      console.log("Error deleting category:", error);
      return c.json(
        { error: "Failed to delete category" },
        500,
      );
    }
  },
);

// ===== GAMES ROUTES =====

// Get all games with enriched data (company and category names) + pagination
app.get("/make-server-23051d03/games", async (c) => {
  try {
    const games = await kv.getByPrefix("games:");
    const categoryFilter = c.req.query("category");
    const companyFilter = c.req.query("company");
    const search = c.req.query("search");
    
    // Pagination params
    const page = parseInt(c.req.query("page") || "1");
    const limit = parseInt(c.req.query("limit") || "20");
    const sortBy = c.req.query("sortBy") || "createdAt";
    const order = c.req.query("order") || "desc";
    
    // Enrich games with company and category names
    let enrichedGames = await Promise.all(
      (games || []).map(async (game: any) => {
        const company = await kv.get(`companies:${game.fk_empresa}`);
        const category = await kv.get(`categories:${game.fk_categoria}`);
        return {
          ...game,
          company: company?.name || 'Unknown',
          category: category?.name || 'Unknown',
        };
      })
    );
    
    // Apply filters if provided
    if (categoryFilter) {
      enrichedGames = enrichedGames.filter(
        (g: any) => g.category.toLowerCase() === categoryFilter.toLowerCase()
      );
    }
    
    if (companyFilter) {
      enrichedGames = enrichedGames.filter(
        (g: any) => g.company.toLowerCase() === companyFilter.toLowerCase()
      );
    }
    
    // Apply search filter (title/description)
    if (search) {
      const searchLower = search.toLowerCase();
      enrichedGames = enrichedGames.filter((g: any) =>
        g.name.toLowerCase().includes(searchLower) ||
        (g.description && g.description.toLowerCase().includes(searchLower))
      );
    }
    
    // Sort
    enrichedGames.sort((a: any, b: any) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      
      if (order === "asc") {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
    
    // Calculate pagination
    const total = enrichedGames.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedGames = enrichedGames.slice(start, end);
    
    return c.json({ 
      success: true, 
      games: paginatedGames,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: end < total,
        hasPrevious: page > 1
      }
    });
  } catch (error) {
    console.log("Error fetching games:", error);
    return c.json({ error: "Failed to fetch games" }, 500);
  }
});

// Get single game with enriched data
app.get("/make-server-23051d03/games/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const game = await kv.get(`games:${id}`);

    if (!game) {
      return c.json({ error: "Game not found" }, 404);
    }

    // Enrich with company and category names
    const company = await kv.get(`companies:${game.fk_empresa}`);
    const category = await kv.get(`categories:${game.fk_categoria}`);
    
    const enrichedGame = {
      ...game,
      company: company?.name || 'Unknown',
      category: category?.name || 'Unknown',
    };

    return c.json({ success: true, game: enrichedGame });
  } catch (error) {
    console.log("Error fetching game:", error);
    return c.json({ error: "Failed to fetch game" }, 500);
  }
});

// Create game (admin only) - Updated to use fk_empresa and fk_categoria
app.post(
  "/make-server-23051d03/games",
  authMiddleware,
  requirePermission("manage_games"),
  async (c) => {
    try {
      const {
        name,
        ano,
        price,
        description,
        fk_empresa,
        fk_categoria,
        image,
        features,
      } = await c.req.json();

      if (
        !name ||
        !ano ||
        !fk_empresa ||
        !fk_categoria ||
        price === undefined
      ) {
        return c.json(
          {
            error:
              "Missing required fields: name, ano, fk_empresa, fk_categoria, or price",
          },
          400,
        );
      }

      // Verify company and category exist
      const company = await kv.get(`companies:${fk_empresa}`);
      const category = await kv.get(`categories:${fk_categoria}`);
      
      if (!company || !category) {
        return c.json(
          { error: "Invalid company or category ID" },
          400,
        );
      }

      const gameId = `game-${Date.now()}`;
      const game = {
        id: gameId,
        name,
        ano: parseInt(ano),
        price: parseFloat(price),
        description: description || "",
        fk_empresa,
        fk_categoria,
        image: image || "",
        features: features || [],
        rating: 0,
        sales: 0,
        reviews: [],
        status: "Ativo",
        createdAt: new Date().toISOString(),
      };

      await kv.set(`games:${gameId}`, game);

      // Return enriched game
      const enrichedGame = {
        ...game,
        company: company.name,
        category: category.name,
      };

      return c.json({ success: true, game: enrichedGame });
    } catch (error) {
      console.log("Error creating game:", error);
      return c.json({ error: "Failed to create game" }, 500);
    }
  },
);

// Update game (admin only)
app.put(
  "/make-server-23051d03/games/:id",
  authMiddleware,
  requirePermission("manage_games"),
  async (c) => {
    try {
      const id = c.req.param("id");
      const updates = await c.req.json();

      const game = await kv.get(`games:${id}`);
      if (!game) {
        return c.json({ error: "Game not found" }, 404);
      }

      const updatedGame = {
        ...game,
        ...updates,
        id,
        updatedAt: new Date().toISOString(),
      };

      await kv.set(`games:${id}`, updatedGame);

      return c.json({ success: true, game: updatedGame });
    } catch (error) {
      console.log("Error updating game:", error);
      return c.json({ error: "Failed to update game" }, 500);
    }
  },
);

// Delete game (admin only)
app.delete(
  "/make-server-23051d03/games/:id",
  authMiddleware,
  requirePermission("manage_games"),
  async (c) => {
    try {
      const id = c.req.param("id");

      const game = await kv.get(`games:${id}`);
      if (!game) {
        return c.json({ error: "Game not found" }, 404);
      }

      await kv.del(`games:${id}`);

      return c.json({
        success: true,
        message: "Game deleted successfully",
      });
    } catch (error) {
      console.log("Error deleting game:", error);
      return c.json({ error: "Failed to delete game" }, 500);
    }
  },
);

// ===== CART ROUTES =====

// Get user's cart
app.get(
  "/make-server-23051d03/cart",
  authMiddleware,
  async (c) => {
    try {
      const user = c.get("user");
      const cart = (await kv.get(`carts:${user.id}`)) || {
        items: [],
      };

      // Enrich cart with game details
      const enrichedItems = await Promise.all(
        (cart.items || []).map(async (item: any) => {
          const game = await kv.get(`games:${item.gameId}`);
          return {
            ...item,
            gameDetails: game,
          };
        }),
      );

      return c.json({
        success: true,
        cart: {
          ...cart,
          items: enrichedItems,
        },
      });
    } catch (error) {
      console.log("Error fetching cart:", error);
      return c.json({ error: "Failed to fetch cart" }, 500);
    }
  },
);

// Add item to cart (carrinho with status 'A' for active)
app.post(
  "/make-server-23051d03/cart/add",
  authMiddleware,
  async (c) => {
    try {
      const user = c.get("user");
      const { gameId } = await c.req.json();

      if (!gameId) {
        return c.json(
          { error: "Missing required field: gameId" },
          400,
        );
      }

      // Verify game exists
      const game = await kv.get(`games:${gameId}`);
      if (!game) {
        return c.json({ error: "Game not found" }, 404);
      }

      // Get or create cart with status 'A' (ativo)
      const cart = (await kv.get(`carts:${user.id}`)) || {
        items: [],
        status: 'A',
        fk_usuario: user.id,
      };

      // Check if game already in cart
      const existingItem = cart.items.find(
        (item: any) => item.gameId === gameId,
      );
      if (existingItem) {
        return c.json({ 
          success: false, 
          message: "Este jogo já está no carrinho",
          alreadyInCart: true 
        }, 200);
      }

      // Add item (item_carrinho) - chave_ativacao will be generated on purchase
      const itemId = `item-${Date.now()}`;
      cart.items.push({
        id: itemId,
        gameId,
        addedAt: new Date().toISOString(),
      });

      // Ensure cart has active status
      cart.status = 'A';

      await kv.set(`carts:${user.id}`, cart);

      return c.json({ success: true, cart });
    } catch (error) {
      console.log("Error adding to cart:", error);
      return c.json({ error: "Failed to add to cart" }, 500);
    }
  },
);

// Remove item from cart
app.delete(
  "/make-server-23051d03/cart/:gameId",
  authMiddleware,
  async (c) => {
    try {
      const user = c.get("user");
      const gameId = c.req.param("gameId");

      const cart = (await kv.get(`carts:${user.id}`)) || {
        items: [],
      };

      cart.items = cart.items.filter(
        (item: any) => item.gameId !== gameId,
      );

      await kv.set(`carts:${user.id}`, cart);

      return c.json({ success: true, cart });
    } catch (error) {
      console.log("Error removing from cart:", error);
      return c.json(
        { error: "Failed to remove from cart" },
        500,
      );
    }
  },
);

// Clear cart
app.delete(
  "/make-server-23051d03/cart",
  authMiddleware,
  async (c) => {
    try {
      const user = c.get("user");
      await kv.set(`carts:${user.id}`, { items: [] });

      return c.json({ success: true, message: "Cart cleared" });
    } catch (error) {
      console.log("Error clearing cart:", error);
      return c.json({ error: "Failed to clear cart" }, 500);
    }
  },
);

// ===== PURCHASE ROUTES =====

// Checkout - create purchase from cart with activation keys
app.post(
  "/make-server-23051d03/purchases/checkout",
  authMiddleware,
  requirePermission("purchase_games"),
  async (c) => {
    try {
      const user = c.get("user");
      const { paymentMethod } = await c.req.json();

      // Get cart
      const cart = (await kv.get(`carts:${user.id}`)) || {
        items: [],
      };

      if (!cart.items || cart.items.length === 0) {
        return c.json({ error: "Cart is empty" }, 400);
      }

      // Calculate total and get game details with activation keys
      let total = 0;
      const games = [];
      const gamesWithKeys = [];

      for (const item of cart.items) {
        const game = await kv.get(`games:${item.gameId}`);
        if (game) {
          const activationKey = generateActivationKey();
          
          const company = await kv.get(`companies:${game.fk_empresa}`);
          const category = await kv.get(`categories:${game.fk_categoria}`);
          
          games.push({
            id: game.id,
            name: game.name,
            price: game.price,
          });
          
          gamesWithKeys.push({
            id: game.id,
            name: game.name,
            price: game.price,
            company: company?.name || 'Unknown',
            category: category?.name || 'Unknown',
            activationKey,
          });
          
          total += game.price;

          // Update game sales count
          game.sales = (game.sales || 0) + 1;
          await kv.set(`games:${item.gameId}`, game);
        }
      }

      // Create purchase (venda) with quantidade
      const purchaseId = `purchase-${Date.now()}`;
      const purchase = {
        id: purchaseId,
        userId: user.id,
        userName: user.user_metadata?.name || user.email,
        games,
        gamesWithKeys,
        total,
        quantidade: games.length,
        paymentMethod: paymentMethod || "Cartão de Crédito",
        status: "Concluída",
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      await kv.set(`purchases:${purchaseId}`, purchase);

      // Add to user's purchase list
      const userPurchases =
        (await kv.get(`purchases:user:${user.id}`)) || [];
      userPurchases.push(purchaseId);
      await kv.set(`purchases:user:${user.id}`, userPurchases);

      // Update cart status to 'F' (finalizado) and link to purchase
      await kv.set(`carts:${user.id}`, { 
        items: [],
        status: 'F',
        fk_venda: purchaseId,
        lastPurchaseDate: new Date().toISOString()
      });

      return c.json({ success: true, purchase });
    } catch (error) {
      console.log("Error during checkout:", error);
      return c.json({ error: "Checkout failed" }, 500);
    }
  },
);

// Get user's purchase history
app.get(
  "/make-server-23051d03/purchases/history",
  authMiddleware,
  requirePermission("view_purchase_history"),
  async (c) => {
    try {
      const user = c.get("user");

      const purchaseIds =
        (await kv.get(`purchases:user:${user.id}`)) || [];
      const purchases = await Promise.all(
        purchaseIds.map(
          async (id: string) => await kv.get(`purchases:${id}`),
        ),
      );

      return c.json({
        success: true,
        purchases: purchases.filter((p) => p !== null),
      });
    } catch (error) {
      console.log("Error fetching purchase history:", error);
      return c.json(
        { error: "Failed to fetch purchase history" },
        500,
      );
    }
  },
);

// Get all purchases (admin only)
app.get(
  "/make-server-23051d03/purchases",
  authMiddleware,
  requirePermission("view_reports"),
  async (c) => {
    try {
      const purchases = await kv.getByPrefix(
        "purchases:purchase-",
      );
      return c.json({
        success: true,
        purchases: purchases || [],
      });
    } catch (error) {
      console.log("Error fetching all purchases:", error);
      return c.json(
        { error: "Failed to fetch purchases" },
        500,
      );
    }
  },
);

// ===== REVIEWS ROUTES =====

// Get reviews for a game
app.get(
  "/make-server-23051d03/reviews/game/:gameId",
  async (c) => {
    try {
      const gameId = c.req.param("gameId");
      const reviews = await kv.getByPrefix(
        `reviews:game:${gameId}:`,
      );

      return c.json({ success: true, reviews: reviews || [] });
    } catch (error) {
      console.log("Error fetching reviews:", error);
      return c.json({ error: "Failed to fetch reviews" }, 500);
    }
  },
);

// Add review to game
app.post(
  "/make-server-23051d03/reviews",
  authMiddleware,
  requirePermission("review_games"),
  async (c) => {
    try {
      const user = c.get("user");
      const { gameId, rating, comment } = await c.req.json();

      if (!gameId || !rating) {
        return c.json(
          {
            error: "Missing required fields: gameId or rating",
          },
          400,
        );
      }

      if (rating < 1 || rating > 5) {
        return c.json(
          { error: "Rating must be between 1 and 5" },
          400,
        );
      }

      // Verify game exists
      const game = await kv.get(`games:${gameId}`);
      if (!game) {
        return c.json({ error: "Game not found" }, 404);
      }

      // Create review
      const reviewId = `review-${Date.now()}`;
      const review = {
        id: reviewId,
        gameId,
        gameName: game.name,
        userId: user.id,
        userName: user.user_metadata?.name || user.email,
        rating,
        comment: comment || "",
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      await kv.set(
        `reviews:game:${gameId}:${reviewId}`,
        review,
      );
      await kv.set(`reviews:${reviewId}`, review);

      // Update game rating
      const gameReviews = await kv.getByPrefix(
        `reviews:game:${gameId}:`,
      );
      const totalRating = gameReviews.reduce(
        (sum: number, r: any) => sum + (r.rating || 0),
        0,
      );
      const avgRating =
        gameReviews.length > 0
          ? totalRating / gameReviews.length
          : 0;

      game.rating = parseFloat(avgRating.toFixed(1));
      game.reviews = gameReviews;
      await kv.set(`games:${gameId}`, game);

      return c.json({ success: true, review });
    } catch (error) {
      console.log("Error creating review:", error);
      return c.json({ error: "Failed to create review" }, 500);
    }
  },
);

// Get all reviews (admin only)
app.get(
  "/make-server-23051d03/reviews",
  authMiddleware,
  requirePermission("view_reports"),
  async (c) => {
    try {
      const reviews = await kv.getByPrefix("reviews:review-");
      return c.json({ success: true, reviews: reviews || [] });
    } catch (error) {
      console.log("Error fetching all reviews:", error);
      return c.json({ error: "Failed to fetch reviews" }, 500);
    }
  },
);

// ===== REPORTS ROUTES =====

// Get top selling games
app.get(
  "/make-server-23051d03/reports/top-games",
  authMiddleware,
  requirePermission("view_reports"),
  async (c) => {
    try {
      const games = await kv.getByPrefix("games:");

      // Sort by sales
      const sorted = (games || [])
        .sort(
          (a: any, b: any) => (b.sales || 0) - (a.sales || 0),
        )
        .slice(0, 10);

      return c.json({ success: true, topGames: sorted });
    } catch (error) {
      console.log("Error fetching top games report:", error);
      return c.json(
        { error: "Failed to fetch top games report" },
        500,
      );
    }
  },
);

// Get top games by company
app.get(
  "/make-server-23051d03/reports/top-games-by-company",
  authMiddleware,
  requirePermission("view_reports"),
  async (c) => {
    try {
      const games = await kv.getByPrefix("games:");
      const companies = await kv.getByPrefix("companies:");

      // Group by company
      const byCompany: Record<string, any[]> = {};

      for (const game of (games || [])) {
        const company = await kv.get(`companies:${game.fk_empresa}`);
        const companyName = company?.name || 'Unknown';
        
        if (!byCompany[companyName]) {
          byCompany[companyName] = [];
        }
        byCompany[companyName].push({
          ...game,
          company: companyName,
        });
      }

      // Get top game for each company
      const topByCompany = Object.entries(byCompany).map(
        ([company, companyGames]) => {
          const sorted = companyGames.sort(
            (a, b) => (b.sales || 0) - (a.sales || 0),
          );
          return {
            company,
            topGame: sorted[0],
            totalSales: companyGames.reduce(
              (sum, g) => sum + (g.sales || 0),
              0,
            ),
          };
        },
      );

      return c.json({
        success: true,
        topGamesByCompany: topByCompany,
      });
    } catch (error) {
      console.log(
        "Error fetching games by company report:",
        error,
      );
      return c.json(
        { error: "Failed to fetch games by company report" },
        500,
      );
    }
  },
);

// Get game rankings
app.get(
  "/make-server-23051d03/reports/rankings",
  authMiddleware,
  requirePermission("view_reports"),
  async (c) => {
    try {
      const games = await kv.getByPrefix("games:");

      // Sort by rating
      const byRating = (games || [])
        .filter((g: any) => g.rating > 0)
        .sort((a: any, b: any) => b.rating - a.rating)
        .slice(0, 10);

      // Sort by sales
      const bySales = (games || [])
        .sort(
          (a: any, b: any) => (b.sales || 0) - (a.sales || 0),
        )
        .slice(0, 10);

      return c.json({
        success: true,
        rankings: {
          byRating,
          bySales,
        },
      });
    } catch (error) {
      console.log("Error fetching rankings report:", error);
      return c.json(
        { error: "Failed to fetch rankings report" },
        500,
      );
    }
  },
);

// Get rankings by category
app.get(
  "/make-server-23051d03/reports/rankings-by-category",
  authMiddleware,
  requirePermission("view_reports"),
  async (c) => {
    try {
      const games = await kv.getByPrefix("games:");

      // Group by category
      const byCategory: Record<string, any[]> = {};

      for (const game of (games || [])) {
        const category = await kv.get(`categories:${game.fk_categoria}`);
        const categoryName = category?.name || 'Unknown';
        
        if (!byCategory[categoryName]) {
          byCategory[categoryName] = [];
        }
        byCategory[categoryName].push({
          ...game,
          category: categoryName,
        });
      }

      // Get rankings for each category
      const categoryRankings = Object.entries(byCategory).map(
        ([category, categoryGames]) => {
          const sorted = categoryGames
            .sort((a, b) => (b.sales || 0) - (a.sales || 0))
            .slice(0, 5);

          return {
            category,
            topGames: sorted,
            totalSales: categoryGames.reduce(
              (sum, g) => sum + (g.sales || 0),
              0,
            ),
          };
        },
      );

      return c.json({
        success: true,
        rankingsByCategory: categoryRankings,
      });
    } catch (error) {
      console.log(
        "Error fetching rankings by category report:",
        error,
      );
      return c.json(
        {
          error: "Failed to fetch rankings by category report",
        },
        500,
      );
    }
  },
);

// Get sales statistics
app.get(
  "/make-server-23051d03/reports/statistics",
  authMiddleware,
  requirePermission("view_reports"),
  async (c) => {
    try {
      const games = await kv.getByPrefix("games:");
      const purchases = await kv.getByPrefix(
        "purchases:purchase-",
      );
      const reviews = await kv.getByPrefix("reviews:review-");
      const companies = await kv.getByPrefix("companies:");
      const categories = await kv.getByPrefix("categories:");

      const totalSales = (games || []).reduce(
        (sum: number, g: any) => sum + (g.sales || 0),
        0,
      );
      const totalRevenue = (purchases || []).reduce(
        (sum: number, p: any) => sum + (p.total || 0),
        0,
      );
      const avgRating =
        (games || []).reduce(
          (sum: number, g: any) => sum + (g.rating || 0),
          0,
        ) / (games?.length || 1);

      // Sales by month (last 6 months)
      const monthlyData: Record<string, number> = {};
      const now = new Date();

      for (let i = 5; i >= 0; i--) {
        const date = new Date(
          now.getFullYear(),
          now.getMonth() - i,
          1,
        );
        const monthKey = date.toLocaleDateString("pt-BR", {
          month: "short",
          year: "numeric",
        });
        monthlyData[monthKey] = 0;
      }

      (purchases || []).forEach((purchase: any) => {
        const purchaseDate = new Date(purchase.date);
        const monthKey = purchaseDate.toLocaleDateString(
          "pt-BR",
          { month: "short", year: "numeric" },
        );
        if (monthlyData[monthKey] !== undefined) {
          monthlyData[monthKey] += purchase.total || 0;
        }
      });

      const salesByMonth = Object.entries(monthlyData).map(
        ([month, value]) => ({ month, value }),
      );

      // Sales by category
      const salesByCategory: Record<string, number> = {};
      for (const game of (games || [])) {
        const category = await kv.get(`categories:${game.fk_categoria}`);
        const categoryName = category?.name || 'Unknown';
        
        if (!salesByCategory[categoryName]) {
          salesByCategory[categoryName] = 0;
        }
        salesByCategory[categoryName] += game.sales || 0;
      }

      const categorySales = Object.entries(salesByCategory).map(
        ([name, value]) => ({ name, value }),
      );

      return c.json({
        success: true,
        statistics: {
          totalGames: games?.length || 0,
          totalSales,
          totalRevenue,
          avgRating: parseFloat(avgRating.toFixed(1)),
          totalReviews: reviews?.length || 0,
          totalCompanies: companies?.length || 0,
          totalCategories: categories?.length || 0,
          salesByMonth,
          categorySales,
        },
      });
    } catch (error) {
      console.log("Error fetching statistics:", error);
      return c.json(
        { error: "Failed to fetch statistics" },
        500,
      );
    }
  },
);

// ===== WISHLIST ROUTES (lista_desejos) =====

// Get user's wishlist
app.get(
  "/make-server-23051d03/wishlist",
  authMiddleware,
  async (c) => {
    try {
      const user = c.get("user");
      const wishlistItems = await kv.getByPrefix(
        `wishlist:${user.id}:`,
      );

      // Enrich with game details
      const enrichedItems = await Promise.all(
        (wishlistItems || []).map(async (item: any) => {
          const game = await kv.get(`games:${item.gameId}`);
          if (game) {
            const company = await kv.get(`companies:${game.fk_empresa}`);
            const category = await kv.get(`categories:${game.fk_categoria}`);
            return {
              ...item,
              game: {
                ...game,
                company: company?.name || 'Unknown',
                category: category?.name || 'Unknown',
              },
            };
          }
          return item;
        }),
      );

      return c.json({
        success: true,
        wishlist: enrichedItems.filter((i) => i.game),
      });
    } catch (error) {
      console.log("Error fetching wishlist:", error);
      return c.json({ error: "Failed to fetch wishlist" }, 500);
    }
  },
);

// Add game to wishlist
app.post(
  "/make-server-23051d03/wishlist/add",
  authMiddleware,
  async (c) => {
    try {
      const user = c.get("user");
      const { gameId } = await c.req.json();

      if (!gameId) {
        return c.json(
          { error: "Missing required field: gameId" },
          400,
        );
      }

      // Verify game exists
      const game = await kv.get(`games:${gameId}`);
      if (!game) {
        return c.json({ error: "Game not found" }, 404);
      }

      // Check if already in wishlist
      const existing = await kv.get(
        `wishlist:${user.id}:${gameId}`,
      );
      if (existing) {
        return c.json(
          {
            success: false,
            message: "Game already in wishlist",
            alreadyInWishlist: true,
          },
          200,
        );
      }

      // Add to wishlist
      const wishlistItem = {
        id: `wishlist-${Date.now()}`,
        userId: user.id,
        gameId,
        addedAt: new Date().toISOString(),
      };

      await kv.set(`wishlist:${user.id}:${gameId}`, wishlistItem);

      return c.json({ success: true, item: wishlistItem });
    } catch (error) {
      console.log("Error adding to wishlist:", error);
      return c.json({ error: "Failed to add to wishlist" }, 500);
    }
  },
);

// Remove game from wishlist
app.delete(
  "/make-server-23051d03/wishlist/:gameId",
  authMiddleware,
  async (c) => {
    try {
      const user = c.get("user");
      const gameId = c.req.param("gameId");

      await kv.del(`wishlist:${user.id}:${gameId}`);

      return c.json({
        success: true,
        message: "Game removed from wishlist",
      });
    } catch (error) {
      console.log("Error removing from wishlist:", error);
      return c.json(
        { error: "Failed to remove from wishlist" },
        500,
      );
    }
  },
);

// ===== CART ITEMS WITH ACTIVATION KEYS =====

// Helper function to generate activation key
function generateActivationKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const segments = [];
  for (let i = 0; i < 4; i++) {
    let segment = '';
    for (let j = 0; j < 5; j++) {
      segment += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    segments.push(segment);
  }
  return segments.join('-');
}

// ===== REGISTER ADDITIONAL API ROUTES =====
// Registra todas as rotas adicionais da API SYNTHX (avaliações, lista de desejos, relatórios, etc)
registerRoutes(app, authMiddleware);

// Global error handler
app.onError((err, c) => {
  console.error('Global error handler caught:', err);
  console.error('Error stack:', err.stack);
  console.error('Request path:', c.req.path);
  console.error('Request method:', c.req.method);
  
  return c.json({
    error: 'Internal server error',
    message: err.message,
    path: c.req.path,
    method: c.req.method
  }, 500);
});

// 404 handler
app.notFound((c) => {
  console.log('404 Not Found:', c.req.path);
  return c.json({
    error: 'Not Found',
    message: `Route ${c.req.path} not found`,
    path: c.req.path
  }, 404);
});

Deno.serve(app.fetch);