import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';
import { palette } from '@/lib/flowlary';

const icon = (symbol: string) => ({ color }: { color: ColorValue | null }) => (
  <Text style={{ color: color ?? palette.muted, fontSize: 21, fontWeight: '600' }}>{symbol}</Text>
);
export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: palette.green,
      tabBarInactiveTintColor: palette.muted,
      tabBarStyle: { backgroundColor: palette.white, borderTopColor: palette.line },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Overview', tabBarIcon: icon('▦') }} />
      <Tabs.Screen name="activity" options={{ title: 'Activity', tabBarIcon: icon('↕') }} />
      <Tabs.Screen name="goals" options={{ title: 'Goals', tabBarIcon: icon('◎') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('•••') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('⚙') }} />
    </Tabs>
  );
}
