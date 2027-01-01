import { router } from 'expo-router';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { View } from 'react-native';
import { Button, Card, Header, QueryState, Screen, Text, s } from '@/components/finance-ui';
import { api, currentMonth, dateLabel, demoIncomes, money, preview, type Expense, type Income, type Snapshot } from '@/lib/flowlary';
import { useExpenses } from '@/lib/queries';
import { useMobileLocale } from '@/lib/locale';

export default function Activity() {
  useMobileLocale();
  const query = useExpenses();
  const incomes = useQuery({ queryKey: ['incomes'], queryFn: async () => (await api<{ incomes: Income[] }>('/api/income')).incomes,
    initialData: preview ? demoIncomes : undefined, enabled: !preview });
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
    <Header title="Activity" subtitle="Review income and spending records, with dates and categories." />
    <Button label="+  Add expense" onPress={() => router.push('/add-expense')} />
    <Button label="+  Record income" onPress={() => router.push('/add-income')} />
    <Button label="Manage income" onPress={() => router.push('/manage-income')} />
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    <Card><Text style={s.heading}>Income</Text><Text style={s.muted}>Recorded money added to your monthly balance.</Text>
      {incomes.data?.length === 0 && <Text style={s.muted}>No income recorded yet.</Text>}
      {incomes.data?.map(item => <View key={item._id} style={{ gap: 4 }}>
        <View style={s.row}><Text style={[s.strong, { flex: 1 }]}>{item.source}</Text><Text style={[s.strong, { color: '#245B43' }]}>+{money(item.amount)}</Text></View>
        <Text style={s.muted}>{dateLabel(item.date)}{item.notes ? ' · ' + item.notes : ''}</Text>
      </View>)}
    </Card>
    <Card><Text style={s.heading}>Expenses</Text><Text style={s.muted}>Each expense reduces your available balance.</Text>
    {query.data?.length === 0 && <Text style={s.muted}>No expenses yet.</Text>}
    {query.data?.map(item => <Card key={item._id}>
      <View style={s.row}><Text style={[s.strong, { flex: 1 }]}>{item.description}</Text><Text style={s.strong}>{money(item.amount)}</Text></View>
      <Text style={s.muted}>{item.category} · {dateLabel(item.date)}</Text>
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
    </Card>
  </Screen>;
}
