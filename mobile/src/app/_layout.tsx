import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Redirect, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { useFonts } from 'expo-font';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { UpdatePrompt } from '@/components/update-prompt';
import { palette, preview } from '@/lib/flowlary';
import { LocaleProvider } from '@/lib/locale';
import { SessionProvider, useSession } from '@/lib/session';

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 30_000 }, mutations: { retry: false } },
});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Amiri_400Regular, Amiri_700Bold });
  if (!fontsLoaded) return null;
  return <QueryClientProvider client={client}>
    <LocaleProvider>
      <SessionProvider>
        <UpdatePrompt />
        <StatusBar style="dark" />
        <AppRoutes />
      </SessionProvider>
    </LocaleProvider>
  </QueryClientProvider>;
}

function AppRoutes() {
  const { status } = useSession();
  const pathname = usePathname();
  const authRoute = pathname === '/login' || pathname === '/register' || pathname === '/auth/callback';
  if (!preview && status === 'loading') return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: palette.background }}><ActivityIndicator color={palette.green} /></View>;
  if (!preview && status === 'signed-out' && !authRoute) return <Redirect href="/login" />;
  if (!preview && status === 'signed-in' && authRoute) return <Redirect href="/" />;
  return <Stack screenOptions={{ contentStyle: { backgroundColor: palette.background } }}>
    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    <Stack.Screen name="login" options={{ title: 'Sign in', headerShown: false }} />
    <Stack.Screen name="register" options={{ title: 'Create account', headerShown: false }} />
    <Stack.Screen name="auth/callback" options={{ headerShown: false }} />
    <Stack.Screen name="add-expense" options={{ title: 'Add expense', presentation: 'modal', headerTintColor: palette.ink }} />
    <Stack.Screen name="add-income" options={{ title: 'Record income', presentation: 'modal', headerTintColor: palette.ink }} />
    <Stack.Screen name="manage-income" options={{ title: 'Manage income', headerTintColor: palette.ink }} />
    <Stack.Screen name="salary" options={{ title: 'Salary setup', headerTintColor: palette.ink }} />
    <Stack.Screen name="debts" options={{ title: 'Debts', headerTintColor: palette.ink }} />
    <Stack.Screen name="debt-setup" options={{ title: 'Debt details', presentation: 'modal', headerTintColor: palette.ink }} />
    <Stack.Screen name="goal-setup" options={{ title: 'Goal details', presentation: 'modal', headerTintColor: palette.ink }} />
    <Stack.Screen name="history" options={{ title: 'Monthly history', headerTintColor: palette.ink }} />
    <Stack.Screen name="recurring" options={{ title: 'Recurring rules', headerTintColor: palette.ink }} />
    <Stack.Screen name="copilot" options={{ title: 'Ask Flowlary', headerTintColor: palette.ink }} />
  </Stack>;
}
