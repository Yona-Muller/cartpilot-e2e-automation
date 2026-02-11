import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from './middleware/validateBody.js';
import { SearchService } from '../services/SearchService.js';
import { progressEmitter } from '../services/ProgressEmitter.js';

const router = Router();
const searchService = new SearchService(progressEmitter);

const searchSchema = z.object({
  query: z.string().min(1, 'Query is required'),
  maxPrice: z.number().positive('Max price must be positive').optional(),
});

router.post('/', validateBody(searchSchema), async (req, res, next) => {
  try {
    const { query, maxPrice } = req.body;
    const requestId = req.requestId;

    const products = await searchService.search({ requestId, query, maxPrice });

    res.json({
      requestId,
      products,
      totalFound: products.length,
      query,
      maxPrice,
    });
  } catch (err) {
    next(err);
  }
});

export { router as searchRoutes };
