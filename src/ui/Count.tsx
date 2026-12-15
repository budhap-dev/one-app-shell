import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { bouncy } from '../theme/motion';
import { color, radius, space } from '../theme/tokens';
import { Text } from './Text';

/** The number on the corner of an icon. It bumps when it changes. */
export function Count({ count }: { count: number }) {
  const still = useReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => {
    if (!still) scale.set(withSequence(withTiming(1.5, { duration: 110 }), withSpring(1, bouncy)));
  }, [count, scale, still]);
  const bump = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <Animated.View style={[{ position: 'absolute', top: 2, right: 2, minWidth: 20, height: 20, paddingHorizontal: space.xs, borderRadius: radius.pill, backgroundColor: color.highlight, alignItems: 'center', justifyContent: 'center' }, bump]}>
      <Text strong size="tiny" tint={color.onHighlight} allowFontScaling={false}>{count}</Text>
    </Animated.View>
  );
}
