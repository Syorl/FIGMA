# 🗺️ SYNTHX API - Diagrama Visual de Rotas

Visualização hierárquica completa de todas as rotas da API.

```
📦 SYNTHX API
├── 🔐 /auth (Autenticação)
│   ├── POST   /signup                    [Public]      → Criar conta
│   ├── POST   /login                     [Public]      → Fazer login
│   ├── GET    /verify                    [Auth]        → Verificar token
│   └── POST   /alterar-senha             [Auth]        → Trocar senha
│
├── 🎮 /games (Jogos)
│   ├── GET    /                          [Public]      → Listar jogos (filtros: ?category=RPG&company=xxx)
│   ├── GET    /:id                       [Public]      → Detalhes do jogo
│   ├── POST   /                          [Admin]       → Criar jogo
│   ├── PUT    /:id                       [Admin]       → Atualizar jogo
│   └── DELETE /:id                       [Admin]       → Deletar jogo
│
├── 🏢 /companies (Empresas)
│   ├── GET    /                          [Public]      → Listar empresas
│   ├── GET    /:id                       [Public]      → Detalhes da empresa
│   ├── POST   /                          [Admin]       → Criar empresa
│   ├── PUT    /:id                       [Admin]       → Atualizar empresa
│   └── DELETE /:id                       [Admin]       → Deletar empresa
│
├── 📂 /categories (Categorias)
│   ├── GET    /                          [Public]      → Listar categorias
│   ├── GET    /:id                       [Public]      → Detalhes da categoria
│   ├── POST   /                          [Admin]       → Criar categoria
│   ├── PUT    /:id                       [Admin]       → Atualizar categoria
│   └── DELETE /:id                       [Admin]       → Deletar categoria
│
├── 🛒 /cart (Carrinho)
│   ├── GET    /                          [Auth]        → Ver carrinho ativo
│   ├── POST   /add                       [Auth]        → Adicionar jogo
│   ├── DELETE /:gameId                   [Auth]        → Remover jogo
│   └── DELETE /                          [Auth]        → Limpar carrinho
│
├── 🛒 /carrinho (Carrinho - Rotas Adicionais)
│   └── GET    /todos                     [Auth]        → Histórico de carrinhos
│
├── 💳 /purchases (Compras)
│   ├── POST   /checkout                  [Auth]        → Finalizar compra
│   ├── GET    /history                   [Auth]        → Histórico de compras
│   └── GET    /                          [Admin]       → Todas as compras
│
├── 💳 /vendas (Compras - Alias)
│   └── GET    /historico                 [Auth]        → Histórico (alias)
│
├── ⭐ /avaliacoes (Avaliações)
│   ├── POST   /                          [Auth]        → Criar avaliação
│   ├── PUT    /                          [Auth]        → Atualizar avaliação
│   ├── GET    /                          [Auth]        → Listar avaliações (?jogoId=xxx)
│   └── GET    /media/:jogoId             [Public]      → Média de avaliações
│
├── 💝 /lista-desejos (Wishlist)
│   ├── POST   /                          [Auth]        → Adicionar à wishlist
│   ├── GET    /                          [Auth]        → Ver wishlist
│   └── DELETE /                          [Auth]        → Remover da wishlist
│
├── 📊 /relatorios (Relatórios)
│   └── GET    /jogos-mais-vendidos       [Auth]        → Top vendidos (?top=10&empresa=xxx)
│
├── 📊 /reports (Relatórios - Extras)
│   ├── GET    /rankings                  [Admin]       → Rankings gerais
│   ├── GET    /rankings-by-category      [Admin]       → Rankings por categoria
│   └── GET    /statistics                [Admin]       → Estatísticas gerais
│
├── 👤 /usuarios (Usuários)
│   ├── GET    /                          [Admin]       → Listar usuários
│   ├── GET    /:id                       [Auth]        → Detalhes do usuário
│   └── GET    /jogos                     [Auth]        → Biblioteca do usuário
│
├── 👥 /perfis (Perfis)
│   ├── GET    /                          [Auth]        → Listar perfis
│   └── POST   /                          [Admin]       → Criar perfil
│
└── 🔧 /utilities (Utilitários)
    ├── GET    /health                    [Public]      → Health check
    └── POST   /seed                      [Public]      → Popular banco
```

---

## 📊 Estatísticas

### Por Middleware

