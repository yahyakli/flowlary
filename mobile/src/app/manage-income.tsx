import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, QueryState, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, currentMonth, dateLabel, demoIncomes, money, palette, preview, type Income, type Snapshot } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';
export default function ManageIncome() {
  useMobileLocale();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['incomes'], queryFn: async () => (await api<{ incomes: Income[] }>('/api/income')).incomes,
    initialData: preview ? demoIncomes : undefined, enabled: !preview });
  const [item, setItem] = useState<Income | null>(null);
  const [amount, setAmount] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const action = useMutation({
    mutationFn: async (remove: boolean) => {
      if (!item) throw new Error('Select an income.');
      if (!preview) await api('/api/income/' + item._id, { method: remove ? 'DELETE' : 'PATCH',
        ...(remove ? {} : { body: JSON.stringify({ ...item, amount: Number(amount.replace(',', '.')) }) }) });
      return { item, remove, amount: Number(amount.replace(',', '.')) };
    },
    onSuccess: async result => {
      if (preview) {
        client.setQueryData<Income[]>(['incomes'], old => old?.flatMap(i => i._id !== result.item._id ? [i] :
          result.remove ? [] : [{ ...result.item, amount: result.amount }]));
        if (result.item.date.startsWith(currentMonth())) client.setQueryData<Snapshot>(['snapshot', currentMonth()], old => {
          if (!old) return old;
          const delta = (result.remove ? 0 : result.amount) - result.item.amount;
          return { ...old, totalIncome: old.totalIncome + delta, netBalance: old.netBalance + delta };
        });
      } else await client.invalidateQueries();
      setItem(null); setDeleting(false); setError('');
    },
  });
  function save() {
    if (!item || (!deleting && (!item.source.trim() || !Number.isFinite(Number(amount.replace(',', '.'))) || Number(amount.replace(',', '.')) <= 0))) {
      setError('Enter a valid source and amount.'); return;
    }
    setError(''); action.mutate(deleting);
  }
  return <Screen>
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {item ? <Card><Text style={s.heading}>{deleting ? 'Delete income?' : 'Edit income'}</Text>
      {deleting ? <Text style={s.muted}>Remove {item.source} · {money(item.amount)}?</Text> : <>
        <TextInput style={input} value={item.source} onChangeText={source => setItem({ ...item, source })} placeholder="Source" />
        <TextInput style={input} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="Amount" />
      </>}
      <Button label={deleting ? 'Confirm deletion' : 'Save changes'} disabled={action.isPending} onPress={save} />
      <Button label="Cancel" onPress={() => { setItem(null); setError(''); action.reset(); }} />
    </Card> : query.data?.map(i => <Card key={i._id}><Text style={s.strong}>{i.source} · {money(i.amount)}</Text>
      <Text style={s.muted}>{dateLabel(i.date)}</Text>
      <Button label="Edit" onPress={() => { setItem(i); setAmount(String(i.amount)); setDeleting(false); }} />
      <Button label="Delete" onPress={() => { setItem(i); setDeleting(true); }} />
    </Card>)}
    {(error || action.error) && <Text accessibilityRole="alert">{error || action.error?.message}</Text>}
  </Screen>;
}
const input = { borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.ink };
