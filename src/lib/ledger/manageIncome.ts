import mongoose from 'mongoose';
import connectDB from '../db/mongoose';
import { Income } from '../db/models/Income';
import { LedgerEntry } from '../db/models/LedgerEntry';
import { postLedgerEntry } from './postEntry';
import type { IncomeSchema } from '../validations/income.schema';

export class IncomeConflict extends Error {}

/** Reverse the active posting and optionally replace it in the same transaction. */
export async function manageIncome(userId: string, id: string, changes: Partial<IncomeSchema> | null) {
  await connectDB();
  const session = await mongoose.startSession();
  const owner = new mongoose.Types.ObjectId(userId);
  try {
    return await session.withTransaction(async () => {
      const income = await Income.findOne({ _id: id, userId }).session(session);
      if (!income) return null;

      let entry = await LedgerEntry.findOne({
        userId: owner, sourceRefId: income._id, type: 'income',
      }).sort({ createdAt: -1, _id: -1 }).session(session);

      // Older income postings did not store a source reference. Only match an
      // unambiguous original with the same recorded date, amount and source.
      if (!entry) {
        const matchingIncomes = await Income.countDocuments({
          userId, date: income.date, amount: income.amount, source: income.source,
        }).session(session);
        const candidates = await LedgerEntry.find({
          userId: owner, type: 'income', sourceRefId: null,
          date: income.date, amountIn: income.amount, category: income.source,
        }).session(session);
        if (matchingIncomes !== 1 || candidates.length !== 1) {
          throw new IncomeConflict('This older income cannot be matched to a unique ledger entry.');
        }
        entry = candidates[0];
      }

      const reversed = await LedgerEntry.exists({
        userId: owner, type: 'correction', correctsEntryId: entry._id,
      }).session(session);
      if (reversed) throw new IncomeConflict('This income posting has already been corrected.');

      await postLedgerEntry(owner, {
        type: 'correction', date: entry.date, category: entry.category,
        sourceRefId: income._id, correctsEntryId: entry._id,
        amountIn: entry.amountOut, amountOut: entry.amountIn, note: entry.note,
      }, { session });

      if (changes === null) {
        await income.deleteOne({ session });
        return { deleted: true as const };
      }

      const next = {
        source: changes.source ?? income.source,
        amount: changes.amount ?? income.amount,
        date: changes.date ?? income.date,
        notes: changes.notes ?? income.notes,
      };
      await postLedgerEntry(owner, {
        type: 'income', date: next.date, category: next.source,
        amountIn: next.amount, sourceRefId: income._id,
        correctsEntryId: entry._id, note: next.notes,
      }, { session });
      income.set(next);
      await income.save({ session });
      return { income: income.toObject() };
    });
  } finally {
    await session.endSession();
  }
}
