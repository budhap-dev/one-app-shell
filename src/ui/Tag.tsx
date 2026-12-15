import { View } from 'react-native';
import { color, radius, space } from '../theme/tokens';
import { Text } from './Text';

export function Tag({ text }: { text: string }) {
  return (
    <View style={{ backgroundColor: color.highlight, borderRadius: radius.s, paddingHorizontal: space.s, paddingVertical: space.xs, alignSelf: 'flex-start' }}>
      <Text strong size="tiny" tint={color.onHighlight}>{text}</Text>
    </View>
  );
}
