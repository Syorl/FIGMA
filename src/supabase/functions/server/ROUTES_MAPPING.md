# 📋 SYNTHX API - Mapeamento Completo de Rotas

Mapeamento das rotas da API original em Express para a nova implementação em Hono/Deno.

## 🔄 Estrutura de Prefixos

**API Original:**
```
http://localhost:3000/api/v1/
```

**Nova API:**
```
https://{projectId}.supabase.co/functions/v1/make-server-23051d03/
```

---

## 📦 1. AUTH ROUTES (`/auth`)

### Original: `routes/auth.js`

| Método | Rota Original | Nova Rota | Status | Observações |
|--------|--------------|-----------|--------|-------------|
| POST | `/auth/register` | `/auth/signup` | ✅ | Nome alterado para `signup` |
| POST | `/auth/login` | `/auth/login` | ✅ | Idêntico |
| PUT | `/auth/change-password` | `/auth/alterar-senha` | ✅ | Requer autenticação |
| GET | - | `/auth/verify` | ✅ **NOVO** | Verificar token JWT |

**Implementação:** `index.tsx` (linhas 167-341)

### Exemplos de Uso

```typescript
// Signup
POST /make-server-23051d03/auth/signup
Body: {
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "senha123",
  "role": "user" // opcional, default: "user"
}

// Login
POST /make-server-23051d03/auth/login
Body: {
  "email": "joao@email.com",
  "password": "senha123"
}
Response: {
  "success": true,
  "token": "eyJhbGc...",
  "user": { "id": "...", "name": "João Silva", "email": "...", "role": "user" }
}

// Verificar Token
GET /make-server-23051d03/auth/verify
Headers: { "Authorization": "Bearer <token>" }

// Alterar Senha
POST /make-server-23051d03/auth/alterar-senha
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "currentPassword": "senha123",
  "newPassword": "novaSenha456"
}
```

---

## 🎮 2. JOGO ROUTES (`/jogos`)

### Original: `routes/jogo.js`

| Método | Rota Original | Nova Rota | Status | Middleware |
|--------|--------------|-----------|--------|------------|
| GET | `/jogos` | `/games` | ✅ | Public |
| GET | `/jogos/:id` | `/games/:id` | ✅ | Public |
| POST | `/jogos` | `/games` | ✅ | Auth + Admin |
| PUT | `/jogos/:id` | `/games/:id` | ✅ | Auth + Admin |
| DELETE | `/jogos/:id` | `/games/:id` | ✅ | Auth + Admin |

**Implementação:** `index.tsx` (linhas 598-804)

### Exemplos de Uso

```typescript
// Listar jogos (com filtros opcionais)
GET /make-server-23051d03/games?category=RPG&company=CD+Projekt+Red

// Obter jogo específico
GET /make-server-23051d03/games/game-123

// Criar jogo (Admin)
POST /make-server-23051d03/games
Headers: { "Authorization": "Bearer <admin-token>" }
Body: {
  "name": "The Witcher 3",
  "ano": 2015,
  "price": 59.99,
  "description": "RPG épico...",
  "fk_empresa": "company-1",
  "fk_categoria": "category-rpg",
  "image": "https://...",
  "features": ["Open World", "Rich Story"]
}

// Atualizar jogo (Admin)
PUT /make-server-23051d03/games/game-123
Headers: { "Authorization": "Bearer <admin-token>" }
Body: { "price": 49.99 }

// Deletar jogo (Admin)
DELETE /make-server-23051d03/games/game-123
Headers: { "Authorization": "Bearer <admin-token>" }
```

---

## 🏢 3. EMPRESA ROUTES (`/empresas`)

### Original: `routes/empresa.js`

| Método | Rota Original | Nova Rota | Status | Middleware |
|--------|--------------|-----------|--------|------------|
| GET | `/empresas` | `/companies` | ✅ | Public |
| GET | `/empresas/:id` | `/companies/:id` | ✅ | Public |
| POST | `/empresas` | `/companies` | ✅ | Auth + Admin |
| PUT | `/empresas/:id` | `/companies/:id` | ✅ | Auth + Admin |
| DELETE | `/empresas/:id` | `/companies/:id` | ✅ | Auth + Admin |

