import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Header, Screen, s } from '@/components/finance-ui';

export default function More() {
  return <Screen>
    <Header title="More" subtitle="Your financial tools." />
    {([
      ['Salary setup', '/salary'], ['Financial planning', '/planning'],
      ['Debts', '/debts'],
      ['Monthly history', '/history'], ['Ask Flowlary', '/copilot'],
      ['Recurring rules', '/recurring'],
    ] as const).map(([label, path]) => <Pressable key={path} accessibilityRole="button" style={s.card} onPress={() => router.push(path)}>
      <View style={s.row}><Text style={s.strong}>{label}</Text><Text style={s.strong}>→</Text></View>
    </Pressable>)}
  </Screen>;
}
