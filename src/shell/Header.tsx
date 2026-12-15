import { useDrawerStatus } from '@react-navigation/drawer';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef } from 'react';
import { Pressable, View, type HostInstance } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appName, customerById } from '../config';
import { useStore } from '../state/store';
import { bouncy } from '../theme/motion';
import { color, radius, space, touch } from '../theme/tokens';
import { focusOn } from '../ui/announce';
import { IconButton } from '../ui/Button';
import { Logo } from '../ui/Logo';
import { Text } from '../ui/Text';
import { goHome, goTo, openMenu } from './navigate';

export function Header() {
  const { top } = useSafeAreaInsets();
  const { state } = useStore();
  const open = useDrawerStatus() === 'open';
  const here = useIsFocused();
  const menuButton = useRef<HostInstance>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (wasOpen.current && !open && here) focusOn(menuButton.current);
    wasOpen.current = open;
  }, [here, open]);

  const count = state.list.length;
  const { fullName, firstName } = customerById(state.customerId);
  const initials = fullName.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase();
  return (
    <View style={{ paddingTop: top, backgroundColor: color.brand }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xs, minHeight: 60, gap: space.xs }}>
        <IconButton ref={menuButton} icon="menu" say="Menu" tint={color.onBrand} aria-expanded={open} onPress={openMenu} />
        <Pressable accessibilityRole="button" accessibilityLabel={`${appName}, For you`} onPress={goHome} style={{ flex: 1, minHeight: touch, justifyContent: 'center' }}>
          <Logo tint={color.onBrand} />
        </Pressable>
        <View accessible accessibilityLabel={`Signed in as ${firstName}`} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: color.highlight, alignItems: 'center', justifyContent: 'center' }}>
          <Text strong size="small" tint={color.onHighlight} allowFontScaling={false}>{initials}</Text>
        </View>
        <IconButton icon="list" say={`Shopping list, ${count} ${count === 1 ? 'item' : 'items'}`} tint={color.onBrand} onPress={() => goTo('List')}>
          {count > 0 && <Count count={count} />}
        </IconButton>
      </View>
    </View>
  );
}

function Count({ count }: { count: number }) {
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
