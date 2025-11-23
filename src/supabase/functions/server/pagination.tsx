/**
 * SYNTHX API - Pagination Utilities
 * Funções auxiliares para paginação e ordenação
 */

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

/**
 * Extrai parâmetros de paginação da query string
 */
export function extractPaginationParams(query: (key: string) => string | undefined): PaginationParams {
  const page = parseInt(query('page') || '1');
  const limit = parseInt(query('limit') || '20');
  const sortBy = query('sortBy') || 'createdAt';
  const order = (query('order') || 'desc') as 'asc' | 'desc';

  return {
    page: Math.max(1, page),
    limit: Math.min(100, Math.max(1, limit)), // Max 100 items per page
    sortBy,
    order
  };
}

/**
 * Ordena array de objetos por propriedade
 */
export function sortData<T>(data: T[], sortBy: string, order: 'asc' | 'desc'): T[] {
  return [...data].sort((a: any, b: any) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    // Handle null/undefined
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;

    // String comparison
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return order === 'asc' 
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    // Number comparison
    if (order === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });
}

/**
 * Pagina array de dados
 */
export function paginateData<T>(
  data: T[],
  params: PaginationParams
): PaginationResult<T> {
  const { page = 1, limit = 20, sortBy = 'createdAt', order = 'desc' } = params;
  
  // Ordenar primeiro
  const sortedData = sortBy ? sortData(data, sortBy, order) : data;
  
  // Calcular paginação
  const total = sortedData.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const end = start + limit;
  
  // Extrair página
  const paginatedData = sortedData.slice(start, end);
  
  return {
    data: paginatedData,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: end < total,
      hasPrevious: page > 1
    }
  };
}
