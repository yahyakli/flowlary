import { z } from 'zod';
import { ExpenseCategory } from '../db/types/Expense';

export const expenseSchema = z.object({
  date: z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) {
        return undefined;
      }

      if (val instanceof Date) {
        return val;
      }

      if (typeof val === 'string' || typeof val === 'number') {
        return new Date(val);
      }

      return val;
    },
    z.date().optional()
  ),
  category: z.nativeEnum(ExpenseCategory),
  description: z.string().min(1, 'Description is required'),
  amount: z.number().positive('Amount must be positive'),
  type: z.enum(['fixed', 'variable']).default('variable'),
  dueDay: z.number().int().min(1).max(31).optional(),
  notes: z.string().optional(),
  attachmentUrl: z
    .string()
    .min(1, 'Attachment URL cannot be empty')
    .refine(
      (val) => {
        // Accept internal relative paths (e.g. /api/files/<id>) or absolute URLs.
        if (val.startsWith('/')) return true;
        try {
          new URL(val);
          return true;
        } catch {
          return false;
        }
      },
      { message: 'Attachment URL must be a valid URL or /api/ path' }
    )
    .optional(),
});

export type ExpenseSchema = z.infer<typeof expenseSchema>;
