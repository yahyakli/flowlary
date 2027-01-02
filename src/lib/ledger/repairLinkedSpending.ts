import mongoose from 'mongoose';
import { LedgerEntry } from '../db/models/LedgerEntry';
import { Goal } from '../db/models/Goal';
import { Debt } from '../db/models/Debt';
import { reverseLinkedSpending } from './linkedActions';

// Older versions edited or deleted the linked document without reversing its
// ledger entries. Reconcile only amounts exceeding the surviving record, or
// entries whose linked record no longer exists.
export async function repairLinkedSpending(userId: string) {
  const id = new mongoose.Types.ObjectId(userId);
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const entries = await LedgerEntry.find({
        userId: id, type: { $in: ['goal_contribution', 'debt_payment'] },
        sourceRefId: { $exists: true },
      }).session(session).lean();
      if (!entries.length) return;
      const corrections = await LedgerEntry.find({
        userId: id, type: 'correction', correctsEntryId: { $in: entries.map(e => e._id) },
      }).select('correctsEntryId').session(session).lean();
      const reversed = new Set(corrections.map(e => String(e.correctsEntryId)));
      const groups = new Map<string, { ref: mongoose.Types.ObjectId; type: 'goal_contribution' | 'debt_payment'; amount: number }>();
      for (const entry of entries) {
        if (!entry.sourceRefId || reversed.has(String(entry._id))) continue;
        const key = entry.type + ':' + String(entry.sourceRefId);
        const group = groups.get(key) ?? { ref: entry.sourceRefId, type: entry.type as 'goal_contribution' | 'debt_payment', amount: 0 };
        group.amount = Math.round((group.amount + entry.amountOut) * 100) / 100;
        groups.set(key, group);
      }
      for (const group of groups.values()) {
        const record = group.type === 'goal_contribution'
          ? await Goal.findOne({ _id: group.ref, userId }).session(session).lean()
          : await Debt.findOne({ _id: group.ref, userId }).session(session).lean();
        const limit = !record ? 0 : group.type === 'goal_contribution'
          ? (record as { currentSaved: number }).currentSaved
          : Math.max(0, (record as { totalAmount: number }).totalAmount - (record as { remainingAmount: number }).remainingAmount);
        const excess = Math.round((group.amount - limit) * 100) / 100;
        if (excess > 0) {
          await reverseLinkedSpending(id, group.ref, group.type, session, excess);
          // Older debt edits changed remainingAmount without updating currentBalance.
          if (record && group.type === 'debt_payment') {
            const debt = record as { remainingAmount: number };
            await Debt.updateOne({ _id: group.ref, userId }, {
              $set: { currentBalance: debt.remainingAmount, isCompleted: debt.remainingAmount <= 0 },
            }, { session });
          }
        }
      }
    });
  } finally {
    await session.endSession();
  }
}
