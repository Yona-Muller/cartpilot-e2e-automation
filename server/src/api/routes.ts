import { Router } from 'express';
import { healthRoutes } from './healthRoutes.js';
import { searchRoutes } from './searchRoutes.js';
import { purchaseRoutes } from './purchaseRoutes.js';
import { screenshotRoutes } from './screenshotRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/search', searchRoutes);
router.use('/purchase', purchaseRoutes);
router.use('/screenshots', screenshotRoutes);

export { router as apiRoutes };
