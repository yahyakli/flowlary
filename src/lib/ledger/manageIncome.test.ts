import mongoose from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  incomeFind: vi.fn(), count: vi.fn(), ledgerFindOne: vi.fn(),
  ledgerFind: vi.fn(), exists: vi.fn(), post: vi.fn(),
}));
vi.mock('../db/mongoose', () => ({ default: vi.fn() }));
vi.mock('../db/models/Income', () => ({ Income: { findOne: mocks.incomeFind, countDocuments: mocks.count } }));
vi.mock('../db/models/LedgerEntry', () => ({
  LedgerEntry: { findOne: mocks.ledgerFindOne, find: mocks.ledgerFind, exists: mocks.exists },
}));
vi.mock('./postEntry', () => ({ postLedgerEntry: mocks.post }));
import { IncomeConflict, manageIncome } from './manageIncome';

const userId = '64fabcde1234567890abcdef';
const incomeId = '64fabcde1234567890abcdea';
const date = new Date('2026-12-30T12:00:00Z');
const income = {
  _id: incomeId, source: 'Salary', amount: 5000, date, notes: '',
  set: vi.fn(), save: vi.fn(), deleteOne: vi.fn(), toObject: vi.fn(() => ({ amount: 4500 })),
};
const entry = { _id: 'entry-1', date, category: 'Salary', amountIn: 5000, amountOut: 0 };
const session = { withTransaction: vi.fn(), endSession: vi.fn() };

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(mongoose, 'startSession').mockResolvedValue(session as never);
  session.withTransaction.mockImplementation(async (fn: () => Promise<unknown>) => fn());
  mocks.incomeFind.mockReturnValue({ session: async () => income });
  mocks.ledgerFindOne.mockReturnValue({ sort: () => ({ session: async () => entry }) });
  mocks.exists.mockReturnValue({ session: async () => null });
});

describe('manageIncome', () => {
  it('reverses the old posting and posts the edited amount', async () => {
    await manageIncome(userId, incomeId, { amount: 4500 });
    expect(mocks.post).toHaveBeenNthCalledWith(1, expect.anything(), expect.objectContaining({
      type: 'correction', amountOut: 5000, correctsEntryId: 'entry-1',
    }), { session });
    expect(mocks.post).toHaveBeenNthCalledWith(2, expect.anything(), expect.objectContaining({
      type: 'income', amountIn: 4500, sourceRefId: incomeId,
    }), { session });
    expect(income.save).toHaveBeenCalledWith({ session });
  });

  it('reverses a deleted income without a replacement', async () => {
    await manageIncome(userId, incomeId, null);
    expect(mocks.post).toHaveBeenCalledTimes(1);
    expect(income.deleteOne).toHaveBeenCalledWith({ session });
  });

  it('refuses an ambiguous legacy match', async () => {
    mocks.ledgerFindOne.mockReturnValue({ sort: () => ({ session: async () => null }) });
    mocks.count.mockReturnValue({ session: async () => 2 });
    mocks.ledgerFind.mockReturnValue({ session: async () => [entry] });
    await expect(manageIncome(userId, incomeId, null)).rejects.toBeInstanceOf(IncomeConflict);
    expect(mocks.post).not.toHaveBeenCalled();
  });
});
