import mongoose from "mongoose";
import { updateMonthlySnapshot } from "./updateSnapshot";

// Rebuild older snapshots from their original ledger entries on first read.
export async function refreshSnapshot<T extends { _id?: unknown; month: string; totalsVersion?: number }>(
  userId: string, snapshot: T
): Promise<T> {
  if (!snapshot._id || snapshot.totalsVersion === 3 || !/^\d{4}-\d{2}$/.test(snapshot.month)) return snapshot;
  const rebuilt = await updateMonthlySnapshot(new mongoose.Types.ObjectId(userId), new Date(snapshot.month + "-01T00:00:00.000Z"));
  return { ...snapshot, totalIncome: rebuilt.totalIncome, totalExpenses: rebuilt.totalExpenses,
    netBalance: rebuilt.netBalance, expenseByCategory: rebuilt.expenseByCategory,
    savingsRate: rebuilt.savingsRate, totalsVersion: 3 };
}
