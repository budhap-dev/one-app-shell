import { useDrawerStatus } from '@react-navigation/drawer';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef } from 'react';
import { Pressable, View, type HostInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appName, customerById } from '../config';
import { countOf } from '../state/logic';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';
import { space, touch } from '../theme/tokens';
import { focusOn } from '../ui/announce';
import { IconButton } from '../ui/Button';
import { Count } from '../ui/Count';
import { Logo } from '../ui/Logo';
import { Scatter } from '../ui/Scatter';
import { Text } from '../ui/Text';
import { goHome, goTo, openMenu } from './navigate';

export function Header() {
  const theme = useTheme();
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
  const buying = countOf(state.basket);
  const { fullName, firstName } = customerById(state.customerId);
  const initials = fullName.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase();
  return (
    <View style={{ paddingTop: top, backgroundColor: theme.brand }}>
      {theme.line && <Scatter icon={theme.icon} tint={theme.highlight} />}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xs, minHeight: 60, gap: space.xs }}>
        <IconButton ref={menuButton} icon="menu" say="Menu" tint={theme.onBrand} aria-expanded={open} onPress={openMenu} />
        <Pressable accessibilityRole="button" accessibilityLabel={`${appName}, For you`} onPress={goHome} style={{ flex: 1, minHeight: touch, justifyContent: 'center' }}>
          <Logo tint={theme.onBrand} />
        </Pressable>
        <View accessible accessibilityLabel={`Signed in as ${firstName}`} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: theme.highlight, alignItems: 'center', justifyContent: 'center' }}>
          <Text strong size="small" tint={theme.onHighlight} allowFontScaling={false}>{initials}</Text>
        </View>
        <IconButton icon="list" say={`Shopping list, ${count} ${count === 1 ? 'item' : 'items'}`} tint={theme.onBrand} onPress={() => goTo('List')}>
          {count > 0 && <Count count={count} />}
        </IconButton>
        <IconButton icon="basket" say={`Your basket, ${buying} ${buying === 1 ? 'item' : 'items'}`} tint={theme.onBrand} onPress={() => goTo('Basket')}>
          {buying > 0 && <Count count={buying} />}
        </IconButton>
      </View>
    </View>
  );
}
