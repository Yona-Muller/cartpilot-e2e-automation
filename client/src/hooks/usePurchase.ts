import { useState, useCallback } from 'react';
import { initiatePurchase } from '../api/purchaseApi';
import { useSSE } from './useSSE';

interface UsePurchaseResult {
  startPurchase: (productId: string, productIndex: number, searchQuery: string) => Promise<string>;
  requestId: string | null;
  progress: ReturnType<typeof useSSE>['progress'];
  isConnected: boolean;
  isComplete: boolean;
  isFailed: boolean;
  error: string | null;
  isInitiating: boolean;
}

export function usePurchase(): UsePurchaseResult {
  const [requestId, setRequestId] = useState<string | null>(null);
  const [isInitiating, setIsInitiating] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  const sse = useSSE(requestId);

  const startPurchase = useCallback(async (
    productId: string,
    productIndex: number,
    searchQuery: string
  ): Promise<string> => {
    setIsInitiating(true);
    setInitError(null);
    try {
      const response = await initiatePurchase(productId, productIndex, searchQuery);
      setRequestId(response.requestId);
      return response.requestId;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to initiate purchase';
      setInitError(message);
      throw err;
    } finally {
      setIsInitiating(false);
    }
  }, []);

  return {
    startPurchase,
    requestId,
    progress: sse.progress,
    isConnected: sse.isConnected,
    isComplete: sse.isComplete,
    isFailed: sse.isFailed,
    error: initError || sse.error,
    isInitiating,
  };
}
