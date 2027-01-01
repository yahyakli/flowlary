import { ActivityIndicator, View } from 'react-native';
import { palette } from '@/lib/flowlary';

export default function AuthCallback() {
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.background }}>
    <ActivityIndicator color={palette.green} />
  </View>;
}
