import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MiniApp } from '../miniapps/types';
import { useLayout } from '../theme/layout';
import { spring } from '../theme/motion';
import { useTheme } from '../theme/theme';
import { color, radius, space } from '../theme/tokens';
import { AppIcon } from '../ui/AppIcon';
import { Text } from '../ui/Text';
import { useApps } from './AppsContext';
import { forYou } from './navigate';

type TabItem = Pick<MiniApp, 'id' | 'title' | 'icon' | 'colour'>;

/** The icon, gap and one line of text, with no padding. */
const tabContent = 52;
const barHeight = 68;
const bubbleSize = 84;
/** How far a tab rises under a finger. The open tab rests at 1. */
const pressedLift = 1.15;

/** For you, then the mini apps. A floating bar along the bottom, or down the left side on wider windows. */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const home: TabItem = { id: forYou, title: 'For you', icon: 'home', colour: { main: theme.highlight, on: theme.onHighlight } };
  const tabs = [home, ...useApps()];
  const { wide, height } = useLayout();
  const { top, bottom, left } = useSafeAreaInsets();
  const still = useReducedMotion();
  const current = state.routes[state.index].name;
  const index = tabs.findIndex((item) => item.id === current);
  // Shorter on a phone held sideways, so all the tabs fit.
  const railItem = Math.max(tabContent, Math.min(84, (height - top - bottom - 90) / tabs.length));
  const place = useSharedValue(index);
  useEffect(() => {
    place.set(still ? index : withSpring(index, spring));
  }, [index, place, still]);
  const marker = useAnimatedStyle(() => ({ transform: [{ translateY: place.get() * railItem }] }));

  return (
    <View
      style={wide
        ? { width: 96 + left, paddingLeft: left, backgroundColor: color.surface, borderRightWidth: 1, borderColor: color.divider }
        : { paddingTop: space.s, paddingHorizontal: space.m, paddingBottom: Math.max(bottom, space.m), backgroundColor: color.page }}
    >
      <View
        testID={wide ? 'side-rail' : 'bottom-tabs'}
        accessibilityRole="tablist"
        style={wide
          ? { paddingTop: space.s }
          : { flexDirection: 'row', width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: space.s, borderRadius: barHeight / 2, backgroundColor: color.surface, boxShadow: `0 2px 14px ${color.shadow}` }}
      >
        {wide && (
          <Animated.View
            style={[{ position: 'absolute', left: 0, top: space.s + railItem * 0.22, width: 5, height: railItem * 0.56, backgroundColor: tabs[index].colour.main, borderRadius: radius.pill }, marker]}
          />
        )}
        {tabs.map((item) => (
          <Tab
            key={item.id}
            item={item}
            minHeight={wide ? railItem : undefined}
            selected={item.id === current}
            onPress={() => {
              const target = state.routes.find((route) => route.name === item.id);
              const event = navigation.emit({ type: 'tabPress', target: target?.key, canPreventDefault: true });
              if (!event.defaultPrevented) navigation.navigate(item.id);
            }}
          />
        ))}
      </View>
    </View>
  );
}

/** The open tab sits in a bubble that rises out of the bar. A press raises it a little further, then it springs back. */
function Tab({ item, minHeight, selected, onPress }: { item: TabItem; minHeight?: number; selected: boolean; onPress: () => void }) {
  const still = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  const rest = selected ? 1 : 0;
  const lift = useSharedValue(rest);
  // After a quick tap, React Native calls an old onPressOut once the tab has opened. The ref gives it the new value.
  const latestRest = useRef(rest);
  useEffect(() => {
    latestRest.current = rest;
    lift.set(still ? rest : withSpring(rest, spring));
  }, [lift, rest, still]);
  const rail = minHeight !== undefined;
  const size = rail ? Math.min(bubbleSize, minHeight) : bubbleSize;
  // Less in the rail, where a short window leaves no room between the tabs.
  const growth = rail ? 0.15 : 0.35;
  // In the bar the bubble stands on the bottom edge and rises out of the top. In the rail it is centred.
  const rise = rail ? 0 : space.s;
  const bubble = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, lift.get() * 2)), transform: [{ scale: 0.5 + lift.get() * 0.5 }] }));
  const icon = useAnimatedStyle(() => ({ transform: [{ translateY: -rise * lift.get() }, { scale: 1 + lift.get() * growth }] }));
  const label = useAnimatedStyle(() => ({ transform: [{ translateY: (rail ? 1 : -2) * lift.get() }] }));
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={item.title}
      aria-selected={selected}
      onPress={onPress}
      onPressIn={() => {
        setPressed(true);
        if (!still) lift.set(withSpring(pressedLift, spring));
      }}
      onPressOut={() => {
        setPressed(false);
        // Finishes rising first, so a very quick tap still shows.
        if (!still) lift.set(withSequence(withTiming(pressedLift, { duration: 120 }), withDelay(60, withSpring(latestRest.current, spring))));
      }}
      style={{ ...(rail ? { minHeight } : { flex: 1, minHeight: barHeight }), zIndex: pressed || selected ? 1 : 0, alignItems: 'center', justifyContent: 'center', gap: space.xs, paddingVertical: rail ? Math.min(space.s, (minHeight - tabContent) / 2) : space.s, paddingHorizontal: 2 }}
    >
      <Animated.View
        style={[
          { pointerEvents: 'none', position: 'absolute', alignSelf: 'center', width: size, height: size, borderRadius: size / 2, backgroundColor: color.surface, boxShadow: `0 2px 10px ${color.shadow}` },
          rail ? { top: (minHeight - size) / 2 } : { bottom: 0 },
          bubble,
        ]}
      />
      <Animated.View style={[{ pointerEvents: 'none', width: 48, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? item.colour.main : color.clear }, icon]}>
        <AppIcon name={item.icon} tint={selected ? item.colour.on : color.textMuted} />
      </Animated.View>
      <Animated.View style={label}>
        <Text strong={selected} muted={!selected} size="tiny" numberOfLines={2} maxFontSizeMultiplier={1.6} style={{ textAlign: 'center' }}>{item.title}</Text>
      </Animated.View>
    </Pressable>
  );
}
