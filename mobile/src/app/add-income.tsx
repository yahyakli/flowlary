import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Screen, Text, TextInput } from '@/components/finance-ui';
import { api, currencyLabel, currentMonth, demoIncomes, demoSnapshot, monthLabel, palette as p, parseNumberInput, preview, type Income, type Snapshot } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';

function shiftMonth(month: string, offset: number) {
  const date = new Date(month + '-01T12:00:00Z');
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

export default function AddIncome() {
  const { locale, t } = useMobileLocale();
  const client = useQueryClient();
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [month, setMonth] = useState(currentMonth);
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: async (input: { source: string; amount: number; date: string; notes: string }) => {
      if (!preview) await api('/api/income', { method: 'POST', body: JSON.stringify(input) });
      return input;
    },
    onSuccess: async input => {
      if (preview) client.setQueryData<Income[]>(['incomes'], old => [{ ...input, _id: 'demo-' + Date.now() }, ...(old ?? demoIncomes)]);
      if (preview && month === currentMonth()) {
        client.setQueryData<Snapshot>(['snapshot', month], old => {
          const snap = old ?? demoSnapshot;
          const income = snap.totalIncome + input.amount;
          const net = snap.netBalance + input.amount;
          return { ...snap, totalIncome: income, netBalance: net, savingsRate: net / income,
            ...(snap.availableBalance !== undefined ? { availableBalance: snap.availableBalance + input.amount } : {}) };
        });
      } else if (!preview) await client.invalidateQueries();
      router.back();
    },
  });
  function save() {
    const value = parseNumberInput(amount);
    if (!source.trim() || !Number.isFinite(value) || value < 0.01) {
      setError('Enter an income source and an amount greater than zero.');
      return;
    }
    setError('');
    mutation.mutate({ source: source.trim(), amount: value, date: month + '-01T12:00:00.000Z', notes: notes.trim() });
  }
  return <Screen>
    <View style={styles.hero}>
      <View style={styles.mark}><SymbolView name={{ android: 'payments', ios: 'banknote.fill', web: 'payments' }} size={22} tintColor="#FFFFFF" /></View>
      <Text style={styles.eyebrow}>CASH FLOW</Text>
      <Text style={styles.title}>Record income</Text>
      <Text style={styles.subtitle}>Add money you received to your monthly balance.</Text>
    </View>
    <View style={styles.card}>
      <Text style={styles.label}>Amount · {currencyLabel()}</Text>
      <TextInput accessibilityLabel="Income amount" style={styles.amount} value={amount} onChangeText={setAmount}
        keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={p.muted} />
      <Text style={styles.label}>Income source</Text>
      <TextInput accessibilityLabel="Income source" style={styles.input} value={source} onChangeText={setSource}
        placeholder="e.g. Salary or freelance" placeholderTextColor={p.muted} />
      <Text style={styles.label}>Recording month</Text>
      <View style={styles.monthRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Previous month')} style={styles.arrow}
          onPress={() => setMonth(shiftMonth(month, -1))}>
          <SymbolView name={{ android: locale === 'ar' ? 'chevron_right' : 'chevron_left', ios: locale === 'ar' ? 'chevron.right' : 'chevron.left', web: locale === 'ar' ? 'chevron_right' : 'chevron_left' }} size={21} tintColor={p.green} />
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.monthText}>{monthLabel(month)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Next month')} style={styles.arrow}
          onPress={() => setMonth(shiftMonth(month, 1))}>
          <SymbolView name={{ android: locale === 'ar' ? 'chevron_left' : 'chevron_right', ios: locale === 'ar' ? 'chevron.left' : 'chevron.right', web: locale === 'ar' ? 'chevron_left' : 'chevron_right' }} size={21} tintColor={p.green} />
        </Pressable>
      </View>
      <Text style={styles.hint}>Recorded on the first day of the selected month.</Text>
      <Text style={styles.label}>Notes · optional</Text>
      <TextInput accessibilityLabel="Income notes" style={styles.input} value={notes} onChangeText={setNotes}
        placeholder="Add a note" placeholderTextColor={p.muted} />
    </View>
    {(error || mutation.error) && <Text accessibilityRole="alert" style={styles.error}>{error || mutation.error?.message}</Text>}
    {preview && <Text style={styles.hint}>Preview mode · changes stay in memory.</Text>}
    <Button label={mutation.isPending ? 'Saving…' : 'Save income'} disabled={mutation.isPending} onPress={save} />
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.cancel}><Text style={styles.label}>Cancel</Text></Pressable>
  </Screen>;
}
const styles = StyleSheet.create({
  hero: { backgroundColor: p.deep, borderRadius: 24, padding: 22, gap: 6 },
  mark: { width: 40, height: 40, borderRadius: 12, backgroundColor: p.lime, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  markText: { color: p.deep, fontSize: 25, fontWeight: '700' },
  eyebrow: { color: p.lime, fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: p.white, fontSize: 29, fontWeight: '700', letterSpacing: -1 },
  subtitle: { color: '#D1E1CF', fontSize: 15, lineHeight: 22 },
  card: { backgroundColor: p.white, borderRadius: 22, borderWidth: 1, borderColor: p.line, padding: 18, gap: 10 },
  label: { color: p.ink, fontSize: 14, fontWeight: '700', marginTop: 4 },
  amount: { backgroundColor: p.background, borderWidth: 1, borderColor: p.line, borderRadius: 14, padding: 14, color: p.ink, fontSize: 27, fontWeight: '700' },
  input: { backgroundColor: p.background, borderWidth: 1, borderColor: p.line, borderRadius: 12, padding: 12, color: p.ink, fontSize: 16 },
  monthRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, width: '100%' },
  arrow: { width: 44, height: 44, borderRadius: 12, backgroundColor: p.background, alignItems: 'center', justifyContent: 'center' },
  monthText: { flex: 1, minWidth: 0, textAlign: 'center', color: p.ink, fontWeight: '700', fontSize: 16 },
  hint: { color: p.muted, fontSize: 12, lineHeight: 18 },
  error: { color: '#A02D26', fontSize: 14 },
  cancel: { alignItems: 'center', padding: 10 },
});
