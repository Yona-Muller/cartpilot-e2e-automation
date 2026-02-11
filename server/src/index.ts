import { createApp } from './app.js';
import { config } from './config/index.js';
import { logger } from './logging/logger.js';

const app = createApp();

app.listen(config.port, () => {
  logger.info(`CartPilot server running on port ${config.port}`);
});
