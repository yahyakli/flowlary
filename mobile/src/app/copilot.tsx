import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Header, QueryState, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { ChatMarkdown } from '@/components/chat-markdown';
import { api, authenticatedFetch, palette, preview } from '@/lib/flowlary';
type Insight = { trend: string; anomalies: string[]; suggestion: string };
export default function Copilot() {
  const conversation = useRef<ComponentRef<typeof ScrollView>>(null);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const insights = useQuery({ queryKey: ['insights'], queryFn: () => api<{ insight: Insight | null }>('/api/ai/insights'),
    initialData: preview ? { insight: { trend: 'Preview spending is below income.', anomalies: [], suggestion: 'Review your largest spending category.' } } : undefined,
    enabled: !preview });
  async function send() {
    if (!draft.trim() || busy) return;
    const next = [...messages, { role: 'user' as const, content: draft.trim() }].slice(-10);
    setMessages(next); setDraft(''); setBusy(true); setError('');
    try {
      let answer = 'Preview mode shows sample data. Connect your account to use the live copilot.';
      if (!preview) {
        const response = await authenticatedFetch('/api/ai/chat', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: next }),
        });
        if (!response.ok) throw new Error('Chat unavailable or daily limit reached.');
        answer = await response.text();
      }
      setMessages([...next, { role: 'assistant', content: answer }]);
    } catch (e) { setError(e instanceof Error ? e.message : 'Chat unavailable.'); }
    finally { setBusy(false); }
  }
  return <Screen><Header title="Ask Flowlary" subtitle="Explore your recorded finances." />
    <QueryState loading={insights.isLoading} error={insights.error} retry={() => void insights.refetch()} />
    {insights.data?.insight && <Card><Text style={s.heading}>AI insights</Text><Text style={s.text}>{insights.data.insight.trend}</Text>
      {!!insights.data.insight.anomalies?.length && <><Text style={s.strong}>Worth a look</Text>
        {insights.data.insight.anomalies.map((item, index) => <Text key={index} style={s.muted}>• {item}</Text>)}</>}
      <Text style={s.strong}>Suggestion</Text><Text style={s.muted}>{insights.data.insight.suggestion}</Text></Card>}
    <Card>
      <Text style={s.heading}>Conversation</Text>
      <ScrollView ref={conversation} nestedScrollEnabled keyboardShouldPersistTaps="handled"
        style={{ maxHeight: 420, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
        onContentSizeChange={() => conversation.current?.scrollToEnd({ animated: false })}>
      {messages.length === 0 && <View style={{ alignSelf: 'flex-start', maxWidth: '88%', backgroundColor: '#F1F3ED', borderColor: palette.line, borderWidth: 1, borderRadius: 18, borderTopLeftRadius: 6, padding: 13 }}>
        <Text style={s.muted}>Ask a question to start chatting with Flowlary.</Text>
      </View>}
      {messages.map((m, i) => <View key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '88%', backgroundColor: m.role === 'user' ? palette.green : '#F1F3ED', borderColor: m.role === 'user' ? palette.green : palette.line,
        borderWidth: 1, borderRadius: 18, borderTopLeftRadius: m.role === 'assistant' ? 6 : 18, borderTopRightRadius: m.role === 'user' ? 6 : 18, paddingHorizontal: 14, paddingVertical: 10 }}>
        <Text style={{ color: m.role === 'user' ? palette.white : palette.muted, fontSize: 12, fontWeight: '700', marginBottom: 4 }}>{m.role === 'user' ? 'You' : 'Flowlary'}</Text>
        {m.role === 'assistant' ? <ChatMarkdown content={m.content} /> : <Text style={[s.text, { color: palette.white }]}>{m.content}</Text>}
      </View>)}
      {busy && <View style={{ alignSelf: 'flex-start', backgroundColor: '#F1F3ED', borderRadius: 18, borderTopLeftRadius: 6, paddingHorizontal: 14, paddingVertical: 10 }}>
        <Text style={s.muted}>Flowlary is typing…</Text>
      </View>}
      </ScrollView>
      <View style={{ height: 1, backgroundColor: palette.line, marginVertical: 2 }} />
      <Text style={s.strong}>Message Flowlary</Text>
      <TextInput value={draft} onChangeText={setDraft} maxLength={2000} multiline placeholder="Ask about your finances…"
        placeholderTextColor="#929B93" style={{ minHeight: 54, maxHeight: 120, textAlignVertical: 'top', backgroundColor: '#F7F8F3', borderWidth: 1, borderColor: palette.line, borderRadius: 14, padding: 12, color: palette.ink }} />
      {error && <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{error}</Text>}
      <Button label={busy ? 'Thinking…' : 'Send'} disabled={busy || !draft.trim()} onPress={() => void send()} />
    </Card>
  </Screen>;
}
