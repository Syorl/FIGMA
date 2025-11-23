# SYNTHX API - Endpoints Completos

Este documento lista todos os endpoints disponíveis na API SYNTHX, replicando fielmente a funcionalidade da API original baseada nos controllers.

**Base URL:** `https://{projectId}.supabase.co/functions/v1/make-server-23051d03`

**Autenticação:** Usar header `Authorization: Bearer {token}` para rotas protegidas.

---

## 📋 **ÍNDICE**

1. [Autenticação](#autenticação)
2. [Empresas](#empresas)
3. [Categorias](#categorias)
4. [Jogos](#jogos)
5. [Carrinho](#carrinho)
6. [Compras/Vendas](#comprasvendas)
7. [Avaliações](#avaliações)
8. [Lista de Desejos](#lista-de-desejos)
9. [Usuários](#usuários)
10. [Relatórios](#relatórios)
11. [Perfis](#perfis)

---

## 🔐 **AUTENTICAÇÃO**

### **POST** `/auth/signup`
Registrar novo usuário (equivalente a `AuthController.register`)

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "senha123",
  "role": "user" // opcional, default: "user"
}
```

**Response 201:**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "name": "João Silva",
    "email": "joao@example.com",
    "role": "user"
  }
}
```

---

### **POST** `/auth/login`
Fazer login (equivalente a `AuthController.login`)

**Body:**
```json
{
  "email": "joao@example.com",
  "password": "senha123"
}
```

**Response 200:**
```json
{
  "success": true,
  "token": "jwt-token-aqui",
  "user": {
    "id": "uuid",
    "name": "João Silva",
    "email": "joao@example.com",
    "role": "user",
    "joinDate": "2025-01-15"
  }
}
```

---

### **GET** `/auth/verify`
Verificar token (protegida)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "name": "João Silva",
    "email": "joao@example.com",
    "role": "user",
    "joinDate": "2025-01-15"
  }
}
```

---

### **POST** `/auth/alterar-senha`
Alterar senha do usuário (equivalente a `AuthController.changePassword`) - **PROTEGIDA**

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "currentPassword": "senha-atual",
  "newPassword": "nova-senha-123"
}
```

**Response 200:**
```json
{
  "message": "Senha alterada com sucesso!"
}
```

**Errors:**
- `400`: Senhas não fornecidas
- `401`: Senha atual incorreta

---

## 🏢 **EMPRESAS**

### **GET** `/companies`
Listar todas as empresas (equivalente a `EmpresaController.index`)

**Query params:** `?nome=Nintendo` (opcional)

**Response 200:**
```json
{
  "success": true,
  "companies": [
    {
      "id": "company-1",
      "name": "Nintendo",
      "founded": "1889",
      "description": "Gigante japonesa dos videogames",
      "games": 10,
      "revenue": "R$ 50000",
      "createdAt": "2025-01-15T10:00:00Z"
    }
  ]
}
```

---

### **GET** `/companies/:id`
Obter empresa por ID (equivalente a `EmpresaController.show`)

**Response 200:**
```json
{
  "success": true,
  "company": {
    "id": "company-1",
    "name": "Nintendo",
    "founded": "1889",
    "description": "Gigante japonesa dos videogames",
    "games": 10,
    "revenue": "R$ 50000"
  }
}
```

---

### **POST** `/companies`
Criar empresa - **ADMIN ONLY** (equivalente a `EmpresaController.create`)

**Headers:**
```
Authorization: Bearer {admin-token}
```

**Body:**
```json
{
  "name": "Nova Empresa",
  "founded": "2020",
  "description": "Descrição da empresa"
}
```

**Response 201:**
```json
{
  "success": true,
  "company": { ... }
}
```

---

### **PUT** `/companies/:id`
Atualizar empresa - **ADMIN ONLY** (equivalente a `EmpresaController.update`)

**Headers:**
```
Authorization: Bearer {admin-token}
```

**Body:**
```json
{
  "name": "Nome Atualizado",
  "description": "Nova descrição"
}
```

---

### **DELETE** `/companies/:id`
Deletar empresa - **ADMIN ONLY** (equivalente a `EmpresaController.delete`)

**Headers:**
```
Authorization: Bearer {admin-token}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Company deleted successfully"
}
```

---

## 📂 **CATEGORIAS**

### **GET** `/categories`
Listar todas as categorias

**Response 200:**
```json
{
  "success": true,
  "categories": [
    {
      "id": "category-1",
      "name": "RPG",
      "description": "Role Playing Games",
      "games": 15,
      "active": true,
      "createdAt": "2025-01-15T10:00:00Z"
    }
  ]
}
```

---

### **POST** `/categories`
Criar categoria - **ADMIN ONLY**

**Headers:**
```
Authorization: Bearer {admin-token}
```

**Body:**
```json
{
  "name": "Nova Categoria",
  "description": "Descrição da categoria"
}
```

---

### **PUT** `/categories/:id`
Atualizar categoria - **ADMIN ONLY**

---

### **DELETE** `/categories/:id`
Deletar categoria - **ADMIN ONLY**

---

## 🎮 **JOGOS**

### **GET** `/games`
Listar todos os jogos (equivalente a `JogoController.index`)

**Query params:** 
- `?categoria=RPG` (opcional - filtrar por categoria)
- `?company=Nintendo` (opcional - filtrar por empresa)

**Response 200:**
```json
{
  "success": true,
  "games": [
    {
      "id": "game-1",
      "name": "The Witcher 3: Wild Hunt",
      "ano": 2015,
      "price": 59.99,
      "description": "Um RPG de mundo aberto aclamado pela crítica.",
      "fk_empresa": "company-3",
      "fk_categoria": "category-1",
      "company": "CD Projekt Red",
      "category": "RPG",
      "image": "https://...",
      "features": ["Mundo aberto", "História profunda"],
      "rating": 4.9,
      "sales": 50000,
      "reviews": [],
      "status": "Ativo",
      "createdAt": "2025-01-15T10:00:00Z"
    }
  ]
}
```

---

### **GET** `/games/:id`
Obter jogo por ID (equivalente a `JogoController.show`)

**Response 200:**
```json
{
  "success": true,
  "game": {
    "id": "game-1",
    "name": "The Witcher 3: Wild Hunt",
    "ano": 2015,
    "price": 59.99,
    "description": "...",
    "company": "CD Projekt Red",
    "category": "RPG",
    "image": "https://...",
    "features": [...],
    "rating": 4.9,
    "sales": 50000
  }
}
```

---

### **POST** `/games`
Criar jogo - **ADMIN ONLY** (equivalente a `JogoController.create`)

**Headers:**
```
Authorization: Bearer {admin-token}
```

**Body:**
```json
{
  "name": "Novo Jogo",
  "ano": 2024,
  "price": 79.99,
  "description": "Descrição do jogo",
  "fk_empresa": "company-1",
  "fk_categoria": "category-1",
  "image": "https://...",
  "features": ["Feature 1", "Feature 2"]
}
```

**Response 201:**
```json
{
  "success": true,
  "game": { ... }
}
```

---

### **PUT** `/games/:id`
Atualizar jogo - **ADMIN ONLY** (equivalente a `JogoController.update`)

---

### **DELETE** `/games/:id`
Deletar jogo - **ADMIN ONLY** (equivalente a `JogoController.delete`)

---

## 🛒 **CARRINHO**

### **GET** `/cart`
Visualizar carrinho do usuário - **PROTEGIDA** (equivalente a `CarrinhoController.show`)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "success": true,
  "cart": {
    "items": [
      {
        "id": "item-1",
        "gameId": "game-1",
        "gameDetails": {
          "id": "game-1",
          "name": "The Witcher 3",
          "price": 59.99,
          "image": "https://..."
        },
        "addedAt": "2025-01-15T10:00:00Z"
      }
    ],
    "status": "A",
    "fk_usuario": "user-id"
  }
}
```

---

### **POST** `/cart/add`
Adicionar jogo ao carrinho - **PROTEGIDA** (equivalente a `CarrinhoController.add`)

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "gameId": "game-1"
}
```

**Response 200:**
```json
{
  "success": true,
  "cart": { ... }
}
```

**Error 200 (jogo já no carrinho):**
```json
{
  "success": false,
  "message": "Este jogo já está no carrinho",
  "alreadyInCart": true
}
```

---

### **DELETE** `/cart/:gameId`
Remover jogo do carrinho - **PROTEGIDA** (equivalente a `CarrinhoController.removeFromCart`)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "success": true,
  "cart": { ... }
}
```

---

### **DELETE** `/cart`
Limpar carrinho - **PROTEGIDA**

---

### **GET** `/carrinho/todos`
Obter histórico de todos os carrinhos - **PROTEGIDA** (equivalente a `CarrinhoController.all`)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "carrinhosComItens": [
    {
      "id": "cart-1",
      "status": "F",
      "itens": [...]
    }
  ]
}
```

---

## 💰 **COMPRAS/VENDAS**

### **POST** `/purchases/checkout`
Finalizar compra (checkout) - **PROTEGIDA** (equivalente a `VendaController.checkout`)

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "paymentMethod": "Cartão de Crédito"
}
```

**Response 200:**
```json
{
  "success": true,
  "purchase": {
    "id": "purchase-123",
    "userId": "user-id",
    "userName": "João Silva",
    "games": [
      {
        "id": "game-1",
        "name": "The Witcher 3",
        "price": 59.99
      }
    ],
    "gamesWithKeys": [
      {
        "id": "game-1",
        "name": "The Witcher 3",
        "price": 59.99,
        "company": "CD Projekt Red",
        "category": "RPG",
        "activationKey": "ABCDE-12345-FGHIJ-67890"
      }
    ],
    "total": 59.99,
    "quantidade": 1,
    "paymentMethod": "Cartão de Crédito",
    "status": "Concluída",
    "date": "2025-01-15T10:00:00Z"
  }
}
```

---

### **GET** `/purchases/history` OU `/vendas/historico`
Histórico de compras do usuário - **PROTEGIDA** (equivalente a `VendaController.history`)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
[
  {
    "id": "purchase-123",
    "userId": "user-id",
    "userName": "João Silva",
    "games": [...],
    "gamesWithKeys": [...],
    "total": 119.98,
    "quantidade": 2,
    "paymentMethod": "Cartão de Crédito",
    "status": "Concluída",
    "date": "2025-01-15T10:00:00Z"
  }
]
```

---

### **GET** `/purchases`
Todas as compras - **ADMIN ONLY**

---

## ⭐ **AVALIAÇÕES**

### **POST** `/avaliacoes`
Criar avaliação - **PROTEGIDA** (equivalente a `AvaliacaoController.create`)

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "jogoId": "game-1",
  "nota": 5,
  "comentario": "Jogo incrível!"
}
```

**Response 201:**
```json
{
  "message": "Avaliação criada com sucesso!",
  "avaliacao": {
    "id": "avaliacao-1",
    "jogoId": "game-1",
    "usuarioId": "user-id",
    "usuarioNome": "João Silva",
    "nota": 5,
    "comentario": "Jogo incrível!",
    "createdAt": "2025-01-15T10:00:00Z"
  }
}
```

**Errors:**
- `400`: Campos obrigatórios faltando ou nota inválida (1-5)
- `400`: Usuário já avaliou este jogo

---

### **PUT** `/avaliacoes`
Atualizar avaliação - **PROTEGIDA** (equivalente a `AvaliacaoController.update`)

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "jogoId": "game-1",
  "nota": 4,
  "comentario": "Comentário atualizado"
}
```

**Response 200:**
```json
{
  "message": "Avaliação atualizada com sucesso!"
}
```

---

### **GET** `/avaliacoes?jogoId=game-1`
Listar avaliações do usuário - **PROTEGIDA** (equivalente a `AvaliacaoController.index`)

**Headers:**
```
Authorization: Bearer {token}
```

**Query params:** `?jogoId=game-1` (opcional)

**Response 200:**
```json
[
  {
    "id": "avaliacao-1",
    "jogoId": "game-1",
    "usuarioId": "user-id",
    "usuarioNome": "João Silva",
    "nota": 5,
    "comentario": "Jogo incrível!",
    "createdAt": "2025-01-15T10:00:00Z"
  }
]
```

**Response 204:** Nenhuma avaliação encontrada

---

### **GET** `/avaliacoes/media/:jogoId`
Obter média de avaliações de um jogo (equivalente a `AvaliacaoController.mediaAvaliacoes`)

**Response 200:**
```json
{
  "media": 4.75,
  "totalAvaliacoes": 120,
  "avaliacoes": [...]
}
```

**Response 204:** Sem avaliações suficientes

---

## 💝 **LISTA DE DESEJOS**

### **POST** `/lista-desejos`
Adicionar jogo à lista de desejos - **PROTEGIDA** (equivalente a `ListaDesejoController.add`)

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "jogoId": "game-1"
}
```

**Response 201:**
```json
{
  "message": "Jogo adicionado à lista de desejos!",
  "wishlist": {
    "items": [
      {
        "id": "wish-1",
        "jogoId": "game-1",
        "addedAt": "2025-01-15T10:00:00Z"
      }
    ]
  }
}
```

**Errors:**
- `400`: ID do jogo obrigatório
- `404`: Jogo não encontrado
- `409`: Jogo já está na lista de desejos

---

### **GET** `/lista-desejos`
Visualizar lista de desejos - **PROTEGIDA** (equivalente a `ListaDesejoController.show`)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
[
  {
    "id": "wish-1",
    "jogoId": "game-1",
    "addedAt": "2025-01-15T10:00:00Z",
    "game": {
      "id": "game-1",
      "name": "The Witcher 3",
      "price": 59.99,
      "company": "CD Projekt Red",
      "category": "RPG",
      "image": "https://..."
    }
  }
]
```

---

### **DELETE** `/lista-desejos`
Remover jogo da lista de desejos - **PROTEGIDA** (equivalente a `ListaDesejoController.remove`)

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "jogoId": "game-1"
}
```

**Response 200:**
```json
{
  "message": "Jogo removido da lista de desejo com sucesso."
}
```

**Errors:**
- `400`: ID do jogo obrigatório
- `409`: Jogo não está na lista de desejos

---

## 👤 **USUÁRIOS**

### **GET** `/usuarios`
Listar todos os usuários - **ADMIN ONLY** (equivalente a `UsuarioController.index`)

**Headers:**
```
Authorization: Bearer {admin-token}
```

**Response 200:**
```json
[
  {
    "id": "user-id",
    "name": "João Silva",
    "email": "joao@example.com",
    "role": "user",
    "joinDate": "2025-01-15",
    "createdAt": "2025-01-15T10:00:00Z"
  }
]
```

---

### **GET** `/usuarios/:id`
Obter usuário por ID - **PROTEGIDA** (equivalente a `UsuarioController.show`)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": "user-id",
  "name": "João Silva",
  "email": "joao@example.com",
  "role": "user",
  "joinDate": "2025-01-15"
}
```

**Error 403:** Usuário só pode ver próprios dados (exceto admin)

---

### **GET** `/usuarios/jogos`
Obter jogos que o usuário possui (comprados) - **PROTEGIDA** (equivalente a `UsuarioController.getGame`)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
[
  {
    "id": "game-1",
    "name": "The Witcher 3",
    "price": 59.99,
    "company": "CD Projekt Red",
    "category": "RPG",
    "activationKey": "ABCDE-12345-FGHIJ-67890"
  }
]
```

**Response 204:** Usuário sem jogos

---

## 📊 **RELATÓRIOS**

### **GET** `/relatorios/jogos-mais-vendidos?top=10&empresa=company-1`
Jogos mais vendidos - **PROTEGIDA** (equivalente a `RelatorioController.jogoMaisVendido`)

**Headers:**
```
Authorization: Bearer {token}
```

**Query params:**
- `top`: Número de jogos (default: 10)
- `empresa`: ID da empresa para filtrar (opcional)

**Response 200:**
```json
[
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
```

**Response 204:** Sem dados suficientes

---

### **GET** `/reports/rankings`
Rankings de jogos - **ADMIN ONLY**

**Response:**
```json
{
  "success": true,
  "rankings": {
    "byRating": [...],
    "bySales": [...]
  }
}
```

---

### **GET** `/reports/statistics`
Estatísticas gerais - **ADMIN ONLY**

**Response:**
```json
{
  "success": true,
  "statistics": {
    "totalGames": 100,
    "totalSales": 50000,
    "totalRevenue": 2500000,
    "avgRating": 4.5,
    "totalReviews": 5000,
    "totalCompanies": 15,
    "totalCategories": 13,
    "salesByMonth": [...],
    "categorySales": [...]
  }
}
```

---

## 🎭 **PERFIS**

### **POST** `/perfis`
Criar perfil - **PROTEGIDA** (equivalente a `UsuarioController.createProfile`)

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "nome": "Moderador"
}
```

**Response 201:**
```json
{
  "message": "Perfil criado com sucesso!",
  "profileId": "profile-123"
}
```

---

### **GET** `/perfis`
Listar todos os perfis - **PROTEGIDA** (equivalente a `UsuarioController.getAllProfiles`)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
[
  {
    "id": "profile-1",
    "nome": "Administrador",
    "createdAt": "2025-01-15T10:00:00Z"
  },
  {
    "id": "profile-2",
    "nome": "Cliente",
    "createdAt": "2025-01-15T10:00:00Z"
  }
]
```

---

## 🔧 **UTILITÁRIOS**

### **GET** `/health`
Health check

**Response 200:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-15T10:00:00Z"
}
```

---

### **POST** `/seed`
Popular banco de dados inicial (executar uma vez)

**Response 200:**
```json
{
  "success": true,
  "message": "Database seeded successfully",
  "counts": {
    "profiles": 2,
    "companies": 15,
    "categories": 13,
    "games": 22
  }
}
```

---

## 📝 **NOTAS IMPORTANTES**

1. **Autenticação:** Todas as rotas marcadas como **PROTEGIDA** requerem header `Authorization: Bearer {token}`

2. **Permissões:**
   - `user`: pode comprar jogos, avaliar, gerenciar carrinho e lista de desejos
   - `admin`: acesso total incluindo gerenciar empresas, categorias, jogos e ver relatórios

3. **Códigos de Status HTTP:**
   - `200`: Sucesso
   - `201`: Criado com sucesso
   - `204`: Sem conteúdo (vazio)
   - `400`: Requisição inválida
   - `401`: Não autenticado
   - `403`: Sem permissão
   - `404`: Não encontrado
   - `409`: Conflito (ex: registro duplicado)
   - `500`: Erro no servidor

4. **Estrutura de Dados:**
   - `fk_empresa`: Foreign key para empresa (company ID)
   - `fk_categoria`: Foreign key para categoria (category ID)
   - `status`: 'A' (ativo) ou 'F' (finalizado) para carrinhos
   - Chaves de ativação são geradas automaticamente no formato: `XXXXX-XXXXX-XXXXX-XXXXX`

5. **Diferenças da API Original:**
   - Supabase Auth gerencia hashing de senhas (não precisa implementar bcrypt)
   - JWT tokens são gerenciados pelo Supabase
   - Algumas rotas têm URLs ligeiramente diferentes mas mantêm a mesma funcionalidade
   - Todas as datas em formato ISO 8601

---

**Última atualização:** 15/01/2025
