import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { AutomationProgress } from '../types';
import { ScreenshotViewer } from '../components/ScreenshotViewer';
import { ProgressTracker } from '../components/ProgressTracker';

interface LocationState {
  progress: AutomationProgress;
}

export function CompletionPage() {
  const { requestId } = useParams<{ requestId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState | null;

  if (!requestId || !state?.progress) {
    navigate('/');
    return null;
  }

  const { progress } = state;

  return (
    <div className="completion-page">
      <div className="completion-header">
        <h2>Purchase Complete</h2>
        <p>Order successfully placed via browser automation.</p>
      </div>

      {progress.screenshotUrl && (
        <ScreenshotViewer url={progress.screenshotUrl} />
      )}

      <ProgressTracker progress={progress} />

      <div className="completion-actions">
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          New Search
        </button>
      </div>
    </div>
  );
}