```
📊 Distribuição de Rotas por Tipo de Acesso

🌍 Public Routes:           13 (27%)
├── /auth/signup
├── /auth/login
├── /games (GET)
├── /games/:id (GET)
├── /companies (GET)
├── /companies/:id (GET)
├── /categories (GET)
├── /categories/:id (GET)
├── /avaliacoes/media/:jogoId
├── /health
└── /seed

🔒 Auth Routes:             22 (45%)
├── /auth/verify
├── /auth/alterar-senha
├── /cart/*
├── /carrinho/todos
├── /purchases/checkout
├── /purchases/history
├── /vendas/historico
├── /avaliacoes (POST, PUT, GET)
├── /lista-desejos/*
├── /relatorios/jogos-mais-vendidos
├── /usuarios/:id
└── /usuarios/jogos

👑 Admin Routes:            14 (28%)
├── /games (POST, PUT, DELETE)
├── /companies (POST, PUT, DELETE)
├── /categories (POST, PUT, DELETE)
├── /purchases (GET all)
├── /reports/*
├── /usuarios (GET all)
└── /perfis (POST)
```

### Por Método HTTP

```
📈 Distribuição por Método HTTP

GET:       23 rotas (47%)
POST:      13 rotas (27%)
PUT:        6 rotas (12%)
DELETE:     7 rotas (14%)
```

### Por Categoria

```
📁 Rotas por Categoria Funcional

🔐 Autenticação:        4 rotas   (8%)
🎮 Jogos:               5 rotas   (10%)
🏢 Empresas:            5 rotas   (10%)
📂 Categorias:          5 rotas   (10%)
🛒 Carrinho:            6 rotas   (12%)
💳 Compras:             4 rotas   (8%)
⭐ Avaliações:          4 rotas   (8%)
💝 Wishlist:            3 rotas   (6%)
📊 Relatórios:          4 rotas   (8%)
👤 Usuários:            5 rotas   (10%)
👥 Perfis:              2 rotas   (4%)
🔧 Utilitários:         2 rotas   (4%)
```

---

## 🔀 Fluxo de Dados Principal

```
┌─────────────────────────────────────────────────────────────────┐
│                    FLUXO DE DADOS - SYNTHX                      │
└─────────────────────────────────────────────────────────────────┘

1️⃣ CADASTRO E LOGIN
┌─────────────┐
│   Cliente   │
└──────┬──────┘
       │ POST /auth/signup
       ├─────────────────────►┌─────────────┐
       │                      │   Supabase  │
       │◄─────────────────────┤    Auth     │
       │  User Created        └─────────────┘
       │
       │ POST /auth/login
       ├─────────────────────►┌─────────────┐
       │                      │   Supabase  │
       │◄─────────────────────┤    Auth     │
       │  JWT Token           └─────────────┘
       │
       └─────────────────────►[TOKEN armazenado]


2️⃣ NAVEGAÇÃO E BUSCA
┌─────────────┐
│   Cliente   │
└──────┬──────┘
       │ GET /games?category=RPG
       ├─────────────────────►┌─────────────┐
       │                      │  KV Store   │
       │◄─────────────────────┤   games:*   │
       │  Lista de jogos      └─────────────┘
       │
       │ GET /games/:id
       ├─────────────────────►┌─────────────┐
       │                      │  KV Store   │
       │◄─────────────────────┤  games:id   │
       │  Detalhes do jogo    └─────────────┘


3️⃣ CARRINHO DE COMPRAS
┌─────────────┐
│   Cliente   │ [Auth Required]
└──────┬──────┘
       │ POST /cart/add
       │ Body: { gameId: "game-1" }
       ├─────────────────────►┌─────────────┐
       │                      │  KV Store   │
       │                      │ carts:userId│
       │◄─────────────────────┤ status: 'A' │
       │  Item adicionado     └─────────────┘
       │
       │ GET /cart
       ├─────────────────────►┌─────────────┐
       │                      │  KV Store   │
       │◄─────────────────────┤ carts:userId│
       │  Carrinho completo   └─────────────┘


4️⃣ CHECKOUT (Finalizar Compra)
┌─────────────┐
│   Cliente   │ [Auth Required]
└──────┬──────┘
       │ POST /purchases/checkout
       │ Body: { paymentMethod: "Cartão" }
       ├─────────────────────►┌───────────────────┐
       │                      │   1. Ler carrinho │
       │                      ├───────────────────┤
       │                      │ 2. Calcular total │
       │                      ├───────────────────┤
       │                      │ 3. Gerar chaves   │
       │                      ├───────────────────┤
       │                      │ 4. Criar venda    │
       │                      ├───────────────────┤
       │                      │ 5. Atualizar sales│
       │                      ├───────────────────┤
       │                      │ 6. Status cart='F'│
       │                      └───────────────────┘
       │◄─────────────────────[Purchase + Keys]
       │


5️⃣ BIBLIOTECA DO USUÁRIO
┌─────────────┐
│   Cliente   │ [Auth Required]
└──────┬──────┘
       │ GET /usuarios/jogos
       ├─────────────────────►┌───────────────────┐
       │                      │ 1. Buscar compras │
       │                      ├───────────────────┤
       │                      │ 2. Extrair jogos  │
       │                      ├───────────────────┤
       │                      │ 3. Incluir keys   │
       │                      └───────────────────┘
       │◄─────────────────────[Games + Keys]
       │


6️⃣ AVALIAÇÕES
┌─────────────┐
│   Cliente   │ [Auth Required]
└──────┬──────┘
       │ POST /avaliacoes
       │ Body: { jogoId, nota: 5, comentario }
       ├─────────────────────►┌───────────────────┐
       │                      │ 1. Verificar dupe │
       │                      ├───────────────────┤
       │                      │ 2. Criar avaliação│
       │                      ├───────────────────┤
       │                      │ 3. Atualizar média│
       │                      └───────────────────┘
       │◄─────────────────────[Avaliação criada]
       │
       │ GET /avaliacoes/media/:jogoId
       ├─────────────────────►┌───────────────────┐
       │                      │ Calcular média    │
       │◄─────────────────────┤ de todas ratings  │
       │  { media: 4.5 }      └───────────────────┘


7️⃣ ADMINISTRAÇÃO
┌─────────────┐
│    Admin    │ [Auth + Admin Required]
└──────┬──────┘
       │ POST /games
       │ Body: { name, ano, price, ... }
       ├─────────────────────►┌───────────────────┐
       │                      │ Verificar permiss.│
       │                      ├───────────────────┤
       │                      │ Criar jogo        │
       │◄─────────────────────┤ games:id          │
       │  Jogo criado         └───────────────────┘
       │
       │ GET /relatorios/jogos-mais-vendidos
       ├─────────────────────►┌───────────────────┐
       │                      │ Ordenar por sales │
       │◄─────────────────────┤ Top N jogos       │
       │  Rankings            └───────────────────┘
```

