import { useState } from 'react';
import { router } from 'expo-router';
import { Button, Card, Header, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { palette } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';
import { useSession } from '@/lib/session';

export default function Login() {
  const { t } = useMobileLocale();
  const { signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit() {
    setBusy(true); setError('');
    try { await signIn(email, password); router.replace('/'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Sign-in failed.'); }
    finally { setBusy(false); }
  }
  return <Screen>
    <Header title="Sign in" subtitle="Use your Flowlary account to open your live financial data." />
    <Card>
      <Text style={s.strong}>Email</Text>
      <TextInput accessibilityLabel={t('Email')} value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="you@example.com" />
      <Text style={s.strong}>Password</Text>
      <TextInput accessibilityLabel={t('Password')} value={password} onChangeText={setPassword} autoComplete="current-password" secureTextEntry placeholder="Password" />
      {error ? <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{error}</Text> : null}
      <Button label={busy ? 'Signing in…' : 'Sign in'} disabled={busy || !email.trim() || !password} onPress={() => void submit()} />
      <Button label="Create an account" disabled={busy} onPress={() => router.push('/register')} />
    </Card>
  </Screen>;
}