**Implementação:** `index.tsx` (linhas 343-473)

### Exemplos de Uso

```typescript
// Listar empresas
GET /make-server-23051d03/companies

// Obter empresa específica
GET /make-server-23051d03/companies/company-1

// Criar empresa (Admin)
POST /make-server-23051d03/companies
Headers: { "Authorization": "Bearer <admin-token>" }
Body: {
  "name": "CD Projekt Red",
  "founded": 1994,
  "description": "Polish video game developer"
}

// Atualizar empresa (Admin)
PUT /make-server-23051d03/companies/company-1
Headers: { "Authorization": "Bearer <admin-token>" }
Body: { "description": "Updated description" }

// Deletar empresa (Admin)
DELETE /make-server-23051d03/companies/company-1
Headers: { "Authorization": "Bearer <admin-token>" }
```

---

## 📂 4. CATEGORIA ROUTES (Implícitas no original)

### Original: Não havia rotas específicas, mas estava implícito

| Método | Nova Rota | Status | Middleware |
|--------|-----------|--------|------------|
| GET | `/categories` | ✅ | Public |
| GET | `/categories/:id` | ✅ **NOVO** | Public |
| POST | `/categories` | ✅ | Auth + Admin |
| PUT | `/categories/:id` | ✅ | Auth + Admin |
| DELETE | `/categories/:id` | ✅ | Auth + Admin |

**Implementação:** `index.tsx` (linhas 475-596)

### Exemplos de Uso

```typescript
// Listar categorias
GET /make-server-23051d03/categories

// Obter categoria específica
GET /make-server-23051d03/categories/category-rpg

// Criar categoria (Admin)
POST /make-server-23051d03/categories
Headers: { "Authorization": "Bearer <admin-token>" }
Body: {
  "name": "RPG",
  "description": "Role Playing Games"
}

// Atualizar categoria (Admin)
PUT /make-server-23051d03/categories/category-rpg
Headers: { "Authorization": "Bearer <admin-token>" }
Body: { "description": "Updated description" }

// Deletar categoria (Admin)
DELETE /make-server-23051d03/categories/category-rpg
Headers: { "Authorization": "Bearer <admin-token>" }
```

---

## 🛒 5. CARRINHO ROUTES (`/carrinho`)

### Original: `routes/carrinho.js`

| Método | Rota Original | Nova Rota | Status | Middleware |
|--------|--------------|-----------|--------|------------|
| GET | `/carrinho` | `/cart` | ✅ | Auth |
| GET | `/carrinho/ativo` | `/cart` | ✅ | Auth (mesmo endpoint) |
| POST | `/carrinho/add` | `/cart/add` | ✅ | Auth |
| DELETE | `/carrinho/:gameId` | `/cart/:gameId` | ✅ | Auth |
| DELETE | - | `/cart` | ✅ **NOVO** | Auth (limpar carrinho) |
| GET | - | `/carrinho/todos` | ✅ **NOVO** | Auth (histórico) |

**Implementação:** 
- `index.tsx` (linhas 806-951) - Rotas principais
- `routes.tsx` (linhas 697-739) - Histórico

### Exemplos de Uso

```typescript
// Visualizar carrinho ativo
GET /make-server-23051d03/cart
Headers: { "Authorization": "Bearer <token>" }

// Adicionar jogo ao carrinho
POST /make-server-23051d03/cart/add
Headers: { "Authorization": "Bearer <token>" }
Body: { "gameId": "game-123" }

// Remover jogo do carrinho
DELETE /make-server-23051d03/cart/game-123
Headers: { "Authorization": "Bearer <token>" }

// Limpar carrinho
DELETE /make-server-23051d03/cart
Headers: { "Authorization": "Bearer <token>" }

// Ver histórico de carrinhos (finalizados)
GET /make-server-23051d03/carrinho/todos
Headers: { "Authorization": "Bearer <token>" }
```

