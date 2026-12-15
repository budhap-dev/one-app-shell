import { View } from 'react-native';
import { money, products, tabs, tabTitle } from '../config';
import { basketFor, countOf, trolleyTotal } from '../state/logic';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';
import { color, space } from '../theme/tokens';
import { announce } from '../ui/announce';
import { AppIcon, AppTile } from '../ui/AppIcon';
import { Button, IconButton } from '../ui/Button';
import { Card } from '../ui/Card';
import { success } from '../ui/haptics';
import { ProductPicture } from '../ui/ProductPicture';
import { DetailScreen } from '../ui/Screen';
import { Text } from '../ui/Text';
import { useApps } from './AppsContext';
import { goToTab } from './navigate';

const items = (count: number) => `${count} ${count === 1 ? 'item' : 'items'}`;

/** Everything the customer is buying, on one screen. Each shop still takes its own order. */
export function BasketScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const shops = useApps().filter((app) => countOf(basketFor(state, app.id)) || state.ordered[app.id]);
  const open = shops.filter((app) => countOf(basketFor(state, app.id)));
  const scanned = countOf(state.trolley);
  return (
    <DetailScreen title="Your basket">
      {open.length > 0 && (
        <View>
          <Text heading size="heading">{items(countOf(state.basket))}, {money(trolleyTotal(state.basket))}</Text>
          <Text muted>{open.length === 1 ? `One order, from ${open[0].title}` : `${open.length} orders, from ${open.map((app) => app.title).join(' and ')}`}</Text>
        </View>
      )}
      {shops.map((app) => <ShopBasket key={app.id} id={app.id} />)}
      {!shops.length && (
        <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
          <AppIcon name="basket" size={48} tint={theme.brand} />
          <Text heading size="heading">Your basket is empty</Text>
          <Text muted style={{ textAlign: 'center' }}>Add things from For you, or move your shopping list here.</Text>
        </Card>
      )}
      {scanned > 0 && !state.receipt && (
        <Card>
          <ShopHeading id="scan" caption="Already in your trolley. Pay in store" />
          <Text strong>{items(scanned)}, {money(trolleyTotal(state.trolley))}</Text>
          <Text muted size="small">Kept apart from your online orders, so nothing is paid for twice.</Text>
          <Button label={`Open ${tabTitle('scan')}`} icon="scan" kind="outline" onPress={() => goToTab('scan')} />
        </Card>
      )}
    </DetailScreen>
  );
}

function ShopHeading({ id, caption }: { id: string; caption?: string }) {
  const app = useApps().find((one) => one.id === id);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
      {app && <AppTile id={id} icon={app.icon} size={40} />}
      <View style={{ flex: 1 }}>
        <Text heading size="heading">{tabTitle(id)}</Text>
        {caption && <Text muted size="small">{caption}</Text>}
      </View>
    </View>
  );
}

function ShopBasket({ id }: { id: string }) {
  const { state, dispatch } = useStore();
  const basket = basketFor(state, id);
  const title = tabTitle(id);
  const total = trolleyTotal(basket);
  const arrives = tabs[id]?.arrives;
  if (!countOf(basket)) {
    return (
      <Card>
        <ShopHeading id={id} caption={arrives} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
          <AppIcon name="tick" tint={color.success} />
          <Text strong tint={color.success} style={{ flex: 1 }}>Order placed, {money(state.ordered[id])}</Text>
        </View>
      </Card>
    );
  }
  return (
    <Card>
      <ShopHeading id={id} caption={arrives} />
      {Object.entries(basket).map(([productId, count]) => {
        const product = products[productId];
        const change = (by: 1 | -1) => {
          dispatch({ type: 'basket', product: productId, by });
          announce(count + by ? `${product.name}, ${count + by} in your basket` : `${product.name} removed`);
        };
        return (
          <View key={productId} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
            <ProductPicture id={productId} size={44} />
            <View style={{ flex: 1 }}>
              <Text strong>{product.name}</Text>
              <Text muted size="small">{money(product.price)}</Text>
            </View>
            <IconButton icon={count === 1 ? 'remove' : 'less'} say={count === 1 ? `Remove ${product.name}` : `One fewer ${product.name}`} onPress={() => change(-1)} />
            <Text strong accessibilityLabel={`${count} in your basket`}>{count}</Text>
            <IconButton icon="add" say={`One more ${product.name}`} onPress={() => change(1)} />
          </View>
        );
      })}
      <View style={{ borderTopWidth: 1, borderColor: color.divider, paddingTop: space.m }}>
        <Text strong size="heading">{title} total {money(total)}</Text>
      </View>
      <Button
        wide
        label={`Check out with ${title}`}
        onPress={() => {
          dispatch({ type: 'check-out', app: id });
          announce(`Order placed with ${title}, ${money(total)}`);
          success();
        }}
      />
    </Card>
  );
}
