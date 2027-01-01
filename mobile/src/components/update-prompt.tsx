import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import * as Application from 'expo-application';
import * as Updates from 'expo-updates';
import { palette } from '@/lib/flowlary';
import { Text } from '@/components/finance-ui';

type AndroidRelease = { versionCode: number; versionName: string; apkUrl: string };

export function UpdatePrompt() {
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState(false);
  const [release, setRelease] = useState<AndroidRelease | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'android' || __DEV__) return;
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') setChecking(false);
    });
    let active = true;
    // EAS remote versioning can leave expoConfig.android.versionCode stale.
    // nativeBuildVersion comes from the installed APK's Android versionCode.
    const installedCode = Number(Application.nativeBuildVersion);
    if (!Number.isSafeInteger(installedCode) || installedCode <= 0) {
      subscription.remove();
      return;
    }
    const checkApkRelease = fetch(`https://flowlary.vercel.app/downloads/latest.json?t=${Date.now()}`, {
      headers: { Accept: 'application/json' },
    }).then(async response => {
      if (!response.ok) return;
      const data = await response.json() as Partial<AndroidRelease>;
      if (typeof data.versionCode !== 'number' || typeof data.versionName !== 'string' || typeof data.apkUrl !== 'string') return;
      if (data.apkUrl !== 'https://flowlary.vercel.app/downloads/flowlary-android.apk') return;
      if (data.versionCode > installedCode && active) {
        setRelease({ versionCode: data.versionCode, versionName: data.versionName, apkUrl: data.apkUrl });
      }
    }).catch(() => {});
    const checkOta = Updates.isEnabled
      ? Updates.checkForUpdateAsync()
        .then(async result => {
          if (!active || !result.isAvailable) return;
          const fetched = await Updates.fetchUpdateAsync();
          if (active && fetched.isNew) setAvailable(true);
        })
        .catch(() => {})
      : Promise.resolve();
    void Promise.all([checkApkRelease, checkOta]).finally(() => { if (active) setReady(true); });
    return () => { active = false; subscription.remove(); };
  }, []);

  async function applyUpdate() {
    if (checking) return;
    setChecking(true);
    try {
      if (release) {
        await Linking.openURL(release.apkUrl);
        return;
      }
      await Updates.reloadAsync();
    } catch {
      setChecking(false);
      Alert.alert('Update', release ? 'Could not open the APK download. Please try again.' : 'Close and reopen Flowlary to apply the downloaded update.');
    }
  }

  if (!ready || (!release && !available)) return null;
  const title = release ? 'Update available' : 'Update ready';
  return <View accessibilityLiveRegion="polite" style={styles.banner}>
    <View style={styles.copy}>
      <Text style={styles.title}>{title}</Text>
      {release && <Text style={styles.description}>{release.versionName}</Text>}
      <Text style={styles.description}>{release ? 'Download the APK to install the latest version.' : 'A newer Flowlary update has been downloaded.'}</Text>
    </View>
    <Pressable accessibilityRole="button" disabled={checking} onPress={() => void applyUpdate()} style={styles.button}>
      {checking ? <ActivityIndicator color={palette.white} /> : <Text style={styles.buttonText}>{release ? 'Download' : 'Restart'}</Text>}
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
