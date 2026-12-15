import type { ReactNode, Ref } from 'react';
import { Pressable, type HostInstance, type PressableProps } from 'react-native';
import type { IconName } from '../../customise/icons';
import { useTheme } from '../theme/theme';
import { color, radius, space, touch, type Pair } from '../theme/tokens';
import { AppIcon } from './AppIcon';
import { Text } from './Text';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** What a screen reader says, when it needs more than the visible words. */
  say?: string;
  icon?: IconName;
  kind?: 'main' | 'outline';
  pair?: Pair;
  wide?: boolean;
};

export function Button({ label, say, icon, kind = 'main', pair, wide, disabled, ...rest }: ButtonProps) {
  const theme = useTheme();
  const fill = pair ?? { main: theme.action, on: theme.onAction };
  const text = kind === 'main' ? fill.on : color.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={say ?? label}
      disabled={disabled}
      aria-disabled={!!disabled}
      {...rest}
      style={({ pressed }) => ({
        minHeight: touch,
        paddingHorizontal: space.l,
        paddingVertical: space.s,
        borderRadius: radius.pill,
        alignSelf: wide ? 'stretch' : 'flex-start',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: space.s,
        backgroundColor: kind === 'main' ? fill.main : color.surface,
        borderWidth: kind === 'main' ? 0 : 1.5,
        borderColor: color.border,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {icon && <AppIcon name={icon} size={20} tint={text} />}
      <Text strong tint={text} style={{ flexShrink: 1, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

type IconButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  icon: IconName;
  say: string;
  tint?: string;
  children?: ReactNode;
  ref?: Ref<HostInstance>;
};

export function IconButton({ icon, say, tint = color.text, children, ...rest }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={say}
      {...rest}
      style={({ pressed }) => ({ minWidth: touch, minHeight: touch, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
    >
      <AppIcon name={icon} tint={tint} />
      {children}
    </Pressable>
  );
}
