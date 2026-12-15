import { useEffect, useRef, type ReactNode } from 'react';
import { Platform, View, type HostInstance, type ViewStyle } from 'react-native';

/** While `hidden`, keeps screen readers and keyboard focus out of its children, without removing them from view. */
export function Hideable({ hidden, style, children }: { hidden: boolean; style?: ViewStyle; children: ReactNode }) {
  const view = useRef<HostInstance>(null);
  useEffect(() => {
    if (Platform.OS === 'web' && view.current) (view.current as unknown as HTMLElement).inert = hidden;
  }, [hidden]);
  return (
    <View ref={view} aria-hidden={hidden} importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'} style={[{ flex: 1 }, style]}>
      {children}
    </View>
  );
}
