import { View } from 'react-native';
import type { IconName } from '../../customise/icons';
import { AppIcon } from './AppIcon';

// Places are in percent, so the pattern fits any width.
const places = [
  { left: '4%', top: '8%', size: 26, turn: -18 },
  { left: '22%', top: '58%', size: 20, turn: 14 },
  { left: '40%', top: '4%', size: 22, turn: 24 },
  { left: '57%', top: '52%', size: 30, turn: -10 },
  { left: '74%', top: '6%', size: 24, turn: 16 },
  { left: '89%', top: '50%', size: 28, turn: -22 },
] as const;

/** A faint pattern of one icon, behind other things. Only decoration, so touches and screen readers pass it by. */
export function Scatter({ icon, tint }: { icon: IconName; tint: string }) {
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ pointerEvents: 'none', position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.22 }}>
      {places.map(({ left, top, size, turn }) => (
        <View key={left} style={{ position: 'absolute', left, top, transform: [{ rotate: `${turn}deg` }] }}>
          <AppIcon name={icon} size={size} tint={tint} />
        </View>
      ))}
    </View>
  );
}
