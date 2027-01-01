import { balanceForPeriod, getOpeningBalance } from '../ledger/carryBalance';
import type { SnapshotBrief } from './prompts';

/** Enrich monthly flows with the cash carried into and out of each period. */
export async function withBalanceContext(userId: string, rows: SnapshotBrief[]): Promise<SnapshotBrief[]> {
  if (!rows.length) return [];
  const sorted = [...rows].sort((a, b) => a.month.localeCompare(b.month));
  let opening = await getOpeningBalance(userId, sorted[0].month);
  return sorted.map(row => {
    const closing = balanceForPeriod(opening, row.netBalance);
    const result = { ...row, openingBalance: opening, availableBalance: closing };
    opening = closing;
    return result;
  });
}
