import { Image, View } from 'react-native';
import { logo } from '../../customise/images';
import { appName } from '../config';
import { appColour, space } from '../theme/tokens';
import { Text } from './Text';

export const logoOrder = ['food', 'style', 'perks', 'scan'];

/** The four product colours joined into one square. */
export function LogoMark({ size = 28 }: { size?: number }) {
  const gap = size * 0.08;
  const tile = (size - gap) / 2;
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {logoOrder.map((id) => (
        <View key={id} style={{ width: tile, height: tile, borderRadius: tile * 0.32, backgroundColor: appColour(id).main }} />
      ))}
    </View>
  );
}

export function Logo({ tint }: { tint: string }) {
  if (logo) return <Image source={logo} style={{ width: 120, height: 32 }} resizeMode="contain" />;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
      <LogoMark />
      <Text strong size="heading" tint={tint} numberOfLines={1} maxFontSizeMultiplier={1.4} style={{ flexShrink: 1 }}>{appName}</Text>
    </View>
  );
}
