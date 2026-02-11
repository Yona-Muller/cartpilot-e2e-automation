import { useState, useCallback } from 'react';
import { Product } from '../types';
import { searchProducts } from '../api/searchApi';

interface UseSearchResult {
  search: (query: string, maxPrice?: number) => Promise<Product[]>;
  isLoading: boolean;
  error: string | null;
  results: Product[] | null;
}

export function useSearch(): UseSearchResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Product[] | null>(null);

  const search = useCallback(async (query: string, maxPrice?: number): Promise<Product[]> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await searchProducts(query, maxPrice);
      setResults(response.products);
      return response.products;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Search failed';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { search, isLoading, error, results };
}
