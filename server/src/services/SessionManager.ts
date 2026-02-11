import { BrowserManager } from '../automation/BrowserManager.js';
import { logger } from '../logging/logger.js';

export class SessionManager {
  private sessions: Map<string, BrowserManager> = new Map();

  async createSession(requestId: string): Promise<BrowserManager> {
    const manager = new BrowserManager();
    this.sessions.set(requestId, manager);
    return manager;
  }

  getSession(requestId: string): BrowserManager | undefined {
    return this.sessions.get(requestId);
  }

  async destroySession(requestId: string): Promise<void> {
    const manager = this.sessions.get(requestId);
    if (manager) {
      await manager.close();
      this.sessions.delete(requestId);
    }
  }

  async destroyAll(): Promise<void> {
    logger.info(`Closing all ${this.sessions.size} browser sessions`);
    const closePromises = Array.from(this.sessions.entries()).map(
      async ([requestId, manager]) => {
        try {
          await manager.close();
        } catch (err) {
          logger.warn({ requestId, err }, 'Error closing session');
        }
      }
    );
    await Promise.all(closePromises);
    this.sessions.clear();
  }
}

export const sessionManager = new SessionManager();
