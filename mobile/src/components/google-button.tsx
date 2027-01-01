import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/finance-ui';
import { palette } from '@/lib/flowlary';

export function GoogleButton({ onPress, disabled = false, label = 'Continue with Google' }: {
  onPress: () => void; disabled?: boolean; label?: string;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, (pressed || disabled) && { opacity: 0.62 }]}>
    <View style={styles.googleMark}><Text style={styles.googleLetter}>G</Text></View>
    <Text style={styles.label}>{label}</Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  button: { minHeight: 56, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
    borderWidth: 1, borderColor: palette.line, borderRadius: 15, backgroundColor: palette.white },
  googleMark: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F7F4' },
  googleLetter: { color: '#4285F4', fontFamily: 'Manrope_700Bold', fontSize: 20, fontWeight: '800', lineHeight: 24, includeFontPadding: false, textAlign: 'center' },
  label: { color: palette.ink, fontFamily: 'Manrope_600SemiBold', fontSize: 15, fontWeight: '700', lineHeight: 24, includeFontPadding: false, textAlign: 'center', minHeight: 24 },
});
