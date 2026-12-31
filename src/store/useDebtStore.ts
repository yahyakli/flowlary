import { create } from 'zustand';
import { IDebt } from '@/lib/db/types';
import { DebtSchema } from '@/lib/validations/debt.schema';
import { toast } from "@/lib/i18n/notifications";

interface DebtState {
  debts: IDebt[];
  isLoading: boolean;
  error: string | null;
  fetchDebts: () => Promise<void>;
  addDebt: (debt: DebtSchema) => Promise<boolean>;
  updateDebt: (id: string, debt: Partial<DebtSchema>) => Promise<boolean>;
  deleteDebt: (id: string) => Promise<void>;
}

export const useDebtStore = create<DebtState>((set) => ({
  debts: [],
  isLoading: true,
  error: null,

  fetchDebts: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('/api/debts');
      if (!response.ok) throw new Error('Failed to fetch debts');

      const data = await response.json();
      const debts = Array.isArray(data) ? data : data?.debts;
      if (!Array.isArray(debts)) throw new Error('Unexpected debts response');
      set({ debts, isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch debts', isLoading: false });
      toast.error('Could not load debts');
    }
  },

  addDebt: async (debtData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('/api/debts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(debtData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add debt');
      }

      const result = await response.json();
      const newDebt = result?.debt ?? result;
      if (!newDebt || typeof newDebt !== 'object') throw new Error('Unexpected debt response');
      set((state) => ({
        debts: [newDebt, ...state.debts],
        isLoading: false,
      }));
      toast.success('Debt added successfully');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add debt';
      set({ error: message, isLoading: false });
      toast.error(message);
      return false;
    }
  },

  updateDebt: async (id, debtData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/debts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(debtData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update debt');
      }

      const result = await response.json();
      const updatedDebt = result.debt ?? result;
      if (!updatedDebt?._id) throw new Error("Unexpected debt response");
      set((state) => ({
        debts: state.debts.map((d) =>
          d._id.toString() === id ? updatedDebt : d
        ),
        isLoading: false,
      }));
      toast.success('Debt updated successfully');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update debt';
      set({ error: message, isLoading: false });
      toast.error(message);
      return false;
    }
  },

  deleteDebt: async (id) => {
    try {
      const response = await fetch(`/api/debts/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete debt');

      set((state) => ({
        debts: state.debts.filter((d) => d._id.toString() !== id),
      }));
      toast.success('Debt deleted');
    } catch {
      toast.error('Could not delete debt');
    }
  },
}));
