import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MiniApp } from '../miniapps/types';
import { useLayout } from '../theme/layout';
import { bouncy, quick, spring } from '../theme/motion';
import { color, radius, space } from '../theme/tokens';
import { AppIcon } from '../ui/AppIcon';
import { Text } from '../ui/Text';
import { useApps } from './AppsContext';

/** Tabs along the bottom, or down the left side on wider windows. No tab is selected on For you. */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const apps = useApps();
  const { wide, height } = useLayout();
  const { top, bottom, left } = useSafeAreaInsets();
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const current = state.routes[state.index].name;
  const index = apps.findIndex((app) => app.id === current);
  // Shorter on a phone held sideways, so all the tabs fit.
  const railItem = Math.max(60, Math.min(84, (height - top - bottom - 90) / apps.length));
  const step = wide ? railItem : width / apps.length;

  const place = useSharedValue(Math.max(index, 0));
  const visible = useSharedValue(index < 0 ? 0 : 1);
  useEffect(() => {
    if (index >= 0) place.set(still || visible.get() === 0 ? index : withSpring(index, spring));
    visible.set(withTiming(index < 0 ? 0 : 1, quick));
  }, [index, place, still, visible]);
  const marker = useAnimatedStyle(() => ({
    opacity: visible.get(),
    transform: [wide ? { translateY: place.get() * step } : { translateX: place.get() * step }],
  }));

  return (
    <View style={{ backgroundColor: color.surface, borderColor: color.divider, ...(wide ? { width: 96 + left, paddingLeft: left, borderRightWidth: 1 } : { borderTopWidth: 1, paddingBottom: bottom }) }}>
      <View
        testID={wide ? 'side-rail' : 'bottom-tabs'}
        accessibilityRole="tablist"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ flexDirection: wide ? 'column' : 'row', paddingTop: wide ? space.s : 0 }}
      >
        <Animated.View
          style={[
            { position: 'absolute', backgroundColor: index < 0 ? color.clear : apps[index].colour.main, borderRadius: radius.pill },
            wide ? { left: 0, top: space.s + railItem * 0.22, width: 5, height: railItem * 0.56 } : { top: 0, left: step * 0.25, width: step * 0.5, height: 4 },
            marker,
          ]}
        />
        {apps.map((app) => (
          <Tab
            key={app.id}
            app={app}
            minHeight={wide ? railItem : undefined}
            selected={app.id === current}
            onPress={() => {
              const target = state.routes.find((route) => route.name === app.id);
              const event = navigation.emit({ type: 'tabPress', target: target?.key, canPreventDefault: true });
              if (!event.defaultPrevented) navigation.navigate(app.id);
            }}
          />
        ))}
      </View>
    </View>
  );
}

function Tab({ app, minHeight, selected, onPress }: { app: MiniApp; minHeight?: number; selected: boolean; onPress: () => void }) {
  const still = useReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => {
    if (selected && !still) scale.set(withSequence(withTiming(0.8, { duration: 70 }), withSpring(1, bouncy)));
  }, [scale, selected, still]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={app.title}
      aria-selected={selected}
      onPress={onPress}
      style={{ ...(minHeight ? { minHeight } : { flex: 1, minHeight: 68 }), alignItems: 'center', justifyContent: 'center', gap: space.xs, paddingVertical: space.s, paddingHorizontal: 2 }}
    >
      <Animated.View style={[{ width: 48, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? app.colour.main : color.clear }, pop]}>
        <AppIcon name={app.icon} tint={selected ? app.colour.on : color.textMuted} />
      </Animated.View>
      <Text strong={selected} muted={!selected} size="tiny" numberOfLines={2} maxFontSizeMultiplier={1.6} style={{ textAlign: 'center' }}>{app.title}</Text>
    </Pressable>
  );
}