---

## 🔄 Ciclo de Vida de uma Compra

```
┌──────────────────────────────────────────────────────────────────┐
│              CICLO COMPLETO: Da Busca à Biblioteca               │
└──────────────────────────────────────────────────────────────────┘

📌 FASE 1: DESCOBERTA
│
├─► [1] Cliente visita a loja
│   └─► GET /games
│       Response: Lista de jogos disponíveis
│
├─► [2] Cliente vê detalhes de um jogo
│   └─► GET /games/:id
│       Response: Detalhes completos + ratings
│
└─► [3] Cliente vê avaliações
    └─► GET /avaliacoes/media/:jogoId
        Response: Média 4.5 estrelas, 120 avaliações

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 FASE 2: SELEÇÃO
│
├─► [4] Cliente adiciona ao carrinho
│   └─► POST /cart/add
│       Body: { gameId: "game-123" }
│       Response: Sucesso, item adicionado
│       [KV] carts:userId → { items: [{ gameId, addedAt }], status: 'A' }
│
├─► [5] Cliente adiciona mais jogos
│   └─► POST /cart/add (múltiplas vezes)
│
└─► [6] Cliente revisa carrinho
    └─► GET /cart
        Response: { items: [...], totalAmount: 149.98 }

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 FASE 3: CHECKOUT
│
├─► [7] Cliente finaliza compra
│   └─► POST /purchases/checkout
│       Body: { paymentMethod: "Cartão de Crédito" }
│       
│       [Backend Processing]
│       ├─► Ler carrinho ativo (status: 'A')
│       ├─► Calcular total: soma de preços
│       ├─► Gerar chaves de ativação únicas
│       ├─► Criar registro de venda (purchases:id)
│       ├─► Atualizar contador de vendas (game.sales++)
│       ├─► Marcar carrinho como finalizado (status: 'F')
│       └─► Linkar carrinho à venda (fk_venda)
│       
│       Response: {
│         purchase: {
│           id: "purchase-123",
│           total: 149.98,
│           quantidade: 2,
│           gamesWithKeys: [
│             { id, name, price, activationKey: "ABCDE-12345-..." }
│           ]
│         }
│       }
│
└─► [8] Sistema atualiza dados
    ├─► [KV] carts:userId → { items: [], status: 'F', fk_venda: "purchase-123" }
    ├─► [KV] purchases:purchase-123 → { ...purchase data }
    ├─► [KV] purchases:user:userId → [...purchaseIds, "purchase-123"]
    └─► [KV] games:game-123 → { ...game, sales: sales + 1 }

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 FASE 4: BIBLIOTECA
│
├─► [9] Cliente acessa biblioteca
│   └─► GET /usuarios/jogos
│       
│       [Backend Processing]
│       ├─► Buscar todas as compras do usuário
│       ├─► Extrair jogos com chaves de ativação
│       └─► Remover duplicatas
│       
│       Response: [
│         {
│           id: "game-123",
│           name: "The Witcher 3",
│           price: 59.99,
│           company: "CD Projekt Red",
│           category: "RPG",
│           activationKey: "ABCDE-12345-FGHIJ-67890",
│           purchaseDate: "2024-01-15T10:30:00Z"
│         }
│       ]
│
└─► [10] Cliente pode ver chave e jogar!
     └─► Chave exibida na interface
         ✅ ABCDE-12345-FGHIJ-67890

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 FASE 5: AVALIAÇÃO (Opcional)
│
├─► [11] Cliente joga e decide avaliar
│   └─► POST /avaliacoes
│       Body: { jogoId: "game-123", nota: 5, comentario: "Incrível!" }
│       
│       [Backend Processing]
│       ├─► Verificar se já avaliou (não permitir duplicata)
│       ├─► Criar avaliação (avaliacoes:id)
│       ├─► Adicionar ao índice do usuário
│       ├─► Adicionar ao índice do jogo
│       └─► Recalcular média do jogo
│       
│       Response: { message: "Avaliação criada!", avaliacao: {...} }
│
└─► [12] Avaliação aparece para outros usuários
    └─► GET /avaliacoes/media/game-123
        Response: { media: 4.6, totalAvaliacoes: 121 }

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 FASE 6: HISTÓRICO
│
├─► [13] Cliente revisa histórico de compras
│   └─► GET /vendas/historico
│       Response: [
│         {
│           id: "purchase-123",
│           date: "2024-01-15T10:30:00Z",
│           total: 149.98,
│           quantidade: 2,
│           status: "Concluída",
│           games: [...]
│         }
│       ]
│
└─► [14] Cliente pode resgatar chaves antigas
    └─► GET /usuarios/jogos
        → Todas as chaves de todas as compras

┌──────────────────────────────────────────────────────────────────┐
│                         🎉 CICLO COMPLETO!                       │
│  O cliente agora possui os jogos na biblioteca com chaves ativas │
└──────────────────────────────────────────────────────────────────┘
```

