import { apiPost } from './client';
import { SearchResponse } from '../types';

export async function searchProducts(
  query: string,
  maxPrice?: number
): Promise<SearchResponse> {
  return apiPost<SearchResponse>('/search', { query, maxPrice });
}
