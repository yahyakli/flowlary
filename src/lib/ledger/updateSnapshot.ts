import mongoose from 'mongoose';
import connectDB from '../db/mongoose';
import { LedgerEntry } from '../db/models/LedgerEntry';
import { MonthlySnapshot, type IMonthlySnapshot, type IBudgetAlert } from '../db/models/MonthlySnapshot';
import { Budget } from '../db/models/Budget';

/**
 * Extract YYYY-MM string from a Date
 */
function getMonthString(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Recompute a monthly snapshot from ledger entries for that month.
 * Upserts the snapshot to the database.
 */
export async function updateMonthlySnapshot(
  userId: mongoose.Types.ObjectId,
  date: Date,
  session?: mongoose.ClientSession
): Promise<IMonthlySnapshot> {
  await connectDB();

  const month = getMonthString(date);

  // Build date range for the month
  const startOfMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const startOfNextMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));

  // Query ledger entries for this user in this month
  const query = LedgerEntry.find({
    userId: userId.toString(),
    date: { $gte: startOfMonth, $lt: startOfNextMonth },
  });

  if (session) {
    query.session(session);
  }

  const entries = await query.lean().exec();

  // Compute aggregates
  let totalIncome = 0;
  let totalExpenses = 0;
  const expenseByCategory: Record<string, number> = {};

  const originals = new Map(entries.map(entry => [String(entry._id), entry]));
  for (const entry of entries) {
    if (entry.type === 'correction') {
      // Reversals undo the original flow. Keep gross income and expenses net of reversals.
      totalIncome -= entry.amountOut ?? 0;
      totalExpenses -= entry.amountIn ?? 0;
      const original = originals.get(String(entry.correctsEntryId));
      if (original?.category && entry.amountIn > 0) {
        expenseByCategory[original.category] = (expenseByCategory[original.category] ?? 0) - entry.amountIn;
      }
      continue;
    }
    totalIncome += entry.amountIn ?? 0;
    totalExpenses += entry.amountOut ?? 0;
    if (entry.category && entry.amountOut > 0) {
      expenseByCategory[entry.category] = (expenseByCategory[entry.category] ?? 0) + entry.amountOut;
    }
  }
  for (const category of Object.keys(expenseByCategory)) {
    expenseByCategory[category] = Math.round(expenseByCategory[category] * 100) / 100;
    if (expenseByCategory[category] === 0) delete expenseByCategory[category];
  }
  totalIncome = Math.round(totalIncome * 100) / 100;
  totalExpenses = Math.round(totalExpenses * 100) / 100;

  const netBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? netBalance / totalIncome : 0;

  // Fetch budgets for this user to flag over-budget categories
  const budgetQuery = Budget.find({ userId: userId.toString() }).lean();
  if (session) {
    budgetQuery.session(session);
  }
  const budgets = await budgetQuery.exec();

  // Flag categories that exceed their budget for the month
  const budgetAlerts: IBudgetAlert[] = [];
  for (const budget of budgets) {
    const spent = expenseByCategory[budget.category] ?? 0;
    if (spent > budget.monthlyLimit) {
      budgetAlerts.push({
        category: budget.category,
        spent,
        limit: budget.monthlyLimit,
      });
    }
  }

  // Upsert the snapshot
  const snapshotQuery = MonthlySnapshot.findOneAndUpdate(
    { userId: userId.toString(), month },
    {
      userId,
      month,
      totalsVersion: 2,
      totalIncome,
      totalExpenses,
      netBalance,
      expenseByCategory,
      savingsRate,
      budgetAlerts,
      updatedAt: new Date(),
    },
    { upsert: true, new: true, session }
  );

  const snapshot = await snapshotQuery.exec();

  if (!snapshot) {
    throw new Error('Failed to upsert monthly snapshot.');
  }

  return snapshot;
}
