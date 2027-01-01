import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, View } from 'react-native';
import * as Updates from 'expo-updates';
import { palette } from '@/lib/flowlary';
import { Text } from '@/components/finance-ui';

export function UpdatePrompt() {
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android' || __DEV__ || !Updates.isEnabled) return;
    let active = true;
    void Updates.checkForUpdateAsync()
      .then(async result => {
        if (!active || !result.isAvailable) return;
        const fetched = await Updates.fetchUpdateAsync();
        if (active && fetched.isNew) setAvailable(true);
      })
      .catch(() => {
        // Update checks are best effort. Keep the installed version usable offline.
      })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  async function applyUpdate() {
    if (checking) return;
    setChecking(true);
    try {
      await Updates.reloadAsync();
    } catch {
      setChecking(false);
      Alert.alert('Update ready', 'Close and reopen Flowlary to apply the downloaded update.');
    }
  }

  if (!ready || !available) return null;
  return <View accessibilityLiveRegion="polite" style={styles.banner}>
    <View style={styles.copy}>
      <Text style={styles.title}>Update ready</Text>
      <Text style={styles.description}>A newer Flowlary update has been downloaded.</Text>
    </View>
    <Pressable accessibilityRole="button" disabled={checking} onPress={() => void applyUpdate()} style={styles.button}>
      {checking ? <ActivityIndicator color={palette.white} /> : <Text style={styles.buttonText}>Restart</Text>}
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  banner: { position: 'absolute', zIndex: 100, top: 8, left: 12, right: 12, padding: 14,
    borderRadius: 18, backgroundColor: palette.deep, flexDirection: 'row', alignItems: 'center', gap: 12,
    elevation: 8, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  copy: { flex: 1, gap: 3 },
  title: { color: palette.white, fontWeight: '700', fontSize: 15 },
  description: { color: '#D1E1CF', fontSize: 12, lineHeight: 17 },
  button: { minWidth: 78, minHeight: 40, paddingHorizontal: 12, borderRadius: 12, backgroundColor: palette.green, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: palette.white, fontWeight: '700' },
});
