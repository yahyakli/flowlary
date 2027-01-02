import { Children, type ReactNode } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text as NativeText, TextInput as NativeTextInput, View, type TextInputProps, type TextProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatNumberInput, palette as p, preview } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';

export function Screen({ children }: { children: ReactNode }) {
  const { locale } = useMobileLocale();
  return (
    <SafeAreaView style={[s.safe, { direction: locale === 'ar' ? 'rtl' : 'ltr' }]} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>
    </SafeAreaView>
  );
}
export function Text({ children, style, ...props }: TextProps) {
  const { locale, t } = useMobileLocale();
  const weight = StyleSheet.flatten(style)?.fontWeight;
  const localizedChildren = Children.map(children, child => {
    if (typeof child !== 'string') return child;
    let localized = t(child);
    localized = locale === 'ar' ? localized.replace(/\bMAD\b/g, 'درهم') : localized.replace(/درهم/g, 'MAD');
    return localized;
  });
  return <NativeText {...props} style={[style, {
    fontFamily: locale === 'ar' ? (weight === '700' || weight === 'bold' ? 'Amiri_700Bold' : 'Amiri_400Regular') : 'Manrope_400Regular',
    flexShrink: 1, minWidth: 0,
  }, locale === 'ar' && { textAlign: 'right', writingDirection: 'rtl' }]}>{localizedChildren}</NativeText>;
}
export function TextInput({ placeholder, accessibilityLabel, style, value, defaultValue, onChangeText, keyboardType, ...props }: TextInputProps) {
  const { locale, t } = useMobileLocale();
  const flattened = StyleSheet.flatten(style);
  return <NativeTextInput {...props}
    keyboardType={keyboardType}
    value={keyboardType === 'decimal-pad' && typeof value === 'string' ? formatNumberInput(value) : value}
    defaultValue={keyboardType === 'decimal-pad' && typeof defaultValue === 'string' ? formatNumberInput(defaultValue) : defaultValue}
    onChangeText={onChangeText ? text => onChangeText(keyboardType === 'decimal-pad' ? formatNumberInput(text) : text) : undefined}
    placeholder={placeholder ? t(placeholder) : placeholder}
    accessibilityLabel={accessibilityLabel ? t(accessibilityLabel) : accessibilityLabel}
    style={[style, { fontFamily: locale === 'ar' ? 'Amiri_400Regular' : 'Manrope_400Regular', flexShrink: 1, minWidth: 0 },
      locale === 'ar' && { textAlign: flattened?.textAlign ?? 'right', writingDirection: 'rtl' }]} />;
}
export function Header({ title, subtitle }: { title: string; subtitle: string }) {
  const { t, locale } = useMobileLocale();
  return (
    <View style={s.header}>
      <View style={s.brandRow}><View style={s.brandIdentity}><Image source={require('../../assets/images/icon.png')} style={s.brandIcon} /><Text style={s.brand}>flowlary</Text></View>
        {preview && <Text style={s.badge}>PREVIEW</Text>}
      </View>
      <Text style={[s.title, locale === 'ar' && s.arabic]}>{t(title)}</Text>
      <Text style={[s.muted, locale === 'ar' && s.arabic]}>{t(subtitle)}</Text>
    </View>
  );
}
export function Card({ children }: { children: ReactNode }) {
  return <View style={s.card}>{children}</View>;
}
export function Button({ label, onPress, disabled = false, variant }: {
  label: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'secondary' | 'danger' | 'quiet';
}) {
  const { t, locale } = useMobileLocale();
  const kind = variant ?? (/^delete/i.test(label) ? 'danger' : /^cancel|^close/i.test(label) ? 'quiet' : /^edit|^view/i.test(label) ? 'secondary' : 'primary');
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.button, kind === 'secondary' && { backgroundColor: '#E4EDDF', borderWidth: 1, borderColor: p.line },
      kind === 'danger' && { backgroundColor: '#FBEAE7', borderWidth: 1, borderColor: '#E8B9B2' },
      kind === 'quiet' && { backgroundColor: 'transparent' }, (pressed || disabled) && { opacity: 0.65 }]}>
    <Text style={[s.buttonText, kind === 'secondary' && { color: p.deep }, kind === 'danger' && { color: '#9E3028' }, kind === 'quiet' && { color: p.muted }, locale === 'ar' && s.arabic]}>{t(label.replace(/^\+  /, '')) === label.replace(/^\+  /, '') ? label : (label.startsWith('+  ') ? '+  ' : '') + t(label.replace(/^\+  /, ''))}</Text>
  </Pressable>;
}
export function QueryState({ loading, error, retry }: {
  loading: boolean; error: Error | null; retry: () => void;
}) {
  if (loading) return <ActivityIndicator color={p.green} />;
  if (!error) return null;
  return <Card><Text style={s.muted}>{error.message}</Text><Button label="Try again" onPress={retry} /></Card>;
}
export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: p.background },
  content: { padding: 20, gap: 16, paddingBottom: 32 },
  header: { gap: 5, marginBottom: 4 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  brandIdentity: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: { width: 42, height: 42, borderRadius: 13 },
  brand: { color: p.green, fontSize: 21, fontWeight: '800', letterSpacing: -0.8, fontFamily: 'Manrope_700Bold' },
  badge: { color: p.green, backgroundColor: '#E0EACB', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  title: { color: p.ink, fontSize: 30, fontWeight: '700', letterSpacing: -0.8, fontFamily: 'Manrope_700Bold' },
  arabic: { fontFamily: 'Amiri_400Regular', textAlign: 'right', writingDirection: 'rtl' },
  heading: { color: p.ink, fontSize: 20, fontWeight: '700', letterSpacing: -0.4, fontFamily: 'Manrope_700Bold' },
  muted: { color: p.muted, fontSize: 15, lineHeight: 22, fontFamily: 'Manrope_400Regular' },
  text: { color: p.ink, fontSize: 16, fontFamily: 'Manrope_400Regular' },
  strong: { color: p.ink, fontSize: 16, fontWeight: '700', fontFamily: 'Manrope_700Bold' },
  card: { backgroundColor: p.white, borderRadius: 22, padding: 18, gap: 12, borderWidth: 1, borderColor: p.line, width: '100%', minWidth: 0 },
  button: { backgroundColor: p.green, borderRadius: 16, padding: 15, alignItems: 'center', minHeight: 48 },
  buttonText: { color: p.white, fontWeight: '700', fontSize: 16, fontFamily: 'Manrope_700Bold' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, minWidth: 0 },
  line: { height: 1, backgroundColor: p.line },
});
