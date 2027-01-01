import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';
import { Header, Screen, Text, s } from '@/components/finance-ui';

export default function More() {
  return <Screen>
    <Header title="More" subtitle="Your financial tools." />
    {([
      ['Salary setup', '/salary'], ['Financial planning', '/planning'],
      ['Debts', '/debts'],
      ['Monthly history', '/history'], ['Ask Flowlary', '/copilot'],
      ['Recurring rules', '/recurring'],
    ] as const).map(([label, path]) => <Pressable key={path} accessibilityRole="button" style={s.card} onPress={() => router.push(path)}>
      <View style={s.row}><Text style={[s.strong, { flex: 1 }]}>{label}</Text><SymbolView name={{ android: 'chevron_right', ios: 'chevron.right', web: 'chevron_right' }} size={20} tintColor="#596E62" /></View>
    </Pressable>)}
  </Screen>;
}
