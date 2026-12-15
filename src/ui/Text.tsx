import { Text as BaseText, type TextProps } from 'react-native';
import { fontNames } from '../../customise/fonts';
import { color, type } from '../theme/tokens';

type Props = TextProps & { size?: keyof typeof type; strong?: boolean; muted?: boolean; tint?: string; heading?: boolean };

/** All text in the app. `heading` also marks it as a heading for screen readers. */
export function Text({ size = 'body', strong, muted, tint, heading, style, ...rest }: Props) {
  const bold = strong || heading;
  const family = heading ? fontNames.heading : strong ? fontNames.strong : fontNames.body;
  return (
    <BaseText
      accessibilityRole={heading ? 'header' : undefined}
      {...rest}
      style={[
        type[size],
        { color: tint ?? (muted ? color.textMuted : color.text) },
        family ? { fontFamily: family } : { fontWeight: bold ? '700' : '400' },
        style,
      ]}
    />
  );
}
