import { useState } from 'react';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Card, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { GoogleButton } from '@/components/google-button';
import { palette } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';
import { useSession } from '@/lib/session';

export default function Login() {
  const { t } = useMobileLocale();
  const { signIn, signInWithGoogle } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function run(action: () => Promise<void>) {
    setBusy(true); setError('');
    try { await action(); router.replace('/'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Sign-in failed.'); }
    finally { setBusy(false); }
  }
  return <Screen>
    <View style={styles.brandPanel}>
      <View style={styles.brandIcon}><SymbolView name={{ android: 'account_balance_wallet', ios: 'wallet.bifold.fill', web: 'account_balance_wallet' }} size={23} tintColor={palette.white} /></View>
      <Text style={styles.eyebrow}>FLOWLARY ACCOUNT</Text>
      <Text style={styles.panelTitle}>Sign in</Text>
      <Text style={styles.panelSubtitle}>Use your Flowlary account to open your live financial data.</Text>
    </View>
    <Card>
      <GoogleButton disabled={busy} onPress={() => void run(signInWithGoogle)} />
      <View style={styles.divider}><View style={styles.rule} /><Text style={s.muted}>Or continue with email</Text><View style={styles.rule} /></View>
      <View style={styles.field}>
        <Text style={s.strong}>Email</Text>
        <TextInput style={styles.input} accessibilityLabel={t('Email')} value={email} onChangeText={setEmail}
          autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" placeholder="you@example.com" />
      </View>
      <View style={styles.field}>
        <Text style={s.strong}>Password</Text>
        <View style={styles.passwordBox}>
          <TextInput style={[styles.input, styles.passwordInput]} accessibilityLabel={t('Password')} value={password}
            onChangeText={setPassword} autoComplete="current-password" textContentType="password"
            secureTextEntry={!showPassword} placeholder="Password" onSubmitEditing={() => { if (email.trim() && password) void run(() => signIn(email, password)); }} />
          <Pressable accessibilityRole="button" accessibilityLabel={t(showPassword ? 'Hide password' : 'Show password')}
            style={styles.visibility} onPress={() => setShowPassword(value => !value)}>
            <SymbolView name={{ android: showPassword ? 'visibility_off' : 'visibility', ios: showPassword ? 'eye.slash' : 'eye', web: showPassword ? 'visibility_off' : 'visibility' }} size={20} tintColor={palette.muted} />
          </Pressable>
        </View>
      </View>
      {error ? <View style={styles.error}><Text accessibilityRole="alert" style={styles.errorText}>{error}</Text></View> : null}
      <Button label={busy ? 'Signing in…' : 'Sign in'} disabled={busy || !email.trim() || !password} onPress={() => void run(() => signIn(email, password))} />
    </Card>
    <View style={styles.bottom}>
      <Text style={s.muted}>New to Flowlary?</Text>
      <Button label="Create an account" disabled={busy} onPress={() => router.push('/register')} />
    </View>
  </Screen>;
}

const styles = StyleSheet.create({
  brandPanel: { borderRadius: 24, padding: 20, backgroundColor: palette.deep, gap: 10 },
  brandIcon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2D684A' },
  eyebrow: { color: palette.lime, fontFamily: 'Manrope_700Bold', fontWeight: '700', fontSize: 11, letterSpacing: 1.4 },
  panelTitle: { color: palette.white, fontFamily: 'Manrope_700Bold', fontSize: 28, fontWeight: '700' },
  panelSubtitle: { color: '#D1E1CF', fontSize: 14, lineHeight: 21 },
  field: { gap: 8 },
  input: { minHeight: 50, borderWidth: 1, borderColor: palette.line, borderRadius: 14, backgroundColor: '#F8F9F4', paddingHorizontal: 14, color: palette.ink, fontSize: 16 },
  passwordBox: { position: 'relative', justifyContent: 'center' },
  passwordInput: { paddingEnd: 52 },
  visibility: { position: 'absolute', end: 8, width: 40, height: 42, alignItems: 'center', justifyContent: 'center' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rule: { flex: 1, height: 1, backgroundColor: palette.line },
  error: { padding: 12, borderRadius: 12, backgroundColor: '#FCEDEB' },
  errorText: { color: '#922F28', fontSize: 14 },
  bottom: { gap: 4, alignItems: 'stretch' },
});
