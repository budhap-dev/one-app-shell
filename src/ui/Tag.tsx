import { View } from 'react-native';
import { useTheme } from '../theme/theme';
import { radius, space } from '../theme/tokens';
import { Text } from './Text';

export function Tag({ text }: { text: string }) {
  const theme = useTheme();
  return (
    <View style={{ backgroundColor: theme.highlight, borderRadius: radius.s, paddingHorizontal: space.s, paddingVertical: space.xs, alignSelf: 'flex-start' }}>
      <Text strong size="tiny" tint={theme.onHighlight}>{text}</Text>
    </View>
  );
}
