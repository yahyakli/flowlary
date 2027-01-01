import { useQuery } from '@tanstack/react-query';
import { api, currentMonth, demoExpenses, demoGoals, demoSnapshot, preview, type Expense, type Goal, type Snapshot } from './flowlary';

export function useSnapshot(month = currentMonth()) {
  return useQuery({
    queryKey: ['snapshot', month],
    queryFn: () => api<Snapshot>('/api/dashboard?month=' + month),
    initialData: preview ? { ...demoSnapshot, month } : undefined,
    enabled: !preview,
  });
}
export function useExpenses() {
  return useQuery({
    queryKey: ['expenses'],
    queryFn: async () => (await api<{ expenses: Expense[] }>('/api/expenses')).expenses,
    initialData: preview ? demoExpenses : undefined,
    enabled: !preview,
  });
}
export function useGoals() {
  return useQuery({
    queryKey: ['goals'],
    queryFn: () => api<Goal[]>('/api/goals'),
    initialData: preview ? demoGoals : undefined,
    enabled: !preview,
  });
}
