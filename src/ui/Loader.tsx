import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { loaderTurnMs } from '../theme/motion';
import { appColour, space } from '../theme/tokens';
import { logoOrder } from './Logo';
import { Text } from './Text';

const tile = 22;
const gap = 4;

/** The logo's four tiles part, turn and join again. For whole-screen waits. Inside a page, use Skeleton. */
export function Loader({ label }: { label: string }) {
  const still = useReducedMotion();
  const turn = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    const quarter = (to: number) => withDelay(120, withTiming(to, { duration: loaderTurnMs, easing: Easing.inOut(Easing.cubic) }));
    // Four quarter turns end where they began, so the repeat has no jump.
    turn.set(withRepeat(withSequence(quarter(1), quarter(2), quarter(3), quarter(4)), -1));
    return () => cancelAnimation(turn);
  }, [still, turn]);
  const spin = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.get() * 90}deg` }, { scale: 1 + Math.sin((turn.get() % 1) * Math.PI) * 0.15 }],
  }));
  const size = tile * 2 + gap;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={{ alignItems: 'center', gap: space.xl, padding: space.xl }}>
      <Animated.View style={[{ width: size, height: size }, spin]}>
        {logoOrder.map((id, i) => <Tile key={id} id={id} turn={turn} across={i % 2 ? 1 : -1} down={i > 1 ? 1 : -1} />)}
      </Animated.View>
      <Text muted>{label}</Text>
    </View>
  );
}

function Tile({ id, turn, across, down }: { id: string; turn: { get: () => number }; across: number; down: number }) {
  const part = useAnimatedStyle(() => {
    const away = Math.sin((turn.get() % 1) * Math.PI) * 6;
    return { transform: [{ translateX: across * away }, { translateY: down * away }] };
  });
  return (
    <Animated.View
      style={[{ position: 'absolute', left: across > 0 ? tile + gap : 0, top: down > 0 ? tile + gap : 0, width: tile, height: tile, borderRadius: tile * 0.32, backgroundColor: appColour(id).main }, part]}
    />
  );
}