---

## 💳 6. VENDA ROUTES (`/vendas`)

### Original: `routes/venda.js`

| Método | Rota Original | Nova Rota | Status | Middleware |
|--------|--------------|-----------|--------|------------|
| GET | `/vendas` | `/vendas/historico` | ✅ | Auth |
| GET | - | `/purchases/history` | ✅ **ALT** | Auth (alias) |
| POST | `/vendas/checkout` | `/purchases/checkout` | ✅ | Auth |
| GET | - | `/purchases` | ✅ **NOVO** | Auth + Admin |

**Implementação:** 
- `index.tsx` (linhas 953-1082) - Checkout
- `routes.tsx` (linhas 397-423) - Histórico

### Exemplos de Uso

```typescript
// Finalizar compra (Checkout)
POST /make-server-23051d03/purchases/checkout
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "paymentMethod": "Cartão de Crédito" // opcional
}
Response: {
  "success": true,
  "purchase": {
    "id": "purchase-123",
    "total": 149.98,
    "quantidade": 2,
    "gamesWithKeys": [
      {
        "id": "game-1",
        "name": "The Witcher 3",
        "activationKey": "ABCDE-12345-FGHIJ-67890",
        "price": 59.99
      }
    ]
  }
}

// Ver histórico de compras
GET /make-server-23051d03/vendas/historico
Headers: { "Authorization": "Bearer <token>" }

// Alias para histórico
GET /make-server-23051d03/purchases/history
Headers: { "Authorization": "Bearer <token>" }

// Listar todas as vendas (Admin)
GET /make-server-23051d03/purchases
Headers: { "Authorization": "Bearer <admin-token>" }
```

---

## ⭐ 7. AVALIACAO ROUTES (`/avaliacoes`)

### Original: `routes/avaliacao.js`

| Método | Rota Original | Nova Rota | Status | Middleware |
|--------|--------------|-----------|--------|------------|
| POST | `/avaliacoes` | `/avaliacoes` | ✅ | Auth |
| PUT | `/avaliacoes` | `/avaliacoes` | ✅ | Auth |
| GET | `/avaliacoes` | `/avaliacoes?jogoId=xxx` | ✅ | Auth |
| GET | `/avaliacoes/media/:jogoId` | `/avaliacoes/media/:jogoId` | ✅ | Public |

**Implementação:** `routes.tsx` (linhas 62-266)

### Exemplos de Uso

```typescript
// Criar avaliação
POST /make-server-23051d03/avaliacoes
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "jogoId": "game-123",
  "nota": 5,
  "comentario": "Jogo incrível!"
}

// Atualizar avaliação
PUT /make-server-23051d03/avaliacoes
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "jogoId": "game-123",
  "nota": 4,
  "comentario": "Ainda muito bom, mas tem bugs"
}

// Listar avaliações do usuário (com filtro opcional)
GET /make-server-23051d03/avaliacoes?jogoId=game-123
Headers: { "Authorization": "Bearer <token>" }

// Obter média de avaliações de um jogo
GET /make-server-23051d03/avaliacoes/media/game-123
Response: {
  "media": 4.5,
  "totalAvaliacoes": 10,
  "avaliacoes": [...]
}
```

---

## 💝 8. LISTA DE DESEJOS ROUTES (`/lista-desejo`)

### Original: `routes/listaDesejo.js`

| Método | Rota Original | Nova Rota | Status | Middleware |
|--------|--------------|-----------|--------|------------|
| POST | `/lista-desejo` | `/lista-desejos` | ✅ | Auth |
| GET | `/lista-desejo` | `/lista-desejos` | ✅ | Auth |
| DELETE | `/lista-desejo` | `/lista-desejos` | ✅ | Auth |

**Implementação:** `routes.tsx` (linhas 268-395)

### Exemplos de Uso

