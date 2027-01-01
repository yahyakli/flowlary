import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Header, QueryState, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, categories, currentMonth, money, palette, parseNumberInput, preview } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';
type Rule = { _id: string; type: 'income' | 'expense'; category?: string; amount: number;
  description: string; frequency: 'monthly' | 'weekly'; nextRunDate: string; active: boolean };
const example: Rule[] = [];
export default function Recurring() {
  useMobileLocale();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['rules'], queryFn: async () => (await api<{ rules: Rule[] }>('/api/recurring-rules')).rules,
    initialData: preview ? example : undefined, enabled: !preview });
  const [creating, setCreating] = useState(false), [type, setType] = useState<Rule['type']>('expense');
  const [frequency, setFrequency] = useState<Rule['frequency']>('monthly'), [category, setCategory] = useState<string>('Food');
  const [description, setDescription] = useState(''), [amount, setAmount] = useState('');
  const [date, setDate] = useState(currentMonth() + '-01'), [error, setError] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const action = useMutation({
    mutationFn: async (v: { method: 'POST' | 'PATCH' | 'DELETE'; id?: string; body?: Partial<Rule> }) => {
      if (preview) return v.body;
      return api('/api/recurring-rules' + (v.id ? '/' + v.id : ''), { method: v.method,
        ...(v.body ? { body: JSON.stringify(v.body) } : {}) });
    },
    onSuccess: async (_, v) => {
      if (preview) client.setQueryData<Rule[]>(['rules'], old => v.method === 'POST'
        ? [...(old ?? []), { ...v.body, _id: 'demo-' + Date.now() } as Rule]
        : v.method === 'DELETE' ? old?.filter(r => r._id !== v.id)
          : old?.map(r => r._id === v.id ? { ...r, ...v.body } : r));
      else await client.invalidateQueries({ queryKey: ['rules'] });
      setCreating(false); setDeleting(null); setDescription(''); setAmount(''); setError('');
    },
  });
  function save() {
    const value = parseNumberInput(amount);
    if (!description.trim() || !Number.isFinite(value) || value <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))) {
      setError('Enter a description, positive amount and valid date.'); return;
    }
    setError(''); action.mutate({ method: 'POST', body: { type, frequency, description: description.trim(),
      amount: value, nextRunDate: date, active: true, ...(type === 'expense' ? { category } : {}) } });
  }
  const input = { borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.ink };
  return <Screen><Header title="Recurring rules" subtitle="Schedule repeating income and expenses." />
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {query.data?.map(rule => <Card key={rule._id}><Text style={s.heading}>{rule.description}</Text>
      <Text style={s.muted}>{rule.type} · {money(rule.amount)} · {rule.frequency}</Text>
      <Text style={s.muted}>Next: {rule.nextRunDate.slice(0, 10)} · {rule.active ? 'Active' : 'Paused'}</Text>
      <Button label={rule.active ? 'Pause' : 'Resume'} disabled={action.isPending} onPress={() => action.mutate({ method: 'PATCH', id: rule._id, body: { active: !rule.active } })} />
      <Button label={deleting === rule._id ? 'Confirm delete' : 'Delete'} disabled={action.isPending}
        onPress={() => deleting === rule._id ? action.mutate({ method: 'DELETE', id: rule._id }) : setDeleting(rule._id)} />
      {deleting === rule._id && <Button label="Cancel" onPress={() => setDeleting(null)} />}
    </Card>)}
    {creating ? <Card><Text style={s.heading}>New rule</Text>
      {(['income', 'expense'] as const).map(t => <Button key={t} label={(type === t ? '✓ ' : '') + t} onPress={() => setType(t)} />)}
      <TextInput style={input} value={description} onChangeText={setDescription} placeholder="Description" />
      <TextInput style={input} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="Amount" />
      {type === 'expense' && categories.map(c => <Button key={c} label={(category === c ? '✓ ' : '') + c} onPress={() => setCategory(c)} />)}
      {(['monthly', 'weekly'] as const).map(f => <Button key={f} label={(frequency === f ? '✓ ' : '') + f} onPress={() => setFrequency(f)} />)}
      <TextInput style={input} value={date} onChangeText={setDate} placeholder="Next date YYYY-MM-DD" />
      <Button label="Save rule" disabled={action.isPending} onPress={save} />
      <Button label="Cancel" onPress={() => setCreating(false)} />
    </Card> : <Button label="+ New recurring rule" onPress={() => setCreating(true)} />}
    {(error || action.error) && <Text accessibilityRole="alert">{error || action.error?.message}</Text>}
  </Screen>;
}
