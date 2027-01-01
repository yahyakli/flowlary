import { useState } from 'react';
import { router } from 'expo-router';
import { Button, Card, Header, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { useMobileLocale } from '@/lib/locale';
import { useSession } from '@/lib/session';

export default function Register() {
  const { t } = useMobileLocale();
  const { signUp } = useSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (password.length < 8) { setError(t('Password must be at least 8 characters.')); return; }
    setBusy(true); setError('');
    try { await signUp(name, email, password); router.replace('/'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Account creation failed.'); }
    finally { setBusy(false); }
  }
  return <Screen>
    <Header title="Create an account" subtitle="Create a Flowlary account to sync your finances." />
    <Card>
      <Text style={s.strong}>Name</Text>
      <TextInput accessibilityLabel={t('Name')} value={name} onChangeText={setName} autoComplete="name" placeholder="Your name" />
      <Text style={s.strong}>Email</Text>
      <TextInput accessibilityLabel={t('Email')} value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="you@example.com" />
      <Text style={s.strong}>Password</Text>
      <TextInput accessibilityLabel={t('Password')} value={password} onChangeText={setPassword} autoComplete="new-password" secureTextEntry placeholder="At least 8 characters" />
      {error ? <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{error}</Text> : null}
      <Button label={busy ? 'Creating account…' : 'Create account'} disabled={busy || !name.trim() || !email.trim() || !password} onPress={() => void submit()} />
      <Button label="Already have an account? Sign in" disabled={busy} onPress={() => router.replace('/login')} />
    </Card>
  </Screen>;
}
