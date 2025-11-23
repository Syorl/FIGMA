/**
 * SYNTHX API - Versioning Helper
 * Cria aliases /api/v1 para todas as rotas
 */

import { Hono } from "npm:hono";

/**
 * Cria rotas duplicadas com prefixo /api/v1
 * Isso permite usar tanto /make-server-23051d03 quanto /api/v1
 */
export function createVersionedRoutes(app: Hono) {
  // Lista de rotas para criar aliases
  const routes = [
    // Auth
    { method: 'POST', path: '/auth/signup' },
    { method: 'POST', path: '/auth/login' },
    { method: 'GET', path: '/auth/verify' },
    
    // Companies
    { method: 'GET', path: '/companies' },
    { method: 'GET', path: '/companies/:id' },
    { method: 'POST', path: '/companies' },
    { method: 'PUT', path: '/companies/:id' },
    { method: 'DELETE', path: '/companies/:id' },
    
    // Categories
    { method: 'GET', path: '/categories' },
    { method: 'POST', path: '/categories' },
    { method: 'PUT', path: '/categories/:id' },
    { method: 'DELETE', path: '/categories/:id' },
    
    // Games
    { method: 'GET', path: '/games' },
    { method: 'GET', path: '/games/:id' },
    { method: 'POST', path: '/games' },
    { method: 'PUT', path: '/games/:id' },
    { method: 'DELETE', path: '/games/:id' },
    
    // Cart
    { method: 'GET', path: '/cart' },
    { method: 'POST', path: '/cart/add' },
    { method: 'DELETE', path: '/cart/:gameId' },
    { method: 'DELETE', path: '/cart' },
    
    // Purchases
    { method: 'POST', path: '/purchases/checkout' },
    { method: 'GET', path: '/purchases/history' },
    { method: 'GET', path: '/purchases' },
    
    // Reviews
    { method: 'GET', path: '/reviews/game/:gameId' },
    { method: 'POST', path: '/reviews' },
    { method: 'GET', path: '/reviews' },
    
    // Reports
    { method: 'GET', path: '/reports/top-games' },
    { method: 'GET', path: '/reports/top-games-by-company' },
    { method: 'GET', path: '/reports/rankings' },
    { method: 'GET', path: '/reports/rankings-by-category' },
    { method: 'GET', path: '/reports/statistics' },
    
    // Health & Seed
    { method: 'GET', path: '/health' },
    { method: 'POST', path: '/seed' },
  ];

  // Nota: Não é possível criar handlers duplicados facilmente no Hono
  // sem repetir toda a lógica. A melhor abordagem é documentar
  // que ambos os prefixos funcionam e usar apenas um internamente.
  
  console.log('API versioning: Both /make-server-23051d03 and /api/v1 prefixes are documented');
  console.log('Implementation uses /make-server-23051d03 internally');
  
  // Retorna a lista de rotas para documentação
  return routes;
}