---

## 📦 Estrutura de Dados no KV Store

```
KV_STORE
│
├── users:{userId}
│   └── { id, name, email, role, joinDate, createdAt }
│
├── companies:{companyId}
│   └── { id, name, founded, description, games, revenue }
│
├── categories:{categoryId}
│   └── { id, name, description, games, active }
│
├── games:{gameId}
│   └── { id, name, ano, price, description, fk_empresa, fk_categoria, 
│         image, features, rating, sales, reviews, status }
│
├── carts:{userId}
│   └── { items: [{ id, gameId, addedAt }], status: 'A'|'F'|'C', fk_venda }
│
├── carts:history:{userId}
│   └── [cartId1, cartId2, ...]
│
├── carts:old:{cartId}
│   └── { ...archived cart data }
│
├── purchases:{purchaseId}
│   └── { id, userId, userName, games, gamesWithKeys, total, quantidade,
│         paymentMethod, status, date }
│
├── purchases:user:{userId}
│   └── [purchaseId1, purchaseId2, ...]
│
├── avaliacoes:{avaliacaoId}
│   └── { id, jogoId, usuarioId, usuarioNome, nota, comentario, createdAt }
│
├── avaliacoes:user:{userId}
│   └── [avaliacaoId1, avaliacaoId2, ...]
│
├── avaliacoes:game:{gameId}
│   └── [avaliacaoId1, avaliacaoId2, ...]
│
├── wishlist:{userId}
│   └── { items: [{ id, jogoId, addedAt }] }
│
└── profiles:{profileId}
    └── { id, nome, createdAt }
```

---

## 🎯 Próximos Passos

### Para Desenvolvedores Frontend

1. **Configurar Base URL:**
   ```typescript
   const API_URL = 'https://{projectId}.supabase.co/functions/v1/make-server-23051d03';
   ```

2. **Implementar Auth Context:**
   ```typescript
   // Armazenar token após login
   localStorage.setItem('token', response.token);
   
   // Usar em todas as requisições
   headers: { 'Authorization': `Bearer ${token}` }
   ```

3. **Consumir Endpoints:**
   - Use o arquivo `useAPI.tsx` existente
   - Todos os endpoints já estão mapeados

### Para Testes

1. **Popular banco:**
   ```bash
   POST /make-server-23051d03/seed
   ```

2. **Criar usuário teste:**
   ```bash
   POST /make-server-23051d03/auth/signup
   ```

3. **Testar fluxo completo:**
   - Login → Adicionar ao carrinho → Checkout → Ver biblioteca

---

**Desenvolvido para SYNTHX Digital Game Store** 🎮

**Documentação Relacionada:**
- `ROUTES_MAPPING.md` - Mapeamento detalhado de rotas
- `API_ENDPOINTS.md` - Documentação completa de endpoints
- `CONTROLLER_MAPPING.md` - Mapeamento de controllers
