import { useState, useEffect, useRef, useCallback } from 'react';
import { AutomationProgress } from '../types';
import { sseUrl } from '../api/client';

interface UseSSEResult {
  progress: AutomationProgress | null;
  isConnected: boolean;
  error: string | null;
  isComplete: boolean;
  isFailed: boolean;
}

export function useSSE(requestId: string | null): UseSSEResult {
  const [progress, setProgress] = useState<AutomationProgress | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  const cleanup = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setIsConnected(false);
  }, []);

  useEffect(() => {
    if (!requestId) return;

    const url = sseUrl(`/purchase/${requestId}/status`);
    const es = new EventSource(url);
    eventSourceRef.current = es;

    es.onopen = () => {
      setIsConnected(true);
      setError(null);
    };

    es.addEventListener('progress', (event) => {
      const data: AutomationProgress = JSON.parse(event.data);
      setProgress(data);
    });

    es.addEventListener('complete', (event) => {
      const data: AutomationProgress = JSON.parse(event.data);
      setProgress(data);
      setIsComplete(true);
      cleanup();
    });

    es.addEventListener('error', (event) => {
      if (event instanceof MessageEvent) {
        const data: AutomationProgress = JSON.parse(event.data);
        setProgress(data);
        setIsFailed(true);
        const failedStep = data.steps.find((s) => s.status === 'failed');
        setError(failedStep?.error || 'Purchase failed');
      }
      cleanup();
    });

    es.onerror = () => {
      // EventSource auto-reconnects, but if we're done, just close
      if (isComplete || isFailed) {
        cleanup();
      }
    };

    return cleanup;
  }, [requestId, cleanup, isComplete, isFailed]);

  return { progress, isConnected, error, isComplete, isFailed };
}
