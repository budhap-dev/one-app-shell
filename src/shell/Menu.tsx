import { Pressable, ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { customerById, customers } from '../config';
import { signIn } from '../services/session';
import { useStore } from '../state/store';
import { slideIn } from '../theme/motion';
import { useTheme } from '../theme/theme';
import { color, radius, space, touch } from '../theme/tokens';
import { AppIcon } from '../ui/AppIcon';
import { Button, IconButton } from '../ui/Button';
import { Logo } from '../ui/Logo';
import { SwitchRow } from '../ui/SwitchRow';
import { Text } from '../ui/Text';
import type { IconName } from '../../customise/icons';
import { useApps } from './AppsContext';
import { groupedMenu, type MenuEntry } from './menuEntries';
import { closeMenu, goHome, goTo, goToTab } from './navigate';

function follow({ id, to }: MenuEntry) {
  closeMenu();
  if (to.kind === 'tab') goToTab(to.tab);
  else if (to.kind === 'placeholder') goTo('Placeholder', { id });
  else goTo(to.name);
}

/** `opened` goes up each time the menu opens, so the items follow each other in again. */
export function Menu({ opened = 0 }: { opened?: number }) {
  const theme = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { state, dispatch } = useStore();
  const groups = groupedMenu(useApps());
  let index = 1;
  return (
    <View accessibilityViewIsModal style={{ flex: 1, backgroundColor: color.surface }}>
      <View style={{ backgroundColor: theme.brand, paddingTop: top + space.s, paddingBottom: space.s, paddingLeft: space.l, paddingRight: space.s, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Logo tint={theme.onBrand} />
        <IconButton icon="close" say="Close menu" tint={theme.onBrand} onPress={closeMenu} />
      </View>
      <ScrollView contentContainerStyle={{ padding: space.m, paddingBottom: bottom + space.xl, gap: space.l }}>
        <Animated.View key={`top-${opened}`} entering={slideIn(0)}>
          <Row icon="home" label="For you" caption="Picks from every app" onPress={() => { closeMenu(); goHome(); }} />
        </Animated.View>
        {groups.map((group) => (
          <View key={group.title}>
            <Text heading size="small" muted style={{ paddingHorizontal: space.s, paddingBottom: space.xs }}>{group.title}</Text>
            {group.items.map((entry) => (
              <Animated.View key={`${entry.id}-${opened}`} entering={slideIn(index++)}>
                <Row icon={entry.icon} label={entry.label} caption={`From ${entry.from}`} onPress={() => follow(entry)} />
              </Animated.View>
            ))}
          </View>
        ))}
        <Row icon="person" label="Sign out" caption={`Signed in everywhere as ${customerById(state.customerId).fullName}`} onPress={() => dispatch({ type: 'start-again' })} />
        <DemoControls />
      </ScrollView>
    </View>
  );
}

function Row({ icon, label, caption, onPress }: { icon: IconName; label: string; caption: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${caption}`}
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.l, minHeight: touch + 8, paddingHorizontal: space.s, borderRadius: radius.m, backgroundColor: pressed ? color.surfaceSunken : color.clear })}
    >
      <AppIcon name={icon} tint={theme.brand} />
      <View style={{ flex: 1 }}>
        <Text strong>{label}</Text>
        <Text muted size="tiny">{caption}</Text>
      </View>
    </Pressable>
  );
}

function DemoControls() {
  const theme = useTheme();
  const { state, dispatch } = useStore();
  return (
    <View style={{ backgroundColor: color.surfaceSunken, borderRadius: radius.l, padding: space.l, gap: space.m, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.border }}>
      <View>
        <Text heading size="body">Demo controls</Text>
        <Text muted size="small">For the presenter. Customers would not see these.</Text>
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel="Customer">
        {customers.map((customer) => {
          const chosen = customer.id === state.customerId;
          return (
            <Pressable
              key={customer.id}
              accessibilityRole="radio"
              accessibilityLabel={`${customer.firstName}, ${customer.about}`}
              aria-checked={chosen}
              onPress={async () => {
                dispatch({ type: 'sign-in', id: customer.id, session: await signIn(customer.id) });
                closeMenu();
                goHome();
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: touch }}
            >
              <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: chosen ? theme.brand : color.border, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' }}>
                {chosen && <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: theme.brand }} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text strong>{customer.firstName}</Text>
                <Text muted size="small">{customer.about}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <SwitchRow label="Make websites fail" on={state.failWeb} onChange={(on) => dispatch({ type: 'set', key: 'failWeb', on })} />
      <SwitchRow label="Make recommendations fail" on={state.failPicks} onChange={(on) => dispatch({ type: 'set', key: 'failPicks', on })} />
      <Button
        label="Start again"
        icon="reload"
        kind="outline"
        onPress={() => dispatch({ type: 'start-again' })}
      />
    </View>
  );
}
