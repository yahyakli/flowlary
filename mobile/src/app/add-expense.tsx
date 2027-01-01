import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, Screen, s } from '@/components/finance-ui';
import {
  api, categories, currentMonth, demoExpenses, demoSnapshot, palette as p, preview,
  type Category, type Expense, type ExpenseInput, type Snapshot,
} from '@/lib/flowlary';

export default function AddExpense() {
  const client = useQueryClient();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [formError, setFormError] = useState('');
  const mutation = useMutation({
    mutationFn: async (input: ExpenseInput) => {
      if (preview) return { ...input, _id: 'demo-' + Date.now() };
      const result = await api<{ expense: Expense }>('/api/expenses', {
        method: 'POST', body: JSON.stringify({ ...input, type: 'variable' }),
      });
      return result.expense;
    },
    onSuccess: async (expense) => {
      if (preview) {
        client.setQueryData<Expense[]>(['expenses'], old => [expense, ...(old ?? demoExpenses)]);
        client.setQueryData<Snapshot>(['snapshot', currentMonth()], old => {
          const snapshot = old ?? demoSnapshot;
          return {
            ...snapshot,
            totalExpenses: snapshot.totalExpenses + expense.amount,
            netBalance: snapshot.netBalance - expense.amount,
            ...(snapshot.availableBalance !== undefined ? { availableBalance: snapshot.availableBalance - expense.amount } : {}),
            savingsRate: snapshot.totalIncome > 0 ? (snapshot.netBalance - expense.amount) / snapshot.totalIncome : 0,
            expenseByCategory: {
              ...snapshot.expenseByCategory,
              [expense.category]: (snapshot.expenseByCategory[expense.category] ?? 0) + expense.amount,
            },
          };
        });
      } else {
        await Promise.all([
          client.invalidateQueries({ queryKey: ['expenses'] }),
          client.invalidateQueries({ queryKey: ['snapshot'] }),
        ]);
      }
      router.back();
    },
  });
  function submit() {
    const value = Number(amount.replace(',', '.'));
    if (!description.trim() || !Number.isFinite(value) || value <= 0) {
      setFormError('Enter a description and an amount greater than zero.');
      return;
    }
    setFormError('');
    mutation.mutate({ description: description.trim(), amount: value, category, date: new Date().toISOString() });
  }
  return <Screen>
    <Text style={s.muted}>{preview ? 'Preview entries last until the app restarts.' : 'Record a variable expense for today.'}</Text>
    <Card>
      <Text style={s.strong}>Description</Text>
      <TextInput style={styles.input} value={description} onChangeText={setDescription} placeholder="e.g. Groceries" placeholderTextColor={p.muted} accessibilityLabel="Description" />
      <Text style={s.strong}>Amount</Text>
      <TextInput style={styles.input} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={p.muted} accessibilityLabel="Amount" />
      <Text style={s.strong}>Category</Text>
      <View style={styles.chips}>
        {categories.map(item => <Pressable key={item} accessibilityRole="button"
          accessibilityState={{ selected: category === item }} onPress={() => setCategory(item)}
          style={[styles.chip, category === item && styles.selected]}>
          <Text style={[styles.chipText, category === item && { color: p.white }]}>{item}</Text>
        </Pressable>)}
      </View>
    </Card>
    {(formError || mutation.error) ? <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{formError || mutation.error?.message}</Text> : null}
    <Button label={mutation.isPending ? 'Saving…' : preview ? 'Add preview expense' : 'Save expense'} disabled={mutation.isPending} onPress={submit} />
  </Screen>;
}
const styles = StyleSheet.create({
  input: { backgroundColor: p.background, borderColor: p.line, borderWidth: 1, borderRadius: 12, padding: 13, color: p.ink, fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderColor: p.line, borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 9 },
  selected: { backgroundColor: p.green, borderColor: p.green },
  chipText: { color: p.ink, fontSize: 14 },
});
