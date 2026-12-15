import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { customerById, money, products, tabTitle, type Offer } from '../../config';
import { getOffers } from '../../services/perks';
import { goTo } from '../../shell/navigate';
import { useStore } from '../../state/store';
import { useLayout } from '../../theme/layout';
import { rise } from '../../theme/motion';
import { appColour, appTint, color, radius, space, touch } from '../../theme/tokens';
import { announce } from '../../ui/announce';
import { AppIcon } from '../../ui/AppIcon';
import { Balance } from '../../ui/Balance';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { success } from '../../ui/haptics';
import { ProductPicture } from '../../ui/ProductPicture';
import { Page } from '../../ui/Screen';
import { Skeleton } from '../../ui/Skeleton';
import { Text } from '../../ui/Text';

const pair = appColour('perks');

export function PerksScreen() {
  const { state } = useStore();
  const { wide } = useLayout();
  const customer = customerById(state.customerId);
  const [loaded, setLoaded] = useState<{ for: string; offers: Offer[] }>();

  useEffect(() => {
    let current = true;
    getOffers(state.customerId).then((offers) => { if (current) setLoaded({ for: state.customerId, offers }); });
    return () => { current = false; };
  }, [state.customerId]);

  return (
    <Page>
      <View style={{ backgroundColor: pair.main, borderRadius: radius.l, padding: space.xl, gap: space.s }}>
        <Text heading size="heading" tint={pair.on}>{customer.firstName}’s {tabTitle('perks')} balance</Text>
        <Balance key={state.run} amount={state.balance} tint={pair.on} />
        <Text tint={pair.on} size="small">Money back from offers, ready to spend</Text>
      </View>
      <Text heading size="heading">Your offers</Text>
      {loaded?.for === state.customerId ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.m }}>
          {loaded.offers.map((offer, i) => (
            <Animated.View key={offer.id} entering={rise(i)} style={{ flexBasis: wide ? '45%' : '100%', flexGrow: 1 }}>
              <Ticket offer={offer} />
            </Animated.View>
          ))}
        </View>
      ) : <Skeleton label="Loading offers" blocks={[110, 110]} />}
      <Card>
        <Text heading size="heading">How it works</Text>
        {['Activate an offer here.', `Scan the item in ${tabTitle('scan')} while you shop.`, 'Finish, and the money is added to your balance.'].map((step, i) => (
          <Text key={step}>{i + 1}. {step}</Text>
        ))}
        <Button label="Show member card" icon="card" kind="outline" onPress={() => goTo('MemberCard')} />
      </Card>
    </Page>
  );
}

function Ticket({ offer }: { offer: Offer }) {
  const { state, dispatch } = useStore();
  const active = state.activeOffers.includes(offer.id);
  const name = `${money(offer.back)} ${offer.title}`;
  return (
    <View style={{ flexDirection: 'row', backgroundColor: color.surface, borderRadius: radius.l, borderWidth: 1, borderColor: color.divider, overflow: 'hidden' }}>
      <View style={{ backgroundColor: appTint('perks'), padding: space.m, justifyContent: 'center', borderRightWidth: 2, borderStyle: 'dashed', borderColor: color.border }}>
        <ProductPicture id={offer.product} size={64} />
      </View>
      <View style={{ flex: 1, padding: space.l, gap: space.s }}>
        <View>
          <Text strong size="heading">{money(offer.back)}</Text>
          <Text>{offer.title}</Text>
          <Text muted size="small">{products[offer.product].name}, {products[offer.product].detail}</Text>
        </View>
        {active ? (
          <Animated.View
            entering={ZoomIn.springify().damping(11)}
            accessible
            accessibilityLabel={`${name}, active`}
            style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: space.s, minHeight: touch, paddingHorizontal: space.l, borderRadius: radius.pill, backgroundColor: color.successSoft }}
          >
            <AppIcon name="tick" size={20} tint={color.success} />
            <Text strong tint={color.success}>Active</Text>
          </Animated.View>
        ) : (
          <Button
            label="Activate"
            say={`Activate ${name}`}
            pair={pair}
            onPress={() => {
              dispatch({ type: 'activate', offer: offer.id });
              announce(`Offer activated: ${name}`);
              success();
            }}
          />
        )}
      </View>
    </View>
  );
}
