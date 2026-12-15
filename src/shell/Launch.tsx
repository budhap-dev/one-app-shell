import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { logo } from '../../customise/images';
import { appName } from '../config';
import { launchMs, quick } from '../theme/motion';
import { useTheme } from '../theme/theme';
import { space } from '../theme/tokens';
import { AppTile } from '../ui/AppIcon';
import { Logo } from '../ui/Logo';
import { Text } from '../ui/Text';
import { useApps } from './AppsContext';

const size = 72;

/** Four product tiles slide together into one. Plays once per launch, and a tap skips it. */
export function Launch() {
  const theme = useTheme();
  const still = useReducedMotion();
  const [done, setDone] = useState(still);
  const part = useSharedValue(0);
  const apps = useApps().slice(0, 4);

  useEffect(() => {
    if (done) return;
    part.set(withDelay(200, withTiming(1, { duration: 650, easing: Easing.out(Easing.back(1.3)) })));
    const timer = setTimeout(() => setDone(true), launchMs);
    return () => clearTimeout(timer);
  }, [done, part]);

  if (done) return null;
  return (
    <Animated.View exiting={FadeOut.duration(quick.duration)} style={{ position: 'absolute', inset: 0, backgroundColor: theme.brand }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Skip the opening animation" onPress={() => setDone(true)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl }}>
        <View style={{ width: size * 2 + 8, height: size * 2 + 8 }}>
          {apps.map((app, i) => (
            <Tile key={app.id} part={part} across={i % 2 ? 1 : -1} down={i > 1 ? 1 : -1}>
              <AppTile id={app.id} icon={app.icon} size={size} />
            </Tile>
          ))}
        </View>
        <Animated.View entering={FadeIn.delay(700).duration(250)}>
          {logo ? <Logo tint={theme.onBrand} /> : <Text strong size="title" tint={theme.onBrand}>{appName}</Text>}
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

function Tile({ part, across, down, children }: { part: SharedValue<number>; across: number; down: number; children: React.ReactNode }) {
  const move = useAnimatedStyle(() => {
    const away = 1 - part.get();
    return { transform: [{ translateX: across * away * 90 }, { translateY: down * away * 150 }, { rotate: `${across * down * away * 25}deg` }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: across > 0 ? size + 8 : 0, top: down > 0 ? size + 8 : 0 }, move]}>{children}</Animated.View>;
}
