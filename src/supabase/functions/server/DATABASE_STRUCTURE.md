# Estrutura do Banco de Dados - SYNTHX

Este documento descreve a estrutura de dados do backend SYNTHX, adaptada do esquema SQLite original para o sistema de KV store do Supabase.

## Visão Geral

O backend foi redesenhado para refletir fielmente a estrutura do banco de dados SQLite fornecido, mantendo todas as entidades e relacionamentos necessários para uma loja digital de jogos completa.

## Entidades Principais

### 1. Perfis (perfis)
**Armazenamento:** Via Supabase Auth (user_metadata.role)
- Administrador (admin)
- Cliente (user)

### 2. Usuários (usuarios)
**Chave KV:** `users:{userId}`
```typescript
{
  id: string,
  nome: string,
  email: string,
  role: 'admin' | 'user',
  joinDate: string,
  createdAt: string
}
```
**Nota:** Senha gerenciada pelo Supabase Auth, não armazenada no KV.

### 3. Empresas (empresas)
**Chave KV:** `companies:{companyId}`
```typescript
{
  id: string,
  name: string,
  founded: string,
  description: string,
  games: number,
  revenue: string,
  createdAt: string
}
```

**Empresas Seed:**
- Nintendo, Sony, Microsoft, Valve
- Electronic Arts, Activision, Ubisoft
- Rockstar Games, Bandai Namco, Sega
- Capcom, Square Enix, Epic Games
- CD Projekt Red, Riot Games, Blizzard Entertainment
- Dumativa

### 4. Categorias (categorias)
**Chave KV:** `categories:{categoryId}`
```typescript
{
  id: string,
  name: string,
  description: string,
  games: number,
  active: boolean,
  createdAt: string
}
```

**Categorias Seed:**
Ação, Aventura, RPG, Estratégia, Simulação, Esportes, Corrida, Puzzle, Luta, Tiro, Plataforma, Horror, Indie

### 5. Jogos (jogos)
**Chave KV:** `games:{gameId}`
```typescript
{
  id: string,
  name: string,
  ano: number,              // Campo adicionado
  price: number,
  description: string,
  fk_empresa: string,       // ID da empresa (FK)
  fk_categoria: string,     // ID da categoria (FK)
  image: string,
  features: string[],
  rating: number,
  sales: number,
  reviews: any[],
  status: string,
  createdAt: string
}
```

**Importante:** Os campos `company` e `category` são retornados nas APIs como nomes enriquecidos a partir dos IDs das foreign keys.

### 6. Carrinhos (carrinhos)
**Chave KV:** `carts:{userId}`
```typescript
{
  items: CartItem[],
  status: 'A' | 'F',        // A=Ativo, F=Finalizado
  fk_usuario: string,       // ID do usuário
  fk_venda?: string,        // ID da venda (quando finalizado)
  lastPurchaseDate?: string
}
```

### 7. Itens do Carrinho (itens_carrinho)
```typescript
CartItem {
  id: string,
  gameId: string,           // fk_jogo
  addedAt: string,
  chave_ativacao?: string   // Gerada apenas no checkout
}
```

### 8. Vendas (vendas)
**Chave KV:** `purchases:{purchaseId}`
```typescript
{
  id: string,
  userId: string,           // fk_usuario
  userName: string,
  games: GameSummary[],
  gamesWithKeys: GameWithKey[],
  total: number,            // valor_total
  quantidade: number,       // Quantidade de jogos
  paymentMethod: string,
  status: string,
  date: string,             // data da venda
  createdAt: string
}
```

**Chave KV adicional:** `purchases:user:{userId}` (array de purchaseIds)

### 9. Avaliações (avaliacoes)
**Chave KV:** `reviews:game:{gameId}:{reviewId}` e `reviews:{reviewId}`
```typescript
{
  id: string,
  gameId: string,           // fk_jogo
  gameName: string,
  userId: string,           // fk_usuario
  userName: string,
  nota: number,             // rating (1-5)
  comentario: string,       // comment
  date: string,             // data
  createdAt: string
}
```

### 10. Lista de Desejos (lista_desejos)
**Chave KV:** `wishlist:{userId}:{gameId}`
```typescript
{
  id: string,
  userId: string,           // fk_usuario
  gameId: string,           // fk_jogo
  addedAt: string
}
```

