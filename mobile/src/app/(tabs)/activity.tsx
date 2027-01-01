import { router } from 'expo-router';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Text, View } from 'react-native';
import { Button, Card, Header, QueryState, Screen, s } from '@/components/finance-ui';
import { api, currentMonth, money, preview, type Expense, type Snapshot } from '@/lib/flowlary';
import { useExpenses } from '@/lib/queries';

export default function Activity() {
  const query = useExpenses();
  const client = useQueryClient();
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const remove = useMutation({
    mutationFn: async (expense: Expense) => {
      if (!preview) await api('/api/expenses/' + expense._id, { method: 'DELETE' });
      return expense;
    },
    onSuccess: async expense => {
      if (preview) {
        client.setQueryData<Expense[]>(['expenses'], old => old?.filter(e => e._id !== expense._id));
        if (expense.date.startsWith(currentMonth())) client.setQueryData<Snapshot>(['snapshot', currentMonth()], old => {
          if (!old) return old;
          const breakdown = { ...old.expenseByCategory };
          breakdown[expense.category] = (breakdown[expense.category] ?? 0) - expense.amount;
          const net = old.netBalance + expense.amount;
          return { ...old, totalExpenses: old.totalExpenses - expense.amount, netBalance: net,
            expenseByCategory: breakdown, savingsRate: old.totalIncome ? net / old.totalIncome : 0,
            ...(old.availableBalance !== undefined ? { availableBalance: old.availableBalance + expense.amount } : {}) };
        });
      } else await client.invalidateQueries();
      setDeleting(null);
    },
  });
  return <Screen>
    <Header title="Activity" subtitle="Your recorded expenses." />
    <Button label="+  Add expense" onPress={() => router.push('/add-expense')} />
    <Button label="+  Record income" onPress={() => router.push('/add-income')} />
    <Button label="Manage income" onPress={() => router.push('/manage-income')} />
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {query.data?.length === 0 && <Card><Text style={s.muted}>No expenses yet.</Text></Card>}
    {query.data?.map(item => <Card key={item._id}>
      <View style={s.row}><Text style={[s.strong, { flex: 1 }]}>{item.description}</Text><Text style={s.strong}>{money(item.amount)}</Text></View>
      <Text style={s.muted}>{item.category} · {new Date(item.date).toLocaleDateString('en-US', { timeZone: 'UTC' })}</Text>
      {deleting?._id === item._id ? <>
        <Text style={s.text}>Delete this expense?</Text>
        <Button label="Confirm deletion" disabled={remove.isPending} onPress={() => remove.mutate(item)} />
        <Button label="Cancel" onPress={() => { setDeleting(null); remove.reset(); }} />
        {remove.error && <Text accessibilityRole="alert">{remove.error.message}</Text>}
      </> : <>
        <Button label="Edit expense" onPress={() => router.push({ pathname: '/add-expense', params: { id: item._id } })} />
        <Button label="Delete expense" onPress={() => { setDeleting(item); remove.reset(); }} />
      </>}
    </Card>)}
  </Screen>;
}
