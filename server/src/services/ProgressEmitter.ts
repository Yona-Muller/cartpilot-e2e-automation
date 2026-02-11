import { EventEmitter } from 'events';
import {
  AutomationProgress,
  createInitialProgress,
  advanceStep,
  completeStep,
  failStep,
} from '../domain/AutomationStep.js';
import { StepName, OrderStatus } from '../domain/types.js';
import { logger } from '../logging/logger.js';

export class ProgressEmitter extends EventEmitter {
  private progressMap: Map<string, AutomationProgress> = new Map();

  initProgress(requestId: string, steps: StepName[]): AutomationProgress {
    const progress = createInitialProgress(requestId, steps);
    this.progressMap.set(requestId, progress);
    this.emit('progress', progress);
    return progress;
  }

  stepStarted(requestId: string, step: StepName): void {
    const current = this.progressMap.get(requestId);
    if (!current) return;

    const updated = advanceStep(current, step);
    this.progressMap.set(requestId, updated);
    logger.info({ requestId, step }, `Step started: ${step}`);
    this.emit('progress', updated);
  }

  stepCompleted(requestId: string, step: StepName, data?: unknown): void {
    const current = this.progressMap.get(requestId);
    if (!current) return;

    const updated = completeStep(current, step, data);
    this.progressMap.set(requestId, updated);

    const stepResult = updated.steps.find((s) => s.step === step);
    logger.info(
      { requestId, step, durationMs: stepResult?.durationMs },
      `Step completed: ${step}`
    );
    this.emit('progress', updated);
  }

  stepFailed(requestId: string, step: StepName, error: string): void {
    const current = this.progressMap.get(requestId);
    if (!current) return;

    const updated = failStep(current, step, error);
    this.progressMap.set(requestId, updated);
    logger.error({ requestId, step, error }, `Step failed: ${step}`);
    this.emit('progress', updated);
  }

  markCompleted(requestId: string, screenshotUrl?: string): void {
    const current = this.progressMap.get(requestId);
    if (!current) return;

    const updated: AutomationProgress = {
      ...current,
      overallStatus: OrderStatus.COMPLETED,
      screenshotUrl,
    };
    this.progressMap.set(requestId, updated);
    this.emit('progress', updated);
  }

  getProgress(requestId: string): AutomationProgress | undefined {
    return this.progressMap.get(requestId);
  }

  removeProgress(requestId: string): void {
    this.progressMap.delete(requestId);
  }
}

export const progressEmitter = new ProgressEmitter();
