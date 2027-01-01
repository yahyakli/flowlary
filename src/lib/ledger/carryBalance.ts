import { MonthlySnapshot } from '../db/models/MonthlySnapshot';
import { refreshSnapshot } from './refreshSnapshot';

/** Period flows remain monthly. Opening balance includes all earlier periods. */
export async function getOpeningBalance(userId: string, month: string): Promise<number> {
  const rows = await MonthlySnapshot.find({ userId, month: { $lt: month } }).lean();
  let cents = 0;
  for (const raw of rows) {
    const snapshot = await refreshSnapshot(userId, raw);
    cents += Math.round((snapshot.netBalance ?? 0) * 100);
  }
  return cents / 100;
}

export function balanceForPeriod(openingBalance: number, netBalance: number) {
  return Math.round(openingBalance * 100 + netBalance * 100) / 100;
}
