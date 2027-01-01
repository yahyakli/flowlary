import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Header, QueryState, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, palette, preview } from '@/lib/flowlary';
type Insight = { trend: string; anomalies: string[]; suggestion: string };
export default function Copilot() {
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
        const response = await fetch((await import('@/lib/flowlary')).apiBase + '/api/ai/chat', {
          method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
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
    {messages.map((m, i) => <Card key={i}><Text style={s.strong}>{m.role === 'user' ? 'You' : 'Flowlary'}</Text><Text style={s.text}>{m.content}</Text></Card>)}
    <TextInput value={draft} onChangeText={setDraft} maxLength={2000} multiline placeholder="Ask about your finances…"
      style={{ borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.ink }} />
    {error && <Text accessibilityRole="alert">{error}</Text>}
    <Button label={busy ? 'Thinking…' : 'Send'} disabled={busy || !draft.trim()} onPress={() => void send()} />
  </Screen>;
}
