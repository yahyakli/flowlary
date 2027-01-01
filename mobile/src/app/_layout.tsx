import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { palette } from '@/lib/flowlary';
import { LocaleProvider } from '@/lib/locale';
import { UpdatePrompt } from '@/components/update-prompt';

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 30_000 }, mutations: { retry: false } },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={client}>
      <LocaleProvider>
      <UpdatePrompt />
      <StatusBar style="dark" />
      <Stack screenOptions={{ contentStyle: { backgroundColor: palette.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="add-expense" options={{ title: 'Add expense', presentation: 'modal', headerTintColor: palette.ink }} />
        <Stack.Screen name="add-income" options={{ title: 'Record income', presentation: 'modal', headerTintColor: palette.ink }} />
        <Stack.Screen name="manage-income" options={{ title: 'Manage income', headerTintColor: palette.ink }} />
        <Stack.Screen name="salary" options={{ title: 'Salary setup', headerTintColor: palette.ink }} />
        <Stack.Screen name="planning" options={{ title: 'Financial planning', headerTintColor: palette.ink }} />
        <Stack.Screen name="debt-setup" options={{ title: 'Debt details', presentation: 'modal', headerTintColor: palette.ink }} />
        <Stack.Screen name="history" options={{ title: 'Monthly history', headerTintColor: palette.ink }} />
        <Stack.Screen name="recurring" options={{ title: 'Recurring rules', headerTintColor: palette.ink }} />
        <Stack.Screen name="copilot" options={{ title: 'Ask Flowlary', headerTintColor: palette.ink }} />
      </Stack>
      </LocaleProvider>
    </QueryClientProvider>
  );
}
