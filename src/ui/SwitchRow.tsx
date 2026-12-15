import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { quick } from '../theme/motion';
import { useTheme } from '../theme/theme';
import { color, radius, space, touch } from '../theme/tokens';
import { Text } from './Text';

/** A labelled switch. The whole row can be pressed. */
export function SwitchRow({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (on: boolean) => void }) {
  const theme = useTheme();
  const slide = useSharedValue(on ? 1 : 0);
  useEffect(() => { slide.set(withTiming(on ? 1 : 0, quick)); }, [on, slide]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: slide.get() * 20 }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      aria-checked={on}
      onPress={() => onChange(!on)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: touch }}
    >
      <View style={{ flex: 1 }}>
        <Text strong>{label}</Text>
        {hint && <Text muted size="small">{hint}</Text>}
      </View>
      <Text muted size="small">{on ? 'On' : 'Off'}</Text>
      <View style={{ width: 50, height: 30, borderRadius: radius.pill, padding: 3, backgroundColor: on ? theme.brand : color.border }}>
        <Animated.View style={[{ width: 24, height: 24, borderRadius: 12, backgroundColor: color.surface }, knob]} />
      </View>
    </Pressable>
  );
}