## Rotas da API

### Autenticação
- `POST /make-server-23051d03/auth/signup` - Criar conta
- `POST /make-server-23051d03/auth/login` - Login
- `GET /make-server-23051d03/auth/verify` - Verificar token

### Empresas
- `GET /make-server-23051d03/companies` - Listar todas
- `GET /make-server-23051d03/companies/:id` - Obter uma
- `POST /make-server-23051d03/companies` - Criar (admin)
- `PUT /make-server-23051d03/companies/:id` - Atualizar (admin)
- `DELETE /make-server-23051d03/companies/:id` - Deletar (admin)

### Categorias
- `GET /make-server-23051d03/categories` - Listar todas
- `POST /make-server-23051d03/categories` - Criar (admin)
- `PUT /make-server-23051d03/categories/:id` - Atualizar (admin)
- `DELETE /make-server-23051d03/categories/:id` - Deletar (admin)

### Jogos
- `GET /make-server-23051d03/games?category=X&company=Y` - Listar (com filtros opcionais)
- `GET /make-server-23051d03/games/:id` - Obter um
- `POST /make-server-23051d03/games` - Criar (admin)
- `PUT /make-server-23051d03/games/:id` - Atualizar (admin)
- `DELETE /make-server-23051d03/games/:id` - Deletar (admin)

### Carrinho
- `GET /make-server-23051d03/cart` - Obter carrinho do usuário
- `POST /make-server-23051d03/cart/add` - Adicionar jogo
- `DELETE /make-server-23051d03/cart/:gameId` - Remover jogo
- `DELETE /make-server-23051d03/cart` - Limpar carrinho

### Compras
- `POST /make-server-23051d03/purchases/checkout` - Finalizar compra
- `GET /make-server-23051d03/purchases/history` - Histórico do usuário
- `GET /make-server-23051d03/purchases` - Todas as compras (admin)

### Avaliações
- `GET /make-server-23051d03/reviews/game/:gameId` - Avaliações de um jogo
- `POST /make-server-23051d03/reviews` - Criar avaliação
- `GET /make-server-23051d03/reviews` - Todas avaliações (admin)

### Lista de Desejos
- `GET /make-server-23051d03/wishlist` - Obter lista do usuário
- `POST /make-server-23051d03/wishlist/add` - Adicionar jogo
- `DELETE /make-server-23051d03/wishlist/:gameId` - Remover jogo

### Relatórios (Admin)
- `GET /make-server-23051d03/reports/top-games` - Top 10 jogos
- `GET /make-server-23051d03/reports/top-games-by-company` - Top por empresa
- `GET /make-server-23051d03/reports/rankings` - Rankings gerais
- `GET /make-server-23051d03/reports/rankings-by-category` - Rankings por categoria
- `GET /make-server-23051d03/reports/statistics` - Estatísticas gerais

## Características Especiais

### Chaves de Ativação
Quando um usuário finaliza uma compra (checkout), o sistema:
1. Gera uma chave de ativação única para cada jogo no formato: `XXXXX-XXXXX-XXXXX-XXXXX`
2. Armazena essas chaves no objeto `gamesWithKeys` da venda
3. Permite que o usuário visualize suas chaves no histórico de compras

### Status do Carrinho
- `'A'` (Ativo) - Carrinho em uso
- `'F'` (Finalizado) - Carrinho convertido em venda

### Permissões
- **Admin:** Pode gerenciar empresas, categorias, jogos e visualizar relatórios
- **User:** Pode comprar jogos, avaliar e visualizar histórico

### Seed Inicial
Execute `POST /make-server-23051d03/seed` para popular o banco com:
- 17 empresas
- 13 categorias
- 12 jogos de exemplo (incluindo títulos famosos como Zelda, Cyberpunk 2077, Elden Ring, etc.)

## Dados Enriquecidos

As rotas de jogos retornam dados enriquecidos automaticamente, convertendo `fk_empresa` e `fk_categoria` para os nomes completos das empresas e categorias, facilitando a exibição no frontend sem necessidade de múltiplas chamadas à API.
