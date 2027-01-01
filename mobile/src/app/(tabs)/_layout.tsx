import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { SFSymbol } from 'sf-symbols-typescript';
import type { ColorValue } from 'react-native';
import { palette } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';

const icon = (android: 'dashboard' | 'swap_vert' | 'savings' | 'apps' | 'settings', ios: SFSymbol) => ({ color }: { color: ColorValue | null }) => (
  <SymbolView name={{ android, ios, web: android }} size={22} tintColor={color ?? palette.muted} weight="medium" />
);
export default function TabLayout() {
  const { t } = useMobileLocale();
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: palette.green,
      tabBarInactiveTintColor: palette.muted,
      tabBarStyle: { backgroundColor: palette.white, borderTopColor: palette.line },
    }}>
      <Tabs.Screen name="index" options={{ title: t('Overview'), tabBarIcon: icon('dashboard', 'square.grid.2x2.fill') }} />
      <Tabs.Screen name="activity" options={{ title: t('Activity'), tabBarIcon: icon('swap_vert', 'arrow.up.arrow.down') }} />
      <Tabs.Screen name="goals" options={{ title: t('Goals'), tabBarIcon: icon('savings', 'target') }} />
      <Tabs.Screen name="more" options={{ title: t('More'), tabBarIcon: icon('apps', 'square.grid.3x3.fill') }} />
      <Tabs.Screen name="settings" options={{ title: t('Settings'), tabBarIcon: icon('settings', 'gearshape.fill') }} />
    </Tabs>
  );
}
