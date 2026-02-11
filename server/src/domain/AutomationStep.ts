import { OrderStatus, StepName } from './types.js';

export interface StepResult {
  step: StepName;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  error?: string;
  data?: unknown;
}

export interface AutomationProgress {
  requestId: string;
  orderId?: string;
  steps: StepResult[];
  currentStep: StepName | null;
  overallStatus: OrderStatus;
  screenshotUrl?: string;
}

export function createInitialProgress(
  requestId: string,
  stepNames: StepName[]
): AutomationProgress {
  return {
    requestId,
    steps: stepNames.map((step) => ({ step, status: 'pending' as const })),
    currentStep: null,
    overallStatus: OrderStatus.PENDING,
  };
}

export function advanceStep(
  progress: AutomationProgress,
  step: StepName
): AutomationProgress {
  const steps = progress.steps.map((s) =>
    s.step === step
      ? { ...s, status: 'running' as const, startedAt: new Date().toISOString() }
      : s
  );
  return {
    ...progress,
    steps,
    currentStep: step,
    overallStatus: OrderStatus.IN_PROGRESS,
  };
}

export function completeStep(
  progress: AutomationProgress,
  step: StepName,
  data?: unknown
): AutomationProgress {
  const now = new Date().toISOString();
  const steps = progress.steps.map((s) => {
    if (s.step !== step) return s;
    const durationMs = s.startedAt
      ? new Date(now).getTime() - new Date(s.startedAt).getTime()
      : undefined;
    return { ...s, status: 'completed' as const, completedAt: now, durationMs, data };
  });
  return { ...progress, steps };
}

export function failStep(
  progress: AutomationProgress,
  step: StepName,
  error: string
): AutomationProgress {
  const now = new Date().toISOString();
  const steps = progress.steps.map((s) => {
    if (s.step !== step) return s;
    const durationMs = s.startedAt
      ? new Date(now).getTime() - new Date(s.startedAt).getTime()
      : undefined;
    return { ...s, status: 'failed' as const, completedAt: now, durationMs, error };
  });
  return {
    ...progress,
    steps,
    overallStatus: OrderStatus.FAILED,
  };
}
