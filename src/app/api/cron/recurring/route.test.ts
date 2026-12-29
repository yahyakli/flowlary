import { describe, it, expect } from 'vitest';

const { GET: cronHandler } = await import('./route');

describe('Cron recurring route', () => {
  it('keeps scheduled recurring processing disabled', async () => {
    const response = await cronHandler();
    expect(response.status).toBe(410);
    expect(await response.json()).toMatchObject({ error: expect.stringContaining('disabled') });
  });
});
