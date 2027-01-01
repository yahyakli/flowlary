import { Text } from 'react-native';
import { Button, Card, Header, Screen, s } from '@/components/finance-ui';
import { apiBase, currency, preview } from '@/lib/flowlary';
import { useMobileLocale, type Locale } from '@/lib/locale';

export default function Settings() {
  const { locale, setLocale, t } = useMobileLocale();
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
    <Card><Text style={s.heading}>Currency</Text><Text style={s.text}>{currency}</Text>
      <Text style={s.muted}>Set EXPO_PUBLIC_CURRENCY in the mobile environment to change the display currency.</Text>
    </Card>
    <Card><Text style={s.heading}>Account</Text>
      <Text style={s.muted}>Live account access needs mobile sign-in. Until that is connected, keep the app in preview mode.</Text>
    </Card>
  </Screen>;
}
