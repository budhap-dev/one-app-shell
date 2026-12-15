import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { customerById, money, offers, products, tabTitle, type Pick } from '../config';
import { getRecommendations, type Recommendations } from '../services/recommendations';
import { goTo, goToTab } from '../shell/navigate';
import { useStore } from '../state/store';
import { useLayout } from '../theme/layout';
import { rise } from '../theme/motion';
import { useTheme } from '../theme/theme';
import { appColour, radius, space, touch } from '../theme/tokens';
import { AddToList } from '../ui/AddToList';
import { announce } from '../ui/announce';
import { AppIcon } from '../ui/AppIcon';
import { planSvg } from '../ui/art';
import { Balance } from '../ui/Balance';
import { Button, IconButton } from '../ui/Button';
import { Card } from '../ui/Card';
import { tap } from '../ui/haptics';
import { ProductPicture } from '../ui/ProductPicture';
import { Scatter } from '../ui/Scatter';
import { Page } from '../ui/Screen';
import { Sheet } from '../ui/Sheet';
import { Skeleton } from '../ui/Skeleton';
import { Text } from '../ui/Text';

export function ForYouScreen() {
  const { state } = useStore();
  const { wide, columns } = useLayout();
  const { customerId, personal, failPicks, run } = state;
  const customer = customerById(customerId);
  const request = `${customerId} ${personal} ${failPicks} ${run}`;
  const [loaded, setLoaded] = useState<{ request: string; picks: Recommendations }>();
  const [why, setWhy] = useState(false);

  useEffect(() => {
    let current = true;
    getRecommendations(customerId, { consent: personal, simulateFailure: failPicks })
      .then((picks) => { if (current) setLoaded({ request, picks }); });
    return () => { current = false; };
  }, [customerId, failPicks, personal, request]);

  const recommendations = loaded?.request === request ? loaded.picks : undefined;
  return (
    <Page>
      {state.storeMode && <InStore />}
      <ThemeBanner />
      <View>
        <Text muted>Hello {customer.firstName}</Text>
        <Text heading size="title">{recommendations?.plan ?? 'Finding your picks'}</Text>
      </View>
      {recommendations ? (
        <>
          <Animated.View entering={rise(0)} aria-hidden importantForAccessibility="no-hide-descendants" style={{ height: wide ? 200 : 140, borderRadius: radius.l, overflow: 'hidden' }}>
            <SvgXml xml={planSvg(recommendations.picture)} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />
          </Animated.View>
          <Button label="Why am I seeing this?" icon="info" kind="outline" onPress={() => setWhy(true)} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.m }}>
            {recommendations.picks.map((pick, i) => (
              <Animated.View key={`${request} ${pick.product}`} entering={rise(i + 1)} style={{ flexBasis: columns === 4 ? '22%' : columns === 2 ? '45%' : '100%', flexGrow: 1 }}>
                <PickCard pick={pick} upright={wide} />
              </Animated.View>
            ))}
          </View>
        </>
      ) : <Skeleton label="Loading your picks" />}
      <PerksCard />
      <Sheet open={why} title="Why am I seeing this?" onClose={() => setWhy(false)}>
        {recommendations?.because.length ? (
          <>
            <Text>These picks come from what you did in your apps:</Text>
            {recommendations.because.map((reason) => (
              <View key={reason.text} style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
                <AppLabel id={reason.from} />
                <Text style={{ flex: 1 }}>{reason.text}</Text>
              </View>
            ))}
          </>
        ) : (
          <Text>These are popular with everyone this week. They don’t use anything about you.</Text>
        )}
        <Button label="Change personalisation" icon="privacy" kind="outline" onPress={() => { setWhy(false); goTo('Privacy'); }} />
      </Sheet>
    </Page>
  );
}

function AppLabel({ id }: { id: string }) {
  const pair = appColour(id);
  return (
    <View style={{ backgroundColor: pair.main, borderRadius: radius.s, paddingHorizontal: space.s, paddingVertical: 2, alignSelf: 'flex-start' }}>
      <Text strong size="tiny" tint={pair.on}>{tabTitle(id)}</Text>
    </View>
  );
}

