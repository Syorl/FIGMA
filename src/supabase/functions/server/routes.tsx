/**
 * SYNTHX API Routes - Complete Implementation
 * Baseado nos controllers da API original
 * Estrutura: frontend -> server (Hono) -> database (KV Store)
 */

import { Hono } from "npm:hono";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";

const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// ===== UTILITY FUNCTIONS =====

/**
 * Gera chave de ativação de jogo (XXXXX-XXXXX-XXXXX-XXXXX)
 */
export function generateActivationKey(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const segments = 4;
  const segmentLength = 5;
  const key = [];

  for (let i = 0; i < segments; i++) {
    let segment = "";
    for (let j = 0; j < segmentLength; j++) {
      segment += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    key.push(segment);
  }

  return key.join("-");
}

/**
 * Hash password (simulação - Supabase já faz isso)
 */
export async function hashPassword(password: string): Promise<string> {
  // Supabase Auth lida com hashing automaticamente
  return password;
}

/**
 * Verify password (simulação - Supabase já faz isso)
 */
export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  // Supabase Auth lida com verificação automaticamente
  return password === hash;
}

// ===== ROUTE HANDLERS =====

/**
 * Registra todas as rotas adicionais da API SYNTHX
 */
export function registerRoutes(app: Hono, authMiddleware: any) {
  // ===== AVALIAÇÕES (REVIEWS) =====

  // Criar avaliação
  app.post(
    "/make-server-23051d03/avaliacoes",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");
        const { jogoId, nota, comentario, hasSpoilers } = await c.req.json();

        if (!jogoId || !nota) {
          return c.json(
            { message: "ID do jogo e nota são obrigatórios." },
            400,
          );
        }

        if (nota < 1 || nota > 5) {
          return c.json({ message: "A nota deve ser entre 1 e 5." }, 400);
        }

        // Verificar se já avaliou
        const avaliacoesUsuario =
          (await kv.get(`avaliacoes:user:${user.id}`)) || [];
        const jaAvaliou = avaliacoesUsuario.some(
          (avId: string) => {
            const av = kv.get(`avaliacoes:${avId}`);
            return av && (av as any).jogoId === jogoId;
          },
        );

        if (jaAvaliou) {
          return c.json({ message: "Você já avaliou este jogo." }, 400);
        }

        const avaliacaoId = `avaliacao-${Date.now()}`;
        const avaliacao = {
          id: avaliacaoId,
          jogoId,
          usuarioId: user.id,
          usuarioNome: user.user_metadata?.name || user.email,
          nota: parseInt(nota),
          comentario: comentario || "",
          hasSpoilers: hasSpoilers || false,
          createdAt: new Date().toISOString(),
        };

        await kv.set(`avaliacoes:${avaliacaoId}`, avaliacao);

        // Adicionar ao índice do usuário
        avaliacoesUsuario.push(avaliacaoId);
        await kv.set(`avaliacoes:user:${user.id}`, avaliacoesUsuario);

        // Adicionar ao índice do jogo
        const avaliacoesJogo =
          (await kv.get(`avaliacoes:game:${jogoId}`)) || [];
        avaliacoesJogo.push(avaliacaoId);
        await kv.set(`avaliacoes:game:${jogoId}`, avaliacoesJogo);

        // Atualizar rating do jogo
        await updateGameRating(jogoId);

        return c.json({
          message: "Avaliação criada com sucesso!",
          avaliacao,
        }, 201);
      } catch (error) {
        console.log("Error creating avaliacao:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // Atualizar avaliação
  app.put(
    "/make-server-23051d03/avaliacoes",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");
        const { jogoId, nota, comentario, hasSpoilers } = await c.req.json();

        if (!jogoId || !nota) {
          return c.json(
            { message: "ID do jogo e nota são obrigatórios." },
            400,
          );
        }

        if (nota < 1 || nota > 5) {
          return c.json({ message: "A nota deve ser entre 1 e 5." }, 400);
        }

        // Buscar avaliação existente
        const avaliacoesUsuario =
          (await kv.get(`avaliacoes:user:${user.id}`)) || [];
        let avaliacaoId = null;

        for (const avId of avaliacoesUsuario) {
          const av = await kv.get(`avaliacoes:${avId}`);
          if (av && (av as any).jogoId === jogoId) {
            avaliacaoId = avId;
            break;
          }
        }

        if (!avaliacaoId) {
          return c.json(
            { message: "Avaliação não encontrada para este jogo." },
            404,
          );
        }

        const avaliacao = await kv.get(`avaliacoes:${avaliacaoId}`);
        const updatedAvaliacao = {
          ...(avaliacao as any),
          nota: parseInt(nota),
          comentario: comentario || "",
          hasSpoilers: hasSpoilers !== undefined ? hasSpoilers : (avaliacao as any).hasSpoilers,
          updatedAt: new Date().toISOString(),
        };

        await kv.set(`avaliacoes:${avaliacaoId}`, updatedAvaliacao);

        // Atualizar rating do jogo
        await updateGameRating(jogoId);

        return c.json({ message: "Avaliação atualizada com sucesso!" });
      } catch (error) {
        console.log("Error updating avaliacao:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // Listar avaliações do usuário (com filtro opcional por jogo)
  app.get(
    "/make-server-23051d03/avaliacoes",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");
        const jogoId = c.req.query("jogoId");
        const excludeSpoilers = c.req.query("excludeSpoilers") === "true";

        const avaliacoesUsuario =
          (await kv.get(`avaliacoes:user:${user.id}`)) || [];
        const avaliacoes = await Promise.all(
          avaliacoesUsuario.map((avId: string) => kv.get(`avaliacoes:${avId}`)),
        );

        let filteredAvaliacoes = avaliacoes.filter((av) => av !== null);

        if (jogoId) {
          filteredAvaliacoes = filteredAvaliacoes.filter(
            (av: any) => av.jogoId === jogoId,
          );
        }

        // Filter out spoilers if requested
        if (excludeSpoilers) {
          filteredAvaliacoes = filteredAvaliacoes.filter(
            (av: any) => !av.hasSpoilers
          );
        }

        if (filteredAvaliacoes.length === 0) {
          return c.json([], 204);
        }

        return c.json(filteredAvaliacoes);
      } catch (error) {
        console.log("Error fetching avaliacoes:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // Média de avaliações de um jogo
  app.get(
    "/make-server-23051d03/avaliacoes/media/:jogoId",
    async (c) => {
      try {
        const jogoId = c.req.param("jogoId");

        const avaliacoesJogo =
          (await kv.get(`avaliacoes:game:${jogoId}`)) || [];
        const avaliacoes = await Promise.all(
          avaliacoesJogo.map((avId: string) => kv.get(`avaliacoes:${avId}`)),
        );

        const validAvaliacoes = avaliacoes.filter((av) => av !== null);

        if (validAvaliacoes.length === 0) {
          return c.json({}, 204);
        }

        const somaNotas = validAvaliacoes.reduce(
          (sum: number, av: any) => sum + av.nota,
          0,
        );
        const media = somaNotas / validAvaliacoes.length;

        return c.json({
          media: parseFloat(media.toFixed(2)),
          totalAvaliacoes: validAvaliacoes.length,
          avaliacoes: validAvaliacoes,
        });
      } catch (error) {
        console.log("Error fetching media avaliacoes:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // ===== LISTA DE DESEJOS (WISHLIST) =====

  // Adicionar jogo à lista de desejos
  app.post(
    "/make-server-23051d03/lista-desejos",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");
        const { jogoId } = await c.req.json();

        if (!jogoId) {
          return c.json({ error: "ID do jogo é obrigatório." }, 400);
        }

        // Verificar se o jogo existe
        const game = await kv.get(`games:${jogoId}`);
        if (!game) {
          return c.json({ error: "Jogo não encontrado." }, 404);
        }

        const wishlist =
          (await kv.get(`wishlist:${user.id}`)) || { items: [] };

        // Verificar se já existe
        const exists = wishlist.items.some(
          (item: any) => item.jogoId === jogoId,
        );
        if (exists) {
          return c.json({ error: "Jogo já está na lista de desejo." }, 409);
        }

        const itemId = `wish-${Date.now()}`;
        wishlist.items.push({
          id: itemId,
          jogoId,
          addedAt: new Date().toISOString(),
        });

        await kv.set(`wishlist:${user.id}`, wishlist);

        return c.json({
          message: "Jogo adicionado à lista de desejos!",
          wishlist,
        }, 201);
      } catch (error) {
        console.log("Error adding to wishlist:", error);
        return c.json({ error: (error as Error).message }, 500);
      }
    },
  );

  // Visualizar lista de desejos
  app.get(
    "/make-server-23051d03/lista-desejos",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");
        const wishlist =
          (await kv.get(`wishlist:${user.id}`)) || { items: [] };

        // Enriquecer com detalhes dos jogos
        const enrichedItems = await Promise.all(
          wishlist.items.map(async (item: any) => {
            const game = await kv.get(`games:${item.jogoId}`);
            if (game) {
              const company = await kv.get(`companies:${(game as any).fk_empresa}`);
              const category = await kv.get(`categories:${(game as any).fk_categoria}`);
              return {
                ...item,
                game: {
                  ...(game as any),
                  company: company?.name || "Unknown",
                  category: category?.name || "Unknown",
                },
              };
            }
            return item;
          }),
        );

        return c.json(enrichedItems);
      } catch (error) {
        console.log("Error fetching wishlist:", error);
        return c.json({ error: (error as Error).message }, 500);
      }
    },
  );

  // Remover jogo da lista de desejos
  app.delete(
    "/make-server-23051d03/lista-desejos",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");
        const { jogoId } = await c.req.json();

        if (!jogoId) {
          return c.json({ error: "ID do jogo é obrigatório." }, 400);
        }

        const wishlist =
          (await kv.get(`wishlist:${user.id}`)) || { items: [] };

        const itemExists = wishlist.items.some(
          (item: any) => item.jogoId === jogoId,
        );
        if (!itemExists) {
          return c.json({ error: "Jogo não está na lista de desejo." }, 409);
        }

        wishlist.items = wishlist.items.filter(
          (item: any) => item.jogoId !== jogoId,
        );

        await kv.set(`wishlist:${user.id}`, wishlist);

        return c.json({
          message: "Jogo removido da lista de desejo com sucesso.",
        });
      } catch (error) {
        console.log("Error removing from wishlist:", error);
        return c.json({ error: (error as Error).message }, 500);
      }
    },
  );

  // ===== HISTÓRICO DE COMPRAS (PURCHASE HISTORY) =====

  // Obter histórico de compras do usuário
  app.get(
    "/make-server-23051d03/vendas/historico",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");
        const userPurchases =
          (await kv.get(`purchases:user:${user.id}`)) || [];

        const purchases = await Promise.all(
          userPurchases.map((purchaseId: string) =>
            kv.get(`purchases:${purchaseId}`)
          ),
        );

        const validPurchases = purchases.filter((p) => p !== null);

        return c.json(validPurchases);
      } catch (error) {
        console.log("Error fetching purchase history:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // ===== JOGOS DO USUÁRIO (USER'S GAMES) =====

  // Obter todos os jogos que o usuário possui (comprados)
  app.get(
    "/make-server-23051d03/usuarios/jogos",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");
        const userPurchases =
          (await kv.get(`purchases:user:${user.id}`)) || [];

        const purchases = await Promise.all(
          userPurchases.map((purchaseId: string) =>
            kv.get(`purchases:${purchaseId}`)
          ),
        );

        // Extrair todos os jogos com chaves de ativação
        const allGames: any[] = [];
        purchases.forEach((purchase: any) => {
          if (purchase && purchase.gamesWithKeys) {
            allGames.push(...purchase.gamesWithKeys);
          }
        });

        // Remover duplicatas por ID
        const uniqueGames = allGames.filter(
          (game, index, self) =>
            index === self.findIndex((g) => g.id === game.id),
        );

        if (uniqueGames.length === 0) {
          return c.json([], 204);
        }

        return c.json(uniqueGames);
      } catch (error) {
        console.log("Error fetching user games:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // ===== RELATÓRIOS (REPORTS) =====

  // Jogos mais vendidos (com filtro opcional por empresa)
  app.get(
    "/make-server-23051d03/relatorios/jogos-mais-vendidos",
    authMiddleware,
    async (c) => {
      try {
        const top = parseInt(c.req.query("top") || "10");
        const empresaId = c.req.query("empresa");

        // Buscar todos os jogos
        let games = await kv.getByPrefix("games:");

        // Filtrar por empresa se especificado
        if (empresaId) {
          games = games.filter((g: any) => g.fk_empresa === empresaId);
        }

        // Ordenar por vendas (sales) em ordem decrescente
        const sortedGames = games
          .sort((a: any, b: any) => (b.sales || 0) - (a.sales || 0))
          .slice(0, top);

        // Enriquecer com dados de empresa e categoria
        const enrichedGames = await Promise.all(
          sortedGames.map(async (game: any) => {
            const company = await kv.get(`companies:${game.fk_empresa}`);
            const category = await kv.get(`categories:${game.fk_categoria}`);
            return {
              id: game.id,
              name: game.name,
              sales: game.sales || 0,
              price: game.price,
              revenue: (game.sales || 0) * game.price,
              company: company?.name || "Unknown",
              category: category?.name || "Unknown",
            };
          }),
        );

        if (enrichedGames.length === 0) {
          return c.json([], 204);
        }

        return c.json(enrichedGames);
      } catch (error) {
        console.log("Error fetching best sellers:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // ===== PERFIS (PROFILES) =====

  // Criar perfil (Admin only - mas não usado na prática, pois usamos roles)
  app.post(
    "/make-server-23051d03/perfis",
    authMiddleware,
    async (c) => {
      try {
        const { nome } = await c.req.json();

        if (!nome) {
          return c.json({ message: "O nome do perfil é obrigatório." }, 400);
        }

        // Verificar se já existe
        const profiles = await kv.getByPrefix("profiles:");
        const existingProfile = profiles.find(
          (p: any) => p.nome.toLowerCase() === nome.toLowerCase(),
        );

        if (existingProfile) {
          return c.json({ message: "Este perfil já existe." }, 409);
        }

        const profileId = `profile-${Date.now()}`;
        const newProfile = {
          id: profileId,
          nome,
          createdAt: new Date().toISOString(),
        };

        await kv.set(`profiles:${profileId}`, newProfile);

        return c.json({
          message: "Perfil criado com sucesso!",
          profileId: newProfile.id,
        }, 201);
      } catch (error) {
        console.log("Error creating profile:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // Listar todos os perfis
  app.get(
    "/make-server-23051d03/perfis",
    authMiddleware,
    async (c) => {
      try {
        const profiles = await kv.getByPrefix("profiles:");
        return c.json(profiles || []);
      } catch (error) {
        console.log("Error fetching profiles:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // ===== USUÁRIOS (USERS) =====

  // Listar todos os usuários (Admin only)
  app.get(
    "/make-server-23051d03/usuarios",
    authMiddleware,
    async (c) => {
      try {
        const userRole = c.get("userRole");

        if (userRole !== "admin") {
          return c.json({ error: "Acesso negado." }, 403);
        }

        const users = await kv.getByPrefix("users:");
        return c.json(users || []);
      } catch (error) {
        console.log("Error fetching users:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // Obter detalhes de um usuário específico
  app.get(
    "/make-server-23051d03/usuarios/:id",
    authMiddleware,
    async (c) => {
      try {
        const id = c.req.param("id");
        const user = c.get("user");
        const userRole = c.get("userRole");

        // Usuário só pode ver próprios detalhes, admin pode ver todos
        if (user.id !== id && userRole !== "admin") {
          return c.json({ error: "Acesso negado." }, 403);
        }

        const usuario = await kv.get(`users:${id}`);

        if (!usuario) {
          return c.json({}, 204);
        }

        return c.json(usuario);
      } catch (error) {
        console.log("Error fetching user:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // Trocar senha
  app.post(
    "/make-server-23051d03/auth/alterar-senha",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");
        const token = c.get("token");
        const { currentPassword, newPassword } = await c.req.json();

        if (!currentPassword || !newPassword) {
          return c.json(
            { message: "Senha atual e nova senha são obrigatórias." },
            400,
          );
        }

        if (newPassword.length < 6) {
          return c.json(
            { message: "A nova senha deve ter pelo menos 6 caracteres." },
            400,
          );
        }

        // Verificar senha atual tentando fazer login
        const supabaseClient = createClient(
          supabaseUrl,
          Deno.env.get("SUPABASE_ANON_KEY") || "",
        );

        const { error: signInError } =
          await supabaseClient.auth.signInWithPassword({
            email: user.email!,
            password: currentPassword,
          });

        if (signInError) {
          return c.json({ message: "Senha atual incorreta." }, 401);
        }

        // Atualizar senha
        const { error: updateError } =
          await supabaseAdmin.auth.admin.updateUserById(user.id, {
            password: newPassword,
          });

        if (updateError) {
          console.log("Error updating password:", updateError);
          return c.json(
            { message: "Erro ao atualizar senha.", error: updateError.message },
            500,
          );
        }

        return c.json({ message: "Senha alterada com sucesso!" });
      } catch (error) {
        console.log("Error changing password:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );

  // ===== CARRINHO - ROTAS ADICIONAIS =====

  // Obter todos os carrinhos do usuário (histórico de carrinhos)
  app.get(
    "/make-server-23051d03/carrinho/todos",
    authMiddleware,
    async (c) => {
      try {
        const user = c.get("user");

        // Buscar histórico de carrinhos finalizados
        const cartHistory =
          (await kv.get(`carts:history:${user.id}`)) || [];

        const carrinhos = await Promise.all(
          cartHistory.map(async (cartId: string) => {
            const cart = await kv.get(`carts:old:${cartId}`);
            if (cart) {
              const enrichedItems = await Promise.all(
                ((cart as any).items || []).map(async (item: any) => {
                  const game = await kv.get(`games:${item.gameId}`);
                  return {
                    ...item,
                    gameDetails: game,
                  };
                }),
              );
              return {
                ...(cart as any),
                itens: enrichedItems,
              };
            }
            return null;
          }),
        );

        const validCarrinhos = carrinhos.filter((c) => c !== null);

        return c.json({ carrinhosComItens: validCarrinhos });
      } catch (error) {
        console.log("Error fetching cart history:", error);
        return c.json({ message: "Erro no servidor.", error: (error as Error).message }, 500);
      }
    },
  );
}

// ===== HELPER FUNCTIONS =====

/**
 * Atualiza o rating médio de um jogo baseado em suas avaliações
 */
async function updateGameRating(jogoId: string) {
  try {
    const avaliacoesJogo = (await kv.get(`avaliacoes:game:${jogoId}`)) || [];
    const avaliacoes = await Promise.all(
      avaliacoesJogo.map((avId: string) => kv.get(`avaliacoes:${avId}`)),
    );

    const validAvaliacoes = avaliacoes.filter((av) => av !== null);

    if (validAvaliacoes.length > 0) {
      const somaNotas = validAvaliacoes.reduce(
        (sum: number, av: any) => sum + av.nota,
        0,
      );
      const media = somaNotas / validAvaliacoes.length;

      const game = await kv.get(`games:${jogoId}`);
      if (game) {
        (game as any).rating = parseFloat(media.toFixed(2));
        (game as any).reviews = validAvaliacoes;
        await kv.set(`games:${jogoId}`, game);
      }
    }
  } catch (error) {
    console.log("Error updating game rating:", error);
  }
}
