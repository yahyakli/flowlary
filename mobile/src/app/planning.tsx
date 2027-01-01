import { useState } from 'react';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { View } from 'react-native';
import { Button, Card, QueryState, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, categories, currentMonth, money, palette, parseNumberInput, preview, previewPayment, type Snapshot } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';

type Debt = { _id: string; title: string; currentBalance: number; lender: string; totalAmount: number;
  remainingAmount: number; monthlyPayment: number; interestRate: number; dueDay: number };
type Budget = { _id: string; category: string; monthlyLimit: number; spent: number; remaining: number };
export default function Planning() {
  useMobileLocale();
  const client = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<typeof categories[number]>('Food');
  const [message, setMessage] = useState('');
  const debts = useQuery({ queryKey: ['debts'], queryFn: async () => (await api<{ debts: Debt[] }>('/api/debts')).debts,
    initialData: preview ? [{ _id: 'demo-debt', title: 'Personal loan', currentBalance: 1500,
      lender: 'Example lender', totalAmount: 2000, remainingAmount: 1500, monthlyPayment: 250, interestRate: 4, dueDay: 15 }] : undefined, enabled: !preview });
  const budgets = useQuery({ queryKey: ['budgets', currentMonth()], queryFn: async () =>
    (await api<{ budgets: Budget[] }>('/api/budgets/status?month=' + currentMonth())).budgets,
    initialData: preview ? [{ _id: 'demo-budget', category: 'Food', monthlyLimit: 500, spent: 380, remaining: 120 }] : undefined, enabled: !preview });
  const action = useMutation({
    mutationFn: async (v: { target: string; value: number }) => {
      if (preview) return;
      if (v.target.startsWith('budget:')) await api('/api/budgets/' + v.target.slice(7), { method: 'PATCH', body: JSON.stringify({ monthlyLimit: v.value }) });
      else if (v.target === 'budget') await api('/api/budgets', { method: 'POST', body: JSON.stringify({ category, monthlyLimit: v.value }) });
      else await api('/api/debts/' + v.target + '/pay', { method: 'POST', body: JSON.stringify({ amount: v.value }) });
    },
    onSuccess: async (_, v) => {
      if (preview) {
        if (v.target.startsWith('budget:')) client.setQueryData<Budget[]>(['budgets', currentMonth()], old =>
          old?.map(b => b._id === v.target.slice(7) ? { ...b, monthlyLimit: v.value, remaining: v.value - b.spent } : b));
        else if (v.target === 'budget') client.setQueryData<Budget[]>(['budgets', currentMonth()], old =>
          [...(old ?? []), { _id: 'demo-' + Date.now(), category, monthlyLimit: v.value, spent: 0, remaining: v.value }]);
        else {
          client.setQueryData<Debt[]>(['debts'], old => old?.map(d => d._id === v.target ? { ...d, currentBalance: d.currentBalance - v.value } : d));
          client.setQueryData<Snapshot>(['snapshot', currentMonth()], old => old && previewPayment(old, v.value));
        }
      } else await client.invalidateQueries();
      setSelected(null); setAmount(''); setMessage('Saved.');
    },
  });
  function save() {
    const value = parseNumberInput(amount);
    const debt = debts.data?.find(d => d._id === selected);
    if (!selected || !Number.isFinite(value) || value <= 0 || (debt && value > debt.currentBalance)) {
      setMessage('Enter a valid amount within the remaining balance.'); return;
    }
    setMessage(''); action.mutate({ target: selected, value });
  }
  return <Screen>
    <Text style={s.heading}>Monthly budgets</Text>
    <QueryState loading={budgets.isLoading} error={budgets.error} retry={() => void budgets.refetch()} />
    {budgets.data?.map(b => { const used = b.monthlyLimit > 0 ? Math.min(1, b.spent / b.monthlyLimit) : 0; return <Card key={b._id}><Text style={s.strong}>{b.category}</Text>
      <Text style={s.muted}>{money(b.spent)} spent of {money(b.monthlyLimit)} · {money(b.remaining)} remaining</Text>
      <View style={{ height: 9, borderRadius: 9, overflow: 'hidden', backgroundColor: palette.line }}><View style={{ height: 9, backgroundColor: b.remaining < 0 ? '#C75A4A' : palette.green, width: (used * 100) + '%' as `${number}%` }} /></View>
      <Text style={s.muted}>{Math.round(b.monthlyLimit > 0 ? b.spent / b.monthlyLimit * 100 : 0)}% of limit used</Text>
      <Button label="Edit limit" onPress={() => { setSelected('budget:' + b._id); setAmount(String(b.monthlyLimit)); setMessage(''); }} />
    </Card>; })}
    <Button label="Add budget" onPress={() => { setSelected('budget'); setAmount(''); setMessage(''); }} />
    <Text style={s.heading}>Debts</Text>
    <Button label="+ New debt" onPress={() => router.push('/debt-setup')} />
    <QueryState loading={debts.isLoading} error={debts.error} retry={() => void debts.refetch()} />
    {debts.data?.map(d => { const paid = d.totalAmount > 0 ? Math.min(1, Math.max(0, 1 - d.currentBalance / d.totalAmount)) : 0; return <Card key={d._id}><Text style={s.strong}>{d.title}</Text>
      <Text style={s.muted}>{d.lender} · {money(d.currentBalance)} remaining of {money(d.totalAmount)}</Text>
      <View style={{ height: 9, borderRadius: 9, overflow: 'hidden', backgroundColor: palette.line }}><View style={{ height: 9, backgroundColor: palette.green, width: (paid * 100) + '%' as `${number}%` }} /></View>
      <Text style={s.muted}>{Math.round(paid * 100)}% repaid · Monthly payment {money(d.monthlyPayment)} · Due day {d.dueDay}</Text>
      <Button label="Edit debt" onPress={() => router.push({ pathname: '/debt-setup', params: { id: d._id } })} />
      {d.currentBalance > 0 && <Button label="Record payment" onPress={() => { setSelected(d._id); setAmount(''); setMessage(''); }} />}
    </Card>; })}
    {selected && <Card><Text style={s.heading}>{selected === 'budget' ? 'New budget' : selected.startsWith('budget:') ? 'Edit budget' : 'Debt payment'}</Text>
      {selected === 'budget' && categories.map(c => <Button key={c} label={(c === category ? '✓ ' : '') + c} onPress={() => setCategory(c)} />)}
      <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="Amount"
        style={{ borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.ink }} />
      <Button label="Save" disabled={action.isPending} onPress={save} />
      <Button label="Cancel" onPress={() => setSelected(null)} />
    </Card>}
    {(message || action.error) && <Text accessibilityRole="alert">{message || action.error?.message}</Text>}
  </Screen>;
}