```typescript
// Adicionar jogo à lista de desejos
POST /make-server-23051d03/lista-desejos
Headers: { "Authorization": "Bearer <token>" }
Body: { "jogoId": "game-123" }

// Visualizar lista de desejos
GET /make-server-23051d03/lista-desejos
Headers: { "Authorization": "Bearer <token>" }
Response: [
  {
    "id": "wish-1",
    "jogoId": "game-123",
    "addedAt": "2024-01-15T10:30:00Z",
    "game": {
      "id": "game-123",
      "name": "The Witcher 3",
      "price": 59.99,
      "company": "CD Projekt Red",
      "category": "RPG"
    }
  }
]

// Remover jogo da lista de desejos
DELETE /make-server-23051d03/lista-desejos
Headers: { "Authorization": "Bearer <token>" }
Body: { "jogoId": "game-123" }
```

---

## 📊 9. RELATORIO ROUTES (`/relatorios`)

### Original: `routes/relatorio.js`

| Método | Rota Original | Nova Rota | Status | Middleware |
|--------|--------------|-----------|--------|------------|
| GET | `/relatorios/jogos-mais-vendidos` | `/relatorios/jogos-mais-vendidos?top=10&empresa=xxx` | ✅ | Auth |
| GET | - | `/reports/rankings` | ✅ **NOVO** | Auth + Admin |
| GET | - | `/reports/rankings-by-category` | ✅ **NOVO** | Auth + Admin |
| GET | - | `/reports/statistics` | ✅ **NOVO** | Auth + Admin |

**Implementação:** 
- `routes.tsx` (linhas 469-520) - Jogos mais vendidos
- `index.tsx` (linhas 1084+) - Relatórios adicionais

### Exemplos de Uso

```typescript
// Jogos mais vendidos (top 10, padrão)
GET /make-server-23051d03/relatorios/jogos-mais-vendidos?top=10
Headers: { "Authorization": "Bearer <token>" }

// Jogos mais vendidos de uma empresa específica
GET /make-server-23051d03/relatorios/jogos-mais-vendidos?top=5&empresa=company-1
Headers: { "Authorization": "Bearer <token>" }

Response: [
  {
    "id": "game-1",
    "name": "The Witcher 3",
    "sales": 50000,
    "price": 59.99,
    "revenue": 2999500,
    "company": "CD Projekt Red",
    "category": "RPG"
  }
]

// Rankings gerais (Admin)
GET /make-server-23051d03/reports/rankings
Headers: { "Authorization": "Bearer <admin-token>" }

// Rankings por categoria (Admin)
GET /make-server-23051d03/reports/rankings-by-category
Headers: { "Authorization": "Bearer <admin-token>" }

// Estatísticas gerais (Admin)
GET /make-server-23051d03/reports/statistics
Headers: { "Authorization": "Bearer <admin-token>" }
```

---

## 👤 10. USUARIO ROUTES (`/usuarios`)

### Original: `routes/usuario.js` e `routes/perfil.js`

| Método | Rota Original | Nova Rota | Status | Middleware |
|--------|--------------|-----------|--------|------------|
| GET | `/usuarios/:id` | `/usuarios/:id` | ✅ | Auth |
| GET | `/usuarios/my/games` | `/usuarios/jogos` | ✅ | Auth |
| GET | `/usuarios` | `/usuarios` | ✅ **NOVO** | Auth + Admin |
| GET | `/profiles` | `/perfis` | ✅ | Auth |
| POST | `/profiles` | `/perfis` | ✅ | Auth + Admin |

**Implementação:** `routes.tsx` (linhas 522-631)

### Exemplos de Uso

