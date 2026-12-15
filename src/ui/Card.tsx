import { View, type ViewProps } from 'react-native';
import { color, radius, space } from '../theme/tokens';

export function Card({ style, ...rest }: ViewProps) {
  return (
    <View
      {...rest}
      style={[{ backgroundColor: color.surface, borderRadius: radius.l, padding: space.l, gap: space.m, borderWidth: 1, borderColor: color.divider }, style]}
    />
  );
}
