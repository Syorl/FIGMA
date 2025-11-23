import { useState, useCallback } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useAuth } from './AuthContext';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-23051d03`;

interface APIError {
  error: string;
}

export function useAPI() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const makeRequest = useCallback(async <T,>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T | null> => {
    setLoading(true);
    setError(null);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> || {})
      };

      // Always add authorization header
      // Use user token if available, otherwise use public anon key
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        headers['Authorization'] = `Bearer ${publicAnonKey}`;
      }

      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
      });

      if (!response.ok) {
        let errorMsg = 'Erro na requisição';
        try {
          const data = await response.json();
          errorMsg = (data as APIError).error || `Erro ${response.status}`;
        } catch {
          errorMsg = `Erro HTTP ${response.status}`;
        }
        setError(errorMsg);
        console.error('API Error:', errorMsg, 'Status:', response.status);
        setLoading(false);
        return null;
      }

      const data = await response.json();
      setLoading(false);
      return data as T;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro de rede';
      setError(errorMsg);
      console.error('Request error:', errorMsg, err);
      setLoading(false);
      return null;
    }
  }, [token]);

  // Companies
  const getCompanies = useCallback(() => 
    makeRequest<{ success: boolean; companies: any[] }>('/companies'),
    [makeRequest]
  );

  const getCompany = useCallback((id: string) => 
    makeRequest<{ success: boolean; company: any }>(`/companies/${id}`),
    [makeRequest]
  );

  const createCompany = useCallback((data: any) =>
    makeRequest<{ success: boolean; company: any }>('/companies', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    [makeRequest]
  );

  const updateCompany = useCallback((id: string, data: any) =>
    makeRequest<{ success: boolean; company: any }>(`/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    [makeRequest]
  );

  const deleteCompany = useCallback((id: string) =>
    makeRequest<{ success: boolean; message: string }>(`/companies/${id}`, {
      method: 'DELETE'
    }),
    [makeRequest]
  );

  // Categories
  const getCategories = useCallback(() =>
    makeRequest<{ success: boolean; categories: any[] }>('/categories'),
    [makeRequest]
  );

  const createCategory = useCallback((data: any) =>
    makeRequest<{ success: boolean; category: any }>('/categories', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    [makeRequest]
  );

  const updateCategory = useCallback((id: string, data: any) =>
    makeRequest<{ success: boolean; category: any }>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    [makeRequest]
  );

  const deleteCategory = useCallback((id: string) =>
    makeRequest<{ success: boolean; message: string }>(`/categories/${id}`, {
      method: 'DELETE'
    }),
    [makeRequest]
  );

  // Games
  const getGames = useCallback((params?: { page?: number; limit?: number; category?: string; company?: string; search?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.company) queryParams.append('company', params.company);
    if (params?.search) queryParams.append('search', params.search);
    
    const query = queryParams.toString();
    return makeRequest<{ success: boolean; games: any[]; pagination?: any }>(`/games${query ? `?${query}` : ''}`);
  }, [makeRequest]);

  const getGame = useCallback((id: string) =>
    makeRequest<{ success: boolean; game: any }>(`/games/${id}`),
    [makeRequest]
  );

  const createGame = useCallback((data: any) =>
    makeRequest<{ success: boolean; game: any }>('/games', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    [makeRequest]
  );

  const updateGame = useCallback((id: string, data: any) =>
    makeRequest<{ success: boolean; game: any }>(`/games/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    [makeRequest]
  );

  const deleteGame = useCallback((id: string) =>
    makeRequest<{ success: boolean; message: string }>(`/games/${id}`, {
      method: 'DELETE'
    }),
    [makeRequest]
  );

  // Cart
  const getCart = useCallback(() =>
    makeRequest<{ success: boolean; cart: any }>('/cart'),
    [makeRequest]
  );

  const addToCart = useCallback((gameId: string) =>
    makeRequest<{ success: boolean; cart?: any; message?: string; alreadyInCart?: boolean }>('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ gameId })
    }),
    [makeRequest]
  );

  const removeFromCart = useCallback((gameId: string) =>
    makeRequest<{ success: boolean; cart: any }>(`/cart/${gameId}`, {
      method: 'DELETE'
    }),
    [makeRequest]
  );

  const clearCart = useCallback(() =>
    makeRequest<{ success: boolean; message: string }>('/cart', {
      method: 'DELETE'
    }),
    [makeRequest]
  );

  // Purchases
  const checkout = useCallback((paymentMethod?: string) =>
    makeRequest<{ success: boolean; purchase: any }>('/purchases/checkout', {
      method: 'POST',
      body: JSON.stringify({ paymentMethod })
    }),
    [makeRequest]
  );

  const getPurchaseHistory = useCallback(() =>
    makeRequest<{ success: boolean; purchases: any[] }>('/purchases/history'),
    [makeRequest]
  );

  const getAllPurchases = useCallback(() =>
    makeRequest<{ success: boolean; purchases: any[] }>('/purchases'),
    [makeRequest]
  );

  // Reviews
  const getGameReviews = useCallback((gameId: string) =>
    makeRequest<{ success: boolean; reviews: any[] }>(`/reviews/game/${gameId}`),
    [makeRequest]
  );

  const createReview = useCallback((data: { gameId: string; rating: number; comment?: string; hasSpoilers?: boolean }) =>
    makeRequest<{ success: boolean; review: any }>('/reviews', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    [makeRequest]
  );

  const getAllReviews = useCallback(() =>
    makeRequest<{ success: boolean; reviews: any[] }>('/reviews'),
    [makeRequest]
  );

  // Reports
  const getTopGames = useCallback(() =>
    makeRequest<{ success: boolean; topGames: any[] }>('/reports/top-games'),
    [makeRequest]
  );

  const getTopGamesByCompany = useCallback(() =>
    makeRequest<{ success: boolean; topGamesByCompany: any[] }>('/reports/top-games-by-company'),
    [makeRequest]
  );

  const getRankings = useCallback(() =>
    makeRequest<{ success: boolean; rankings: any }>('/reports/rankings'),
    [makeRequest]
  );

  const getRankingsByCategory = useCallback(() =>
    makeRequest<{ success: boolean; rankingsByCategory: any[] }>('/reports/rankings-by-category'),
    [makeRequest]
  );

  const getStatistics = useCallback(() =>
    makeRequest<{ success: boolean; statistics: any }>('/reports/statistics'),
    [makeRequest]
  );

  return {
    loading,
    error,
    // Companies
    getCompanies,
    getCompany,
    createCompany,
    updateCompany,
    deleteCompany,
    // Categories
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    // Games
    getGames,
    getGame,
    createGame,
    updateGame,
    deleteGame,
    // Cart
    getCart,
    addToCart,
    removeFromCart,
    clearCart,
    // Purchases
    checkout,
    getPurchaseHistory,
    getAllPurchases,
    // Reviews
    getGameReviews,
    createReview,
    getAllReviews,
    // Reports
    getTopGames,
    getTopGamesByCompany,
    getRankings,
    getRankingsByCategory,
    getStatistics
  };
}
