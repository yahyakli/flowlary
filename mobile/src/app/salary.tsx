import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Text, TextInput } from 'react-native';
import { Button, Card, QueryState, Screen, s } from '@/components/finance-ui';
import { api, palette, preview } from '@/lib/flowlary';

type Salary = { amount: number; payDay: number; initialBalance: number; frequency: 'monthly' | 'biweekly' | 'weekly' };
const example: Salary = { amount: 4200, payDay: 30, initialBalance: 0, frequency: 'monthly' };
export default function SalaryScreen() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['salary'], queryFn: async () => (await api<{ salary: Salary | null }>('/api/salary')).salary,
    initialData: preview ? example : undefined, enabled: !preview });
  const [amount, setAmount] = useState(''), [day, setDay] = useState('1'), [balance, setBalance] = useState('0');
  const [frequency, setFrequency] = useState<Salary['frequency']>('monthly');
  const [error, setError] = useState('');
  useEffect(() => {
    if (query.data) {
      setAmount(String(query.data.amount)); setDay(String(query.data.payDay));
      setBalance(String(query.data.initialBalance)); setFrequency(query.data.frequency);
    }
  }, [query.data]);
  const mutation = useMutation({
    mutationFn: async (value: Salary) => preview ? value : (await api<{ salary: Salary }>('/api/salary', {
      method: 'POST', body: JSON.stringify(value),
    })).salary,
    onSuccess: value => { client.setQueryData(['salary'], value); setError('Saved.'); },
  });
  function save() {
    const value = { amount: Number(amount.replace(',', '.')), payDay: Number(day), initialBalance: Number(balance.replace(',', '.')), frequency };
    if (!amount || !Number.isFinite(value.amount) || value.amount < 0 || !Number.isInteger(value.payDay)
      || value.payDay < 1 || value.payDay > 31 || !Number.isFinite(value.initialBalance) || value.initialBalance < 0) {
      setError('Check the salary, pay day and planning balance.'); return;
    }
    setError(''); mutation.mutate(value);
  }
  const input = { borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.ink };
  return <Screen>
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    <Card>
      <Text style={s.heading}>Salary setup</Text>
      <Text style={s.muted}>Planning values do not credit your balance. Record received pay as income.</Text>
      <Text style={s.strong}>Expected salary</Text><TextInput style={input} keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
      <Text style={s.strong}>Pay day</Text><TextInput style={input} keyboardType="number-pad" value={day} onChangeText={setDay} />
      <Text style={s.strong}>Planning balance</Text><TextInput style={input} keyboardType="decimal-pad" value={balance} onChangeText={setBalance} />
      <Text style={s.strong}>Frequency</Text>
      {(['monthly', 'biweekly', 'weekly'] as const).map(f => <Button key={f} label={(frequency === f ? '✓ ' : '') + f} onPress={() => setFrequency(f)} />)}
    </Card>
    {(error || mutation.error) && <Text accessibilityRole="alert">{error || mutation.error?.message}</Text>}
    <Button label="Save salary setup" disabled={mutation.isPending} onPress={save} />
  </Screen>;
}