```typescript
// Obter detalhes de um usuário
GET /make-server-23051d03/usuarios/user-123
Headers: { "Authorization": "Bearer <token>" }

// Obter jogos do usuário (biblioteca)
GET /make-server-23051d03/usuarios/jogos
Headers: { "Authorization": "Bearer <token>" }
Response: [
  {
    "id": "game-1",
    "name": "The Witcher 3",
    "price": 59.99,
    "company": "CD Projekt Red",
    "category": "RPG",
    "activationKey": "ABCDE-12345-FGHIJ-67890"
  }
]

// Listar todos os usuários (Admin)
GET /make-server-23051d03/usuarios
Headers: { "Authorization": "Bearer <admin-token>" }

// Listar perfis
GET /make-server-23051d03/perfis
Headers: { "Authorization": "Bearer <token>" }

// Criar perfil (Admin)
POST /make-server-23051d03/perfis
Headers: { "Authorization": "Bearer <admin-token>" }
Body: { "nome": "Premium User" }
```

---

## 🆕 11. ROTAS ADICIONAIS (Não existiam no original)

| Método | Rota | Descrição | Middleware |
|--------|------|-----------|------------|
| GET | `/health` | Health check | Public |
| POST | `/seed` | Popular banco de dados | Public |
| GET | `/purchases` | Listar todas as compras | Auth + Admin |
| GET | `/reports/rankings` | Rankings gerais | Auth + Admin |
| GET | `/reports/rankings-by-category` | Rankings por categoria | Auth + Admin |
| GET | `/reports/statistics` | Estatísticas gerais | Auth + Admin |

---

## 📝 RESUMO GERAL

### Total de Rotas Implementadas

| Categoria | Rotas Originais | Rotas Novas | Total |
|-----------|----------------|-------------|-------|
| Auth | 3 | 4 | ✅ |
| Jogos | 5 | 5 | ✅ |
| Empresas | 5 | 5 | ✅ |
| Categorias | 0 | 5 | ✅ **NOVO** |
| Carrinho | 4 | 6 | ✅ |
| Vendas | 2 | 4 | ✅ |
| Avaliações | 4 | 4 | ✅ |
| Lista Desejos | 3 | 3 | ✅ |
| Relatórios | 1 | 4 | ✅ |
| Usuários | 3 | 5 | ✅ |
| Perfis | 2 | 2 | ✅ |
| Utilitários | 0 | 2 | ✅ **NOVO** |
| **TOTAL** | **32** | **49** | **✅ 153%** |

### Compatibilidade com API Original

- ✅ **100%** das rotas originais estão implementadas
- ✅ **53%** de rotas adicionais para funcionalidades extras
- ✅ **Todas** as rotas mantêm mesma lógica de negócio
- ✅ **Middlewares** de auth e admin implementados corretamente
- ✅ **Estrutura de dados** preservada (com adaptações KV Store)

### Diferenças Principais

1. **Prefixo**: `/make-server-23051d03/` adicionado a todas as rotas
2. **Auth**: JWT manual → Supabase Auth (mais seguro)
3. **Database**: SQLite → Supabase KV Store
4. **Naming**: Alguns endpoints em inglês (`/games` vs `/jogos`)
5. **Extras**: Rotas adicionais para melhor funcionalidade

---

## 🔐 Autenticação

Todas as rotas protegidas requerem o header:
```
Authorization: Bearer <access_token>
```

O token é retornado no endpoint `/auth/login`.

---

## 🚀 Como Usar

### 1. Configurar Environment Variables
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
```

### 2. Popular Banco de Dados
```bash
POST /make-server-23051d03/seed
```

### 3. Criar Usuário Admin
```bash
POST /make-server-23051d03/auth/signup
Body: {
  "name": "Admin",
  "email": "admin@synthx.com",
  "password": "admin123",
  "role": "admin"
}
```

### 4. Fazer Login
```bash
POST /make-server-23051d03/auth/login
Body: {
  "email": "admin@synthx.com",
  "password": "admin123"
}
```

### 5. Usar Token nas Requisições
```bash
GET /make-server-23051d03/games
Headers: { "Authorization": "Bearer <token>" }
```

---

**Documentação Completa:** Veja também `API_ENDPOINTS.md` e `CONTROLLER_MAPPING.md`

**Última Atualização:** Janeiro 2024
