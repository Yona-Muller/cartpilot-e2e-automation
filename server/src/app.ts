import express from 'express';
import cors from 'cors';
import { requestIdMiddleware } from './api/middleware/requestId.js';
import { errorHandler } from './api/middleware/errorHandler.js';
import { apiRoutes } from './api/routes.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(requestIdMiddleware);

  app.use('/api', apiRoutes);

  app.use(errorHandler);

  return app;
}
