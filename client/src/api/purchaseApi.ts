import { apiPost } from './client';
import { PurchaseInitResponse } from '../types';

export async function initiatePurchase(
  productId: string,
  shipping?: { firstName?: string; lastName?: string; postalCode?: string }
): Promise<PurchaseInitResponse> {
  return apiPost<PurchaseInitResponse>('/purchase', { productId, shipping });
}
