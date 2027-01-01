import { useEffect, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, palette, parseNumberInput, preview } from '@/lib/flowlary';

type Debt = { _id: string; title: string; lender: string; totalAmount: number; remainingAmount: number;
  monthlyPayment: number; interestRate: number; dueDay: number };
const fields = [
  { key: 'title', label: 'Debt Title', placeholder: 'e.g., Car Loan, Student Loan...', numeric: false },
  { key: 'lender', label: 'Lender / Creditor', placeholder: 'e.g., Bank, Family, Credit Card...', numeric: false },
  { key: 'totalAmount', label: 'Total Amount (MAD)', placeholder: 'e.g., 30,000', numeric: true },
  { key: 'remainingAmount', label: 'Remaining (MAD)', placeholder: 'e.g., 20,000', numeric: true },
  { key: 'monthlyPayment', label: 'Monthly Payment (MAD)', placeholder: 'e.g., 1,000', numeric: true },
  { key: 'interestRate', label: 'Interest Rate (%)', placeholder: 'e.g., 5', numeric: true },
  { key: 'dueDay', label: 'Due Day of Month', placeholder: 'e.g., 15', numeric: true },
] as const;
export default function DebtSetup() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const client = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({ interestRate: '0', dueDay: '1' });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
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
        if (!cancelled) { setValues(Object.fromEntries(fields.map(({ key }) => [key, String(debt[key as keyof Debt])]))); setReady(true); }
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
    const nextErrors: Record<string, string> = {};
    if (!body.title) nextErrors.title = 'Debt title is required.';
    if (!body.lender) nextErrors.lender = 'Lender is required.';
    for (const key of ['totalAmount', 'remainingAmount', 'monthlyPayment', 'interestRate', 'dueDay']) {
      if (!values[key]?.trim()) nextErrors[key] = 'This field is required.';
      else if (!Number.isFinite(parseNumberInput(values[key]))) nextErrors[key] = 'Enter a valid number.';
    }
    if (values.totalAmount && body.totalAmount <= 0) nextErrors.totalAmount = 'Total amount must be positive.';
    if (values.remainingAmount && body.remainingAmount < 0) nextErrors.remainingAmount = 'Remaining amount cannot be negative.';
    else if (values.remainingAmount && body.remainingAmount > body.totalAmount) nextErrors.remainingAmount = 'Remaining amount cannot exceed the total amount.';
    if (values.monthlyPayment && body.monthlyPayment <= 0) nextErrors.monthlyPayment = 'Monthly payment must be positive.';
    if (values.interestRate && body.interestRate < 0) nextErrors.interestRate = 'Interest rate cannot be negative.';
    if (values.dueDay && (!Number.isInteger(body.dueDay) || body.dueDay < 1 || body.dueDay > 31)) nextErrors.dueDay = 'Enter a day from 1 to 31.';
    setFieldErrors(nextErrors);
    setError('');
    if (Object.keys(nextErrors).length) return;
    mutation.mutate(body);
  }
  return <Screen><Card><Text style={s.heading}>{id ? 'Edit debt' : 'New debt'}</Text>
    {fields.map(({ key, label, placeholder, numeric }) => id && key === 'remainingAmount' ? null : <ScreenField key={key} label={label}
      placeholder={placeholder} error={fieldErrors[key]} value={values[key] ?? ''} numeric={numeric}
      onChange={value => { setValues(old => ({ ...old, [key]: value })); setFieldErrors(old => ({ ...old, [key]: '' })); }} />)}
  </Card>
    {(error || mutation.error) && <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{error || mutation.error?.message}</Text>}
    <Button label="Save debt" disabled={!ready || mutation.isPending} onPress={save} />
  </Screen>;
}
function ScreenField({ label, placeholder, error, value, numeric, onChange }: { label: string; placeholder: string; error?: string; value: string; numeric: boolean; onChange: (v: string) => void }) {
  return <><Text style={s.strong}>{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={onChange}
    keyboardType={numeric ? 'decimal-pad' : 'default'} placeholder={placeholder} placeholderTextColor={palette.muted}
    style={{ backgroundColor: '#F7F8F3', borderWidth: 1, borderColor: error ? '#D88982' : palette.line, borderRadius: 12, padding: 12, color: palette.ink }} />
    {!!error && <Text accessibilityRole="alert" style={{ color: '#A02D26', fontSize: 13 }}>{error}</Text>}</>;
}
