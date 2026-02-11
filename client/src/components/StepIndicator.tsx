import { StepResult, STEP_LABELS } from '../types';

interface StepIndicatorProps {
  step: StepResult;
  isCurrent: boolean;
}

export function StepIndicator({ step, isCurrent }: StepIndicatorProps) {
  const label = STEP_LABELS[step.step] || step.step;

  const icon =
    step.status === 'completed'
      ? '\u2713'
      : step.status === 'failed'
        ? '\u2717'
        : step.status === 'running'
          ? '\u25CF'
          : '\u25CB';

  const statusClass = `step-indicator step-${step.status}${isCurrent ? ' step-current' : ''}`;

  return (
    <div className={statusClass}>
      <span className="step-icon">{icon}</span>
      <span className="step-label">{label}</span>
      {step.durationMs !== undefined && (
        <span className="step-duration">{(step.durationMs / 1000).toFixed(1)}s</span>
      )}
      {step.error && <span className="step-error">{step.error}</span>}
    </div>
  );
}
