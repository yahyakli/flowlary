import { router } from 'expo-router';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, View } from 'react-native';
import { Button, Card, Header, QueryState, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, money, palette, parseNumberInput, preview } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';

type Debt = { _id: string; title: string; lender: string; currentBalance: number;
  totalAmount: number; remainingAmount: number; monthlyPayment: number; interestRate: number; dueDay: number };
const demo: Debt[] = [{ _id: 'demo-debt', title: 'Personal loan', lender: 'Local bank', currentBalance: 1500,
  totalAmount: 3000, remainingAmount: 1500, monthlyPayment: 250, interestRate: 4, dueDay: 15 }];
export default function Debts() {
  useMobileLocale();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['debts'], queryFn: async () => (await api<{ debts: Debt[] }>('/api/debts')).debts,
    initialData: preview ? demo : undefined, enabled: !preview });
  const [paying, setPaying] = useState<Debt | null>(null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const deletion = useMutation({
    mutationFn: async (id: string) => { if (!preview) await api('/api/debts/' + id, { method: 'DELETE' }); return id; },
    onSuccess: async id => {
      if (preview) client.setQueryData<Debt[]>(['debts'], old => old?.filter(d => d._id !== id));
      else await client.invalidateQueries();
      setPaying(null);
    },
  });
  const { t } = useMobileLocale();
  function deleteDebt(debt: Debt) {
    Alert.alert(t('Delete debt?'), debt.title, [{ text: t('Cancel'), style: 'cancel' },
      { text: t('Delete'), style: 'destructive', onPress: () => deletion.mutate(debt._id) }]);
  }
  const payment = useMutation({
    mutationFn: async (value: number) => {
      if (!paying) throw new Error('Choose a debt first.');
      if (!preview) await api('/api/debts/' + paying._id + '/pay', { method: 'POST', body: JSON.stringify({ amount: value }) });
      return value;
    },
    onSuccess: async value => {
      if (preview && paying) client.setQueryData<Debt[]>(['debts'], old => old?.map(d => d._id === paying._id
        ? { ...d, currentBalance: d.currentBalance - value, remainingAmount: d.currentBalance - value } : d));
      else await client.invalidateQueries();
      setPaying(null); setAmount(''); setError('');
    },
  });
  function submitPayment() {
    const value = parseNumberInput(amount);
    if (!paying || !Number.isFinite(value) || value <= 0 || value > paying.currentBalance) {
      setError('Enter a positive amount no greater than the remaining debt.'); return;
    }
    setError(''); payment.mutate(value);
  }
  return <Screen>
    <Header title="Debts" subtitle="See what remains and record a payment." />
    <Button label="+ New debt" onPress={() => router.push('/debt-setup')} />
    {deletion.error && <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{deletion.error.message}</Text>}
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {!query.isLoading && !query.error && !query.data?.length && <Card><Text style={s.muted}>No debts recorded.</Text></Card>}
    {query.data?.map(debt => {
      const paid = Math.max(0, debt.totalAmount - debt.currentBalance);
      const progress = debt.totalAmount > 0 ? Math.min(1, paid / debt.totalAmount) : 0;
      return <Card key={debt._id}>
        <View style={s.row}><Text style={[s.heading, { flex: 1 }]}>{debt.title}</Text><Text style={s.strong}>{money(debt.currentBalance)}</Text></View>
        <Text style={s.muted}>{debt.lender} · {money(paid)} paid of {money(debt.totalAmount)}</Text>
        <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
          style={{ height: 8, backgroundColor: palette.line, borderRadius: 8, overflow: 'hidden' }}>
          <View style={{ height: 8, width: (progress * 100) + '%' as `${number}%`, backgroundColor: palette.green }} />
        </View>
        <Text style={s.muted}>Monthly payment {money(debt.monthlyPayment)} · due day {debt.dueDay}</Text>
        <Button label="Edit debt" onPress={() => router.push({ pathname: '/debt-setup', params: { id: debt._id } })} />
        <Button label="Delete debt" disabled={deletion.isPending} onPress={() => deleteDebt(debt)} />
        {debt.currentBalance > 0 && <Button label="Record payment" onPress={() => { setPaying(debt); setAmount(''); setError(''); }} />}
        {paying?._id === debt._id && <>
          <TextInput accessibilityLabel="Debt payment amount" value={amount} onChangeText={setAmount}
            keyboardType="decimal-pad" placeholder="Payment amount"
            style={{ borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.ink }} />
          {error && <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{error}</Text>}
          {payment.error && <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{payment.error.message}</Text>}
          <Button label="Confirm payment" disabled={payment.isPending} onPress={submitPayment} />
          <Button label="Cancel" onPress={() => { setPaying(null); setError(''); payment.reset(); }} />
        </>}
      </Card>;
    })}
  </Screen>;
}
