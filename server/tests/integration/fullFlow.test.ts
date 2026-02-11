import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../../src/app.js';
import { Server } from 'http';
import fs from 'fs';
import path from 'path';
import { config } from '../../src/config/index.js';

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://localhost:${addr.port}`;
      }
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => {
    server.close(() => resolve());
  });
});

describe('Full E2E Flow', () => {
  it('searches for products, initiates purchase, and gets screenshot', async () => {
    // 1. Search for products
    const searchRes = await fetch(`${baseUrl}/api/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'backpack', maxPrice: 30 }),
    });

    expect(searchRes.ok).toBe(true);
    const searchData = await searchRes.json();
    expect(searchData.products.length).toBeGreaterThan(0);

    const product = searchData.products.find(
      (p: { id: string }) => p.id === 'sauce-labs-backpack'
    );
    expect(product).toBeDefined();
    expect(product.price).toBe(29.99);
    expect(product.title).toBe('Sauce Labs Backpack');

    // 2. Initiate purchase
    const purchaseRes = await fetch(`${baseUrl}/api/purchase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'sauce-labs-backpack' }),
    });

    expect(purchaseRes.status).toBe(202);
    const purchaseData = await purchaseRes.json();
    expect(purchaseData.requestId).toBeDefined();
    expect(purchaseData.statusUrl).toContain(purchaseData.requestId);

    // 3. Follow SSE progress until completion
    const sseUrl = `${baseUrl}${purchaseData.statusUrl}`;

    const finalProgress = await new Promise<Record<string, unknown>>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('SSE timed out after 90 seconds'));
      }, 90000);

      fetch(sseUrl).then((res) => {
        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        function read(): Promise<void> | undefined {
          return reader?.read().then(({ done, value }) => {
            if (done) return;

            buffer += decoder.decode(value, { stream: true });

            // Parse SSE events
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));

                  if (data.overallStatus === 'COMPLETED') {
                    clearTimeout(timeout);
                    resolve(data);
                    return;
                  }
                  if (data.overallStatus === 'FAILED') {
                    clearTimeout(timeout);
                    reject(new Error(`Purchase failed: ${JSON.stringify(data)}`));
                    return;
                  }
                } catch {
                  // Ignore parse errors for incomplete data
                }
              }
            }

            return read();
          });
        }

        read();
      });
    });

    // 4. Verify all steps completed
    expect(finalProgress.overallStatus).toBe('COMPLETED');
    expect(finalProgress.screenshotUrl).toBeDefined();

    // 5. Verify screenshot file exists
    const screenshotUrl = finalProgress.screenshotUrl as string;
    const screenshotRes = await fetch(`${baseUrl}${screenshotUrl}`);
    expect(screenshotRes.ok).toBe(true);
    expect(screenshotRes.headers.get('content-type')).toContain('image/png');

    // Also verify the file on disk
    const filename = path.basename(screenshotUrl);
    const filePath = path.join(config.screenshotDir, filename);
    expect(fs.existsSync(filePath)).toBe(true);
  }, 120000);
});
