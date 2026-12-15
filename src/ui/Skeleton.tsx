import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { color, radius, space } from '../theme/tokens';

/** Grey shapes that stand in for cards while something loads. */
export function Skeleton({ label, blocks = [150, 96, 96, 96] }: { label: string; blocks?: number[] }) {
  const still = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (!still) opacity.set(withRepeat(withTiming(0.45, { duration: 700 }), -1, true));
  }, [opacity, still]);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label}>
      <Animated.View style={[{ gap: space.m }, pulse]}>
        {blocks.map((height, i) => <View key={i} style={{ height, borderRadius: radius.l, backgroundColor: color.surfaceSunken }} />)}
      </Animated.View>
    </View>
  );
}
