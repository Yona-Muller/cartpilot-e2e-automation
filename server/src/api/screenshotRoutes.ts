import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import { config } from '../config/index.js';
import { NotFoundError } from './middleware/errorHandler.js';

const router = Router();

router.get('/:filename', (req, res, next) => {
  const { filename } = req.params;

  // Prevent directory traversal
  const sanitized = path.basename(filename);
  const filePath = path.join(config.screenshotDir, sanitized);

  if (!fs.existsSync(filePath)) {
    next(new NotFoundError(`Screenshot "${sanitized}" not found`));
    return;
  }

  res.sendFile(filePath);
});

export { router as screenshotRoutes };
