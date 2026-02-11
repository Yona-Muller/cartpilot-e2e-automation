import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSSE } from '../hooks/useSSE';
import { ProgressTracker } from '../components/ProgressTracker';
import { ErrorBanner } from '../components/ErrorBanner';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function StatusPage() {
  const { requestId } = useParams<{ requestId: string }>();
  const navigate = useNavigate();
  const { progress, isComplete, isFailed, error } = useSSE(requestId || null);

  useEffect(() => {
    if (isComplete && requestId) {
      // Short delay so user sees the completed state before navigating
      const timer = setTimeout(() => {
        navigate(`/complete/${requestId}`, {
          state: { progress },
        });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isComplete, requestId, navigate, progress]);

  if (!requestId) {
    navigate('/');
    return null;
  }

  return (
    <div className="status-page">
      <h2>Purchase Status</h2>

      {!progress && !error && (
        <LoadingSpinner message="Connecting to automation..." />
      )}

      {progress && <ProgressTracker progress={progress} />}

      {isFailed && error && (
        <div className="status-actions">
          <ErrorBanner message={error} />
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Back to Search
          </button>
        </div>
      )}
    </div>
  );
}
