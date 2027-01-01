import { Text } from 'react-native';
import { Card, Header, Screen, s } from '@/components/finance-ui';
import { apiBase, currency, preview } from '@/lib/flowlary';

export default function Settings() {
  return <Screen>
    <Header title="Settings" subtitle="Mobile app configuration." />
    <Card>
      <Text style={s.heading}>Data source</Text>
      <Text style={s.text}>{preview ? 'Preview data' : 'Backend configured'}</Text>
      <Text style={s.muted}>{preview ? 'Sample data stays in memory and resets when the app restarts.' : apiBase}</Text>
    </Card>
    <Card><Text style={s.heading}>Currency</Text><Text style={s.text}>{currency}</Text>
      <Text style={s.muted}>Set EXPO_PUBLIC_CURRENCY in the mobile environment to change the display currency.</Text>
    </Card>
    <Card><Text style={s.heading}>Account</Text>
      <Text style={s.muted}>Mobile account sign-in is not connected in this first build.</Text>
    </Card>
  </Screen>;
}
