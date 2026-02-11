import { apiPost } from './client';
import { PurchaseInitResponse } from '../types';

export async function initiatePurchase(
  productId: string,
  productIndex: number,
  searchQuery: string
): Promise<PurchaseInitResponse> {
  return apiPost<PurchaseInitResponse>('/purchase', {
    productId,
    productIndex,
    searchQuery,
  });
}
