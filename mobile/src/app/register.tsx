import { useState } from 'react';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Card, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { GoogleButton } from '@/components/google-button';
import { palette } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';
import { useSession } from '@/lib/session';

export default function Register() {
  const { t } = useMobileLocale();
  const { signInWithGoogle, signUp } = useSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function run(action: () => Promise<void>) {
    setBusy(true); setError('');
    try { await action(); router.replace('/'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Account creation failed.'); }
    finally { setBusy(false); }
  }
  function submit() {
    if (password.length < 8) { setError(t('Password must be at least 8 characters.')); return; }
    void run(() => signUp(name, email, password));
  }
  return <Screen>
    <View style={styles.brandPanel}>
      <View style={styles.brandIcon}><SymbolView name={{ android: 'person_add', ios: 'person.crop.circle.badge.plus', web: 'person_add' }} size={23} tintColor={palette.white} /></View>
      <Text style={styles.eyebrow}>START YOUR PLAN</Text>
      <Text style={styles.panelTitle}>Create an account</Text>
      <Text style={styles.panelSubtitle}>Create a Flowlary account to sync your finances.</Text>
    </View>
    <Card>
      <GoogleButton disabled={busy} onPress={() => void run(signInWithGoogle)} label="Continue with Google" />
      <View style={styles.divider}><View style={styles.rule} /><Text style={s.muted}>Or use email</Text><View style={styles.rule} /></View>
      <View style={styles.field}>
        <Text style={s.strong}>Name</Text>
        <TextInput style={styles.input} accessibilityLabel={t('Name')} value={name} onChangeText={setName} autoComplete="name" placeholder="Your name" />
      </View>
      <View style={styles.field}>
        <Text style={s.strong}>Email</Text>
        <TextInput style={styles.input} accessibilityLabel={t('Email')} value={email} onChangeText={setEmail}
          autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" placeholder="you@example.com" />
      </View>
      <View style={styles.field}>
        <Text style={s.strong}>Password</Text>
        <View style={styles.passwordBox}>
          <TextInput style={[styles.input, styles.passwordInput]} accessibilityLabel={t('Password')} value={password}
            onChangeText={setPassword} autoComplete="new-password" textContentType="newPassword"
            secureTextEntry={!showPassword} placeholder="At least 8 characters" />
          <Pressable accessibilityRole="button" accessibilityLabel={t(showPassword ? 'Hide password' : 'Show password')}
            style={styles.visibility} onPress={() => setShowPassword(value => !value)}>
            <SymbolView name={{ android: showPassword ? 'visibility_off' : 'visibility', ios: showPassword ? 'eye.slash' : 'eye', web: showPassword ? 'visibility_off' : 'visibility' }} size={20} tintColor={palette.muted} />
          </Pressable>
        </View>
        <Text style={styles.help}>Use at least 8 characters.</Text>
      </View>
      {error ? <View style={styles.error}><Text accessibilityRole="alert" style={styles.errorText}>{error}</Text></View> : null}
      <Button label={busy ? 'Creating account…' : 'Create account'} disabled={busy || !name.trim() || !email.trim() || !password} onPress={submit} />
    </Card>
    <View style={styles.bottom}>
      <Text style={s.muted}>Already have an account?</Text>
      <Button label="Sign in" disabled={busy} onPress={() => router.replace('/login')} />
    </View>
  </Screen>;
}

const styles = StyleSheet.create({
  brandPanel: { borderRadius: 24, padding: 20, backgroundColor: palette.deep, gap: 10 },
  brandIcon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2D684A' },
  eyebrow: { color: palette.lime, fontFamily: 'Manrope_700Bold', fontWeight: '700', fontSize: 11, letterSpacing: 1.4 },
  panelTitle: { color: palette.white, fontFamily: 'Manrope_700Bold', fontSize: 27, fontWeight: '700' },
  panelSubtitle: { color: '#D1E1CF', fontSize: 14, lineHeight: 21 },
  field: { gap: 8 },
  input: { minHeight: 50, borderWidth: 1, borderColor: palette.line, borderRadius: 14, backgroundColor: '#F8F9F4', paddingHorizontal: 14, color: palette.ink, fontSize: 16 },
  passwordBox: { position: 'relative', justifyContent: 'center' },
  passwordInput: { paddingEnd: 52 },
  visibility: { position: 'absolute', end: 8, width: 40, height: 42, alignItems: 'center', justifyContent: 'center' },
  help: { color: palette.muted, fontSize: 12 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rule: { flex: 1, height: 1, backgroundColor: palette.line },
  error: { padding: 12, borderRadius: 12, backgroundColor: '#FCEDEB' },
  errorText: { color: '#922F28', fontSize: 14 },
  bottom: { gap: 4, alignItems: 'stretch' },
});
