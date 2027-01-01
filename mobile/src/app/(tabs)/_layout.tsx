import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';
import { palette } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';

const icon = (symbol: string) => ({ color }: { color: ColorValue | null }) => (
  <Text style={{ color: color ?? palette.muted, fontSize: 21, fontWeight: '600' }}>{symbol}</Text>
);
export default function TabLayout() {
  const { t } = useMobileLocale();
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: palette.green,
      tabBarInactiveTintColor: palette.muted,
      tabBarStyle: { backgroundColor: palette.white, borderTopColor: palette.line },
    }}>
      <Tabs.Screen name="index" options={{ title: t('Overview'), tabBarIcon: icon('▦') }} />
      <Tabs.Screen name="activity" options={{ title: t('Activity'), tabBarIcon: icon('↕') }} />
      <Tabs.Screen name="goals" options={{ title: t('Goals'), tabBarIcon: icon('◎') }} />
      <Tabs.Screen name="more" options={{ title: t('More'), tabBarIcon: icon('•••') }} />
      <Tabs.Screen name="settings" options={{ title: t('Settings'), tabBarIcon: icon('⚙') }} />
    </Tabs>
  );
}
