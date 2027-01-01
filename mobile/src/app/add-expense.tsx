import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Card, Screen, Text, TextInput, s } from '@/components/finance-ui';
import {
  api, apiBase, categories, currentMonth, demoExpenses, demoSnapshot, palette as p, parseNumberInput, preview,
  type Category, type Expense, type ExpenseInput, type Snapshot,
} from '@/lib/flowlary';

export default function AddExpense() {
  const client = useQueryClient();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [ready, setReady] = useState(!id);
  const [loadError, setLoadError] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString());
  const [attachment, setAttachment] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [attachmentName, setAttachmentName] = useState('');
  const [uploadedUrl, setUploadedUrl] = useState<string | undefined>();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [formError, setFormError] = useState('');
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const load = async () => {
      try {
        const expense = preview
          ? client.getQueryData<Expense[]>(['expenses'])?.find(e => e._id === id)
          : (await api<{ expense: Expense }>('/api/expenses/' + id)).expense;
        if (!expense) throw new Error('Expense not found.');
        if (!cancelled) {
          setDescription(expense.description); setAmount(String(expense.amount)); setCategory(expense.category);
          setDate(expense.date); setUploadedUrl(expense.attachmentUrl);
          setAttachmentName(expense.attachmentUrl ? 'Existing attachment' : ''); setReady(true);
        }
      } catch { if (!cancelled) setLoadError('Unable to load this expense.'); }
    };
    void load();
    return () => { cancelled = true; };
  }, [id, client]);
  const mutation = useMutation({
    mutationFn: async (input: ExpenseInput) => {
      if (preview) return { ...input, _id: id ?? 'demo-' + Date.now() };
      let url = uploadedUrl;
      if (attachment && !url) {
        const form = new FormData();
        form.append('file', { uri: attachment.uri, name: attachment.name, type: attachment.mimeType ?? 'application/octet-stream' } as unknown as Blob);
        const response = await fetch(apiBase + '/api/expenses/attachment', { method: 'POST', credentials: 'include', body: form });
        if (!response.ok) throw new Error('Attachment upload failed.');
        url = (await response.json()).attachmentUrl as string;
        setUploadedUrl(url);
      }
      const result = await api<{ expense: Expense }>(id ? '/api/expenses/' + id : '/api/expenses', {
        method: id ? 'PATCH' : 'POST', body: JSON.stringify({ ...input, ...(!id ? { type: 'variable' } : {}), attachmentUrl: url }),
      });
      return result.expense;
    },
    onSuccess: async (expense) => {
      if (preview) {
        if (id) {
          const original = client.getQueryData<Expense[]>(['expenses'])?.find(e => e._id === id);
          client.setQueryData<Expense[]>(['expenses'], old => old?.map(e => e._id === id ? expense : e));
          client.setQueryData<Snapshot>(['snapshot', currentMonth()], old => {
            if (!old || !original) return old;
            const total = old.totalExpenses - original.amount + expense.amount;
            const net = old.netBalance + original.amount - expense.amount;
            const breakdown = { ...old.expenseByCategory };
            breakdown[original.category] = (breakdown[original.category] ?? 0) - original.amount;
            breakdown[expense.category] = (breakdown[expense.category] ?? 0) + expense.amount;
            return { ...old, totalExpenses: total, netBalance: net, expenseByCategory: breakdown,
              savingsRate: old.totalIncome ? net / old.totalIncome : 0,
              ...(old.availableBalance !== undefined ? { availableBalance: old.availableBalance + original.amount - expense.amount } : {}) };
          });
          router.back();
          return;
        }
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
  async function pickAttachment() {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'], copyToCacheDirectory: true });
      if (result.canceled) return;
      const file = result.assets[0];
      if (file.size && file.size > 5 * 1024 * 1024) { setFormError('Attachments must be 5 MB or smaller.'); return; }
      setAttachment(file); setAttachmentName(file.name); setUploadedUrl(undefined); setFormError('');
    } catch { setFormError('Unable to select a file.'); }
  }
  function submit() {
    const value = parseNumberInput(amount);
    if (!description.trim() || !Number.isFinite(value) || value <= 0) {
      setFormError('Enter a description and an amount greater than zero.');
      return;
    }
    setFormError('');
    mutation.mutate({ description: description.trim(), amount: value, category, date });
  }
  return <Screen>
    <Text style={s.muted}>{loadError || (id ? 'Update this expense.' : preview ? 'Preview entries last until the app restarts.' : 'Record a variable expense for today.')}</Text>
    {!ready && <Text style={s.muted}>Loading expense…</Text>}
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
      <Text style={s.strong}>Receipt · optional</Text>
      {attachmentName ? <Text style={s.muted}>{attachmentName}</Text> : null}
      <Button label={attachmentName ? 'Replace attachment' : 'Choose attachment'} onPress={() => void pickAttachment()} />
    </Card>
    {(formError || mutation.error) ? <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{formError || mutation.error?.message}</Text> : null}
    <Button label={mutation.isPending ? 'Saving…' : id ? 'Update expense' : preview ? 'Add preview expense' : 'Save expense'} disabled={mutation.isPending || !ready} onPress={submit} />
  </Screen>;
}
const styles = StyleSheet.create({
  input: { backgroundColor: p.background, borderColor: p.line, borderWidth: 1, borderRadius: 12, padding: 13, color: p.ink, fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderColor: p.line, borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 9 },
  selected: { backgroundColor: p.green, borderColor: p.green },
  chipText: { color: p.ink, fontSize: 14 },
});