function PickCard({ pick, upright }: { pick: Pick; upright: boolean }) {
  const { dispatch } = useStore();
  const product = products[pick.product];
  return (
    <Card style={{ flex: 1, justifyContent: 'space-between' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, ${money(product.price)}. ${pick.reason}. Open ${tabTitle(product.app)}`}
        onPress={() => goToTab(product.app)}
        style={{ flexDirection: upright ? 'column' : 'row', gap: space.l, minHeight: touch }}
      >
        <ProductPicture id={product.id} size={96} />
        <View style={{ flex: upright ? undefined : 1, gap: space.xs }}>
          <AppLabel id={product.app} />
          <Text strong>{product.name}</Text>
          <Text strong>{money(product.price)} <Text muted size="small">{product.detail}</Text></Text>
          <Text muted size="small">{pick.reason}</Text>
        </View>
      </Pressable>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.s }}>
        <AddToList product={product.id} />
        <IconButton
          icon="basket"
          say={`Add ${product.name} to basket`}
          onPress={() => {
            dispatch({ type: 'basket', product: product.id, by: 1 });
            announce(`${product.name} added to your basket`);
            tap();
          }}
        />
      </View>
    </Card>
  );
}

function PerksCard() {
  const { state } = useStore();
  const pair = appColour('perks');
  const offer = offers[customerById(state.customerId).offers[0]];
  const active = offer && state.activeOffers.includes(offer.id);
  return (
    <View style={{ backgroundColor: pair.main, borderRadius: radius.l, padding: space.xl, gap: space.m }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: space.m }}>
        <View>
          <Text tint={pair.on} size="small">{tabTitle('perks')} balance</Text>
          <Balance key={state.run} amount={state.balance} tint={pair.on} />
        </View>
        {offer && (
          <View style={{ flexShrink: 1 }}>
            <Text tint={pair.on} size="small">{active ? 'Offer active' : 'An offer for you'}</Text>
            <Text strong tint={pair.on} size="heading">{money(offer.back)} {offer.title}</Text>
          </View>
        )}
      </View>
      <Button label={`Open ${tabTitle('perks')}`} icon="perks" kind="outline" onPress={() => goToTab('perks')} />
    </View>
  );
}

/** The theme's own greeting. Everyday has none. */
function ThemeBanner() {
  const theme = useTheme();
  if (!theme.line) return null;
  return (
    <View style={{ backgroundColor: theme.brand, borderRadius: radius.l, overflow: 'hidden', padding: space.l, flexDirection: 'row', alignItems: 'center', gap: space.m }}>
      <Scatter icon={theme.icon} tint={theme.highlight} />
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.highlight, alignItems: 'center', justifyContent: 'center' }}>
        <AppIcon name={theme.icon} size={28} tint={theme.onHighlight} />
      </View>
      <View style={{ flex: 1 }}>
        <Text strong size="heading" tint={theme.onBrand}>{theme.name}</Text>
        <Text tint={theme.onBrand}>{theme.line}</Text>
      </View>
    </View>
  );
}

/** Store mode, from What's next: the things a customer needs in the aisle, first. */
function InStore() {
  const theme = useTheme();
  const { state, dispatch } = useStore();
  const left = state.list.filter((item) => !item.done).length;
  return (
    <Card style={{ backgroundColor: theme.highlight }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <AppIcon name="store" tint={theme.onHighlight} />
        <Text heading size="heading" tint={theme.onHighlight} style={{ flex: 1 }}>You’re in store</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
        <Button label={tabTitle('scan')} icon="scan" onPress={() => goToTab('scan')} />
        <Button label={`List, ${left} left`} icon="list" onPress={() => goTo('List')} />
        <Button label="Member card" icon="card" onPress={() => goTo('MemberCard')} />
        <Button label="Leave store mode" kind="outline" onPress={() => dispatch({ type: 'set', key: 'storeMode', on: false })} />
      </View>
    </Card>
  );
}
