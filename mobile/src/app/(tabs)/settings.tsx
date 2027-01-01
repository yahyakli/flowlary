import { Button, Card, Header, Screen, Text, s } from '@/components/finance-ui';
import { apiBase, currencyLabel, preview } from '@/lib/flowlary';
import { useMobileLocale, type Locale } from '@/lib/locale';
import { useSession } from '@/lib/session';
import { router } from 'expo-router';

export default function Settings() {
  const { locale, setLocale, t } = useMobileLocale();
  const session = useSession();
  return <Screen>
    <Header title="Settings" subtitle="Mobile app configuration." />
    <Card><Text style={s.heading}>{t('Language')}</Text>
      {([['en', 'English'], ['fr', 'Français'], ['ar', 'العربية']] as [Locale, string][]).map(([code, label]) =>
        <Button key={code} label={(locale === code ? '✓ ' : '') + label} onPress={() => setLocale(code)} />)}
    </Card>
    <Card>
      <Text style={s.heading}>Data source</Text>
      <Text style={s.text}>{preview ? 'Preview data' : 'Backend configured'}</Text>
      <Text style={s.muted}>{preview ? 'Sample data stays in memory and resets when the app restarts.' : apiBase}</Text>
    </Card>
    <Card><Text style={s.heading}>Currency</Text><Text style={s.text}>{currencyLabel()}</Text>
      <Text style={s.muted}>Currency display follows your selected app language.</Text>
    </Card>
    <Card><Text style={s.heading}>Account</Text>
      {session.user ? <>
        <Text style={s.strong}>{session.user.name}</Text>
        <Text style={s.muted}>{session.user.email}</Text>
        <Button label="Sign out" onPress={() => void session.signOut()} />
      </> : apiBase ? <>
        <Text style={s.muted}>Sign in to load your live financial data.</Text>
        <Button label="Sign in" onPress={() => router.push('/login')} />
      </> : <Text style={s.muted}>Set the API URL to sign in and sync your real account data.</Text>}
    </Card>
  </Screen>;
}
