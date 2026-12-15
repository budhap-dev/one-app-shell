import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { customerById, inStore, money, offers, products, tabTitle } from '../../config';
import { suggestNext, type Suggestion as Found } from '../../services/inStore';
import { useStore } from '../../state/store';
import { rise } from '../../theme/motion';
import { useTheme } from '../../theme/theme';
import { color, space } from '../../theme/tokens';
import { AddToList } from '../../ui/AddToList';
import { AppIcon } from '../../ui/AppIcon';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { ProductPicture } from '../../ui/ProductPicture';
import { Text } from '../../ui/Text';

/** One suggestion at a time, with where to find it. Shows nothing when there is nothing useful to say. */
export function Suggestion() {
  const theme = useTheme();
  const { state, dispatch } = useStore();
  const { lastScanned, trolley, list, notNow } = state;
  const [found, setFound] = useState<Found>();

  useEffect(() => {
    let current = true;
    suggestNext({ lastScanned, trolley, list, notNow }).then((next) => { if (current) setFound(next); });
    return () => { current = false; };
  }, [lastScanned, trolley, list, notNow]);

  // The last answer can be out of date for a moment, while the next one is on its way.
  if (!found || !lastScanned || trolley[found.product] || notNow.includes(found.product)) return null;
  const product = products[found.product];
  const offer = customerById(state.customerId).offers.map((id) => offers[id]).find((o) => o.product === product.id);
  const active = offer && state.activeOffers.includes(offer.id);
  return (
    <Animated.View key={product.id} entering={rise(0)}>
      <Card>
        <Text heading size="body">{found.reason}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
          <ProductPicture id={product.id} size={72} />
          <View style={{ flex: 1 }}>
            <Text strong>{product.name}</Text>
            <Text>{money(product.price)}</Text>
            {offer && <Text strong size="small" tint={color.success}>{money(offer.back)} back, {active ? 'offer active' : `with an offer in ${tabTitle('perks')}`}</Text>}
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
          <AppIcon name="place" tint={theme.brand} />
          <View style={{ flex: 1 }}>
            <Text strong>{found.aisle}</Text>
            <Text muted size="small">In stock at {inStore.store}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
          <AddToList product={product.id} />
          <Button label="Not now" say={`Not now, ${product.name}`} kind="outline" onPress={() => dispatch({ type: 'not-now', product: product.id })} />
        </View>
      </Card>
    </Animated.View>
  );
}
