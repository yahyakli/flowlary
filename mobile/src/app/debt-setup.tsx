import { useEffect, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, palette, parseNumberInput, preview } from '@/lib/flowlary';

type Debt = { _id: string; title: string; lender: string; totalAmount: number; remainingAmount: number;
  monthlyPayment: number; interestRate: number; dueDay: number };
const fields = [
  ['title', 'Debt name'], ['lender', 'Lender'], ['totalAmount', 'Original amount'],
  ['remainingAmount', 'Remaining amount'], ['monthlyPayment', 'Monthly payment'],
  ['interestRate', 'Interest rate (%)'], ['dueDay', 'Due day'],
] as const;
export default function DebtSetup() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const client = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({ interestRate: '0', dueDay: '1' });
  const [error, setError] = useState('');
  const [ready, setReady] = useState(!id);
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const load = async () => {
      try {
        const debt = preview ? client.getQueryData<Debt[]>(['debts'])?.find(d => d._id === id)
          : (await api<{ debt: Debt }>('/api/debts/' + id)).debt;
        if (!debt) throw new Error();
        if (!cancelled) { setValues(Object.fromEntries(fields.map(([key]) => [key, String(debt[key])]))); setReady(true); }
      } catch { if (!cancelled) setError('Unable to load debt.'); }
    };
    void load(); return () => { cancelled = true; };
  }, [id, client]);
  const mutation = useMutation({
    mutationFn: async (body: Omit<Debt, '_id'>) => {
      if (preview) return { ...body, _id: id ?? 'demo-' + Date.now(), currentBalance: body.remainingAmount };
      const { remainingAmount, ...details } = body;
      return (await api<{ debt: Debt }>(id ? '/api/debts/' + id : '/api/debts', {
        method: id ? 'PATCH' : 'POST', body: JSON.stringify(id ? details : { ...details, remainingAmount }),
      })).debt;
    },
    onSuccess: async debt => {
      if (preview) client.setQueryData<Debt[]>(['debts'], old => id ? old?.map(d => d._id === id ? debt : d) : [...(old ?? []), debt]);
      else await client.invalidateQueries();
      router.back();
    },
  });
  function save() {
    const body = { title: values.title?.trim() ?? '', lender: values.lender?.trim() ?? '',
      totalAmount: parseNumberInput(values.totalAmount ?? ''), remainingAmount: parseNumberInput(values.remainingAmount ?? ''),
      monthlyPayment: parseNumberInput(values.monthlyPayment ?? ''), interestRate: parseNumberInput(values.interestRate ?? ''), dueDay: parseNumberInput(values.dueDay ?? '') };
    if (!body.title || !body.lender || fields.slice(2).some(([key]) => !values[key] || !Number.isFinite(parseNumberInput(values[key])))
      || body.totalAmount <= 0 || body.remainingAmount < 0 || body.remainingAmount > body.totalAmount
      || body.monthlyPayment <= 0 || body.interestRate < 0 || !Number.isInteger(body.dueDay) || body.dueDay < 1 || body.dueDay > 31) {
      setError('Check all debt fields and amounts.'); return;
    }
    setError(''); mutation.mutate(body);
  }
  return <Screen><Card><Text style={s.heading}>{id ? 'Edit debt' : 'New debt'}</Text>
    {fields.map(([key, label], index) => id && key === 'remainingAmount' ? null : <ScreenField key={key} label={label} value={values[key] ?? ''}
      numeric={index >= 2} onChange={value => setValues(old => ({ ...old, [key]: value }))} />)}
  </Card>
    {(error || mutation.error) && <Text accessibilityRole="alert">{error || mutation.error?.message}</Text>}
    <Button label="Save debt" disabled={!ready || mutation.isPending} onPress={save} />
  </Screen>;
}
function ScreenField({ label, value, numeric, onChange }: { label: string; value: string; numeric: boolean; onChange: (v: string) => void }) {
  return <><Text style={s.strong}>{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={onChange}
    keyboardType={numeric ? 'decimal-pad' : 'default'}
    style={{ borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.ink }} /></>;
}
