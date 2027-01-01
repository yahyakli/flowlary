import { describe, expect, it, vi } from 'vitest';
vi.mock('../ledger/carryBalance', () => ({
  getOpeningBalance: vi.fn(async () => 200),
  balanceForPeriod: (opening: number, net: number) => Math.round((opening + net) * 100) / 100,
}));
import { withBalanceContext } from './balanceContext';
import { buildInsightsPrompt } from './prompts';

describe('AI balance context', () => {
  it('carries December income into January spending', async () => {
    const rows = await withBalanceContext('user', [
      { month: '2027-01', totalIncome: 0, totalExpenses: 4300, netBalance: -4300 },
      { month: '2026-12', totalIncome: 5000, totalExpenses: 0, netBalance: 5000 },
    ]);
    expect(rows[0]).toMatchObject({ openingBalance: 200, availableBalance: 5200 });
    expect(rows[1]).toMatchObject({ openingBalance: 5200, availableBalance: 900 });
    expect(buildInsightsPrompt(rows)).toContain('Zero income in a month can be normal');
  });
});
