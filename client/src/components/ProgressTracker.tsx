import { AutomationProgress } from '../types';
import { StepIndicator } from './StepIndicator';

interface ProgressTrackerProps {
  progress: AutomationProgress;
}

export function ProgressTracker({ progress }: ProgressTrackerProps) {
  return (
    <div className="progress-tracker">
      <h3 className="progress-title">
        {progress.overallStatus === 'COMPLETED'
          ? 'Purchase Complete'
          : progress.overallStatus === 'FAILED'
            ? 'Purchase Failed'
            : 'Purchase in Progress...'}
      </h3>
      <div className="steps-list">
        {progress.steps.map((step) => (
          <StepIndicator
            key={step.step}
            step={step}
            isCurrent={step.step === progress.currentStep}
          />
        ))}
      </div>
    </div>
  );
}
