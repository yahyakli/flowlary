import mongoose, { type ClientSession } from 'mongoose';
import { LedgerEntry } from '../db/models/LedgerEntry';
import { postLedgerEntry } from './postEntry';

type LinkedType = 'goal_contribution' | 'debt_payment';

// Reverse only entries that have not already been reversed. A partial reversal
// retains the remainder in the original month for subsequent edits.
export async function reverseLinkedSpending(
  userId: mongoose.Types.ObjectId,
  sourceRefId: mongoose.Types.ObjectId,
  type: LinkedType,
  session: ClientSession,
  amount = Infinity
) {
  const entries = await LedgerEntry.find({ userId, sourceRefId, type })
    .sort({ createdAt: -1, _id: -1 }).session(session).lean();
  const reversals = await LedgerEntry.find({
    userId, type: 'correction', correctsEntryId: { $in: entries.map(entry => entry._id) },
  }).select('correctsEntryId').session(session).lean();
  const reversed = new Set(reversals.map(entry => String(entry.correctsEntryId)));
  let remaining = amount;
  for (const entry of entries) {
    if (remaining <= 0 || reversed.has(String(entry._id)) || entry.amountOut <= 0) continue;
    const removed = Math.min(remaining, entry.amountOut);
    await postLedgerEntry(userId, {
      date: entry.date, type: 'correction', sourceRefId, category: entry.category,
      amountIn: entry.amountOut, correctsEntryId: entry._id,
    }, { session });
    const rest = Math.round((entry.amountOut - removed) * 100) / 100;
    if (rest > 0) {
      await postLedgerEntry(userId, {
        date: entry.date, type, sourceRefId, category: entry.category,
        amountOut: rest, note: entry.note,
      }, { session });
    }
    remaining = Math.round((remaining - removed) * 100) / 100;
  }
}

export async function adjustLinkedSpending(
  userId: mongoose.Types.ObjectId,
  sourceRefId: mongoose.Types.ObjectId,
  type: LinkedType,
  delta: number,
  session: ClientSession
) {
  const rounded = Math.round(delta * 100) / 100;
  if (rounded < 0) {
    await reverseLinkedSpending(userId, sourceRefId, type, session, -rounded);
  } else if (rounded > 0) {
    await postLedgerEntry(userId, {
      date: new Date(), type, sourceRefId, amountOut: rounded,
    }, { session });
  }
}
