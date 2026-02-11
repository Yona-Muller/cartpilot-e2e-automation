import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from './middleware/validateBody.js';
import { PurchaseService } from '../services/PurchaseService.js';
import { progressEmitter } from '../services/ProgressEmitter.js';
import { OrderStatus } from '../domain/types.js';
import { AutomationProgress } from '../domain/AutomationStep.js';
import { logger } from '../logging/logger.js';

const router = Router();
const purchaseService = new PurchaseService(progressEmitter);

const purchaseSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  shipping: z
    .object({
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      postalCode: z.string().optional(),
    })
    .optional(),
});

// POST /api/purchase — initiate purchase (async)
router.post('/', validateBody(purchaseSchema), (req, res) => {
  const requestId = req.requestId;
  const { productId, shipping } = req.body;

  // Start purchase in background (do NOT await)
  purchaseService
    .purchase({ requestId, productId, shipping })
    .catch((err) => {
      logger.error({ requestId, err }, 'Purchase background task failed');
    });

  res.status(202).json({
    requestId,
    orderId: requestId,
    statusUrl: `/api/purchase/${requestId}/status`,
    message: 'Purchase initiated. Connect to SSE for progress updates.',
  });
});

// GET /api/purchase/:requestId/status — SSE progress stream
router.get('/:requestId/status', (req, res) => {
  const { requestId } = req.params;

  // SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  // Send current state immediately (client may connect after some steps completed)
  const current = progressEmitter.getProgress(requestId);
  if (current) {
    res.write(`event: progress\ndata: ${JSON.stringify(current)}\n\n`);

    // If already completed or failed, send final event immediately
    if (current.overallStatus === OrderStatus.COMPLETED) {
      res.write(`event: complete\ndata: ${JSON.stringify(current)}\n\n`);
      res.end();
      return;
    }
    if (current.overallStatus === OrderStatus.FAILED) {
      res.write(`event: error\ndata: ${JSON.stringify(current)}\n\n`);
      res.end();
      return;
    }
  }

  const onProgress = (progress: AutomationProgress) => {
    if (progress.requestId !== requestId) return;

    if (progress.overallStatus === OrderStatus.COMPLETED) {
      res.write(`event: complete\ndata: ${JSON.stringify(progress)}\n\n`);
      cleanup();
    } else if (progress.overallStatus === OrderStatus.FAILED) {
      res.write(`event: error\ndata: ${JSON.stringify(progress)}\n\n`);
      cleanup();
    } else {
      res.write(`event: progress\ndata: ${JSON.stringify(progress)}\n\n`);
    }
  };

  progressEmitter.on('progress', onProgress);

  const cleanup = () => {
    progressEmitter.off('progress', onProgress);
    if (!res.writableEnded) {
      res.end();
    }
  };

  req.on('close', cleanup);
});

export { router as purchaseRoutes };
