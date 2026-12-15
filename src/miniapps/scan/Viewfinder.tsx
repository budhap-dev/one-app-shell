import { useIsFocused } from '@react-navigation/native';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { scanSweepMs } from '../../theme/motion';
import { useTheme } from '../../theme/theme';
import { color, radius } from '../../theme/tokens';
import { ProductPicture } from '../../ui/ProductPicture';

const height = 190;
const corner = { position: 'absolute' as const, width: 28, height: 28 };

/** A drawing of a scanner. It never uses the camera. `count` goes up with each scan, which flashes the frame. */
export function Viewfinder({ product, count }: { product: string; count: number }) {
  const theme = useTheme();
  const frame = [corner, { borderColor: theme.highlight }];
  const still = useReducedMotion();
  const focused = useIsFocused();
  const line = useSharedValue(0);
  const flash = useSharedValue(0);

  useEffect(() => {
    if (still || !focused) return;
    line.set(0);
    line.set(withRepeat(withTiming(1, { duration: scanSweepMs, easing: Easing.inOut(Easing.quad) }), -1, true));
    return () => cancelAnimation(line);
  }, [focused, line, still]);
  useEffect(() => {
    if (count && !still) flash.set(withSequence(withTiming(0.75, { duration: 80 }), withTiming(0, { duration: 220 })));
  }, [count, flash, still]);

  const sweep = useAnimatedStyle(() => ({ transform: [{ translateY: 24 + line.get() * (height - 50) }] }));
  const light = useAnimatedStyle(() => ({ opacity: flash.get() }));
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ height, borderRadius: radius.l, backgroundColor: color.viewfinder, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <ProductPicture id={product} size={104} />
      <View style={[frame, { top: 16, left: 16, borderTopWidth: 4, borderLeftWidth: 4 }]} />
      <View style={[frame, { top: 16, right: 16, borderTopWidth: 4, borderRightWidth: 4 }]} />
      <View style={[frame, { bottom: 16, left: 16, borderBottomWidth: 4, borderLeftWidth: 4 }]} />
      <View style={[frame, { bottom: 16, right: 16, borderBottomWidth: 4, borderRightWidth: 4 }]} />
      <Animated.View style={[{ position: 'absolute', top: 0, left: 28, right: 28, height: 3, borderRadius: 2, backgroundColor: theme.highlight }, sweep]} />
      <Animated.View style={[{ position: 'absolute', inset: 0, backgroundColor: color.onViewfinder }, light]} />
    </View>
  );
}
