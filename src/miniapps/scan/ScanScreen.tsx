import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { money, products, tabTitle } from '../../config';
import { lookUp } from '../../services/scan';
import { goToTab } from '../../shell/navigate';
import { moneyEarned, nextToScan, offersInTrolley, trolleyTotal } from '../../state/logic';
import { useStore } from '../../state/store';
import { rise } from '../../theme/motion';
import { appColour, color, radius, space, touch } from '../../theme/tokens';
import { announce } from '../../ui/announce';
import { AppIcon } from '../../ui/AppIcon';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { success, tap } from '../../ui/haptics';
import { ProductPicture } from '../../ui/ProductPicture';
import { Page } from '../../ui/Screen';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { Suggestion } from './Suggestion';
import { Viewfinder } from './Viewfinder';

const pair = appColour('scan');

export function ScanScreen() {
  const { state, dispatch } = useStore();
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const lines = Object.entries(state.trolley);
  const scans = lines.reduce((sum, [, count]) => sum + count, 0);
  const applied = offersInTrolley(state);
  const next = nextToScan(state);

  const scan = async (id: string) => {
    setPicking(false);
    setBusy(true);
    const product = await lookUp(id);
    setBusy(false);
    if (!product) return announce('That item was not found. Try another.');
    dispatch({ type: 'scan', product: id });
    const listed = state.list.some((item) => item.product === id && !item.done);
    announce(`${product.name} scanned, ${money(product.price)}${listed ? '. Ticked off your list' : ''}`);
    tap();
  };

  if (state.receipt) {
    const { total, earned, items } = state.receipt;
    return (
      <Page reading>
        <Animated.View entering={rise(0)}>
          <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
            <View style={{ backgroundColor: color.successSoft, borderRadius: radius.pill, padding: space.l }}>
              <AppIcon name="tick" size={40} tint={color.success} />
            </View>
            <Text heading size="title">All done</Text>
            <Text>{items} {items === 1 ? 'item' : 'items'}, {money(total)} in total</Text>
            <Text strong size="heading" tint={color.success}>{money(earned)} earned</Text>
            <Text muted style={{ textAlign: 'center' }}>
              {earned ? `Added to your ${tabTitle('perks')} balance, now ${money(state.balance)}.` : `Activate an offer in ${tabTitle('perks')} to earn money back next time.`}
            </Text>
            <Button wide label={`See it in ${tabTitle('perks')}`} icon="perks" onPress={() => goToTab('perks')} />
            <Button wide label="New shop" kind="outline" onPress={() => dispatch({ type: 'new-shop' })} />
          </Card>
        </Animated.View>
      </Page>
    );
  }

  return (
    <Page reading>
      <Text heading size="heading">Scan as you shop</Text>
      <Viewfinder product={state.lastScanned ?? next} count={scans} />
      <Button wide label="Scan an item" icon="scan" pair={pair} disabled={busy} onPress={() => scan(next)} />
      <Button wide label="Choose an item instead" kind="outline" disabled={busy} onPress={() => setPicking(true)} />
      <Suggestion />
      <Card>
        <Text heading size="heading">Your trolley</Text>
        {!lines.length && <Text muted>Nothing here yet. Scan your first item to begin.</Text>}
        {lines.map(([id, count]) => {
          const product = products[id];
          const offer = applied.find((o) => o.product === id);
          return (
            <Animated.View key={id} entering={rise(0)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
              <ProductPicture id={id} size={52} />
              <View style={{ flex: 1 }}>
                <Text strong>{product.name}</Text>
                <Text muted size="small">{count} × {money(product.price)}</Text>
                {offer && <Text strong size="small" tint={color.success}>Offer applied: {money(offer.back)} back</Text>}
              </View>
              <Text strong>{money(trolleyTotal({ [id]: count }))}</Text>
            </Animated.View>
          );
        })}
        {lines.length > 0 && (
          <>
            <View style={{ borderTopWidth: 1, borderColor: color.divider, paddingTop: space.m, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <Text strong size="heading">Total {money(trolleyTotal(state.trolley))}</Text>
              {applied.length > 0 && <Text strong tint={color.success}>{money(moneyEarned(state))} to earn</Text>}
            </View>
            <Button
              wide
              label="Finish"
              onPress={() => {
                const earned = moneyEarned(state);
                dispatch({ type: 'finish' });
                announce(`Shop finished. ${money(earned)} earned. New balance ${money(state.balance + earned)}`);
                success();
              }}
            />
          </>
        )}
      </Card>
      <Sheet open={picking} title="Choose an item" onClose={() => setPicking(false)}>
        {Object.values(products).map((product) => (
          <Pressable
            key={product.id}
            accessibilityRole="button"
            accessibilityLabel={`Scan ${product.name}, ${money(product.price)}`}
            onPress={() => scan(product.id)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: touch }}
          >
            <ProductPicture id={product.id} size={44} />
            <Text style={{ flex: 1 }}>{product.name}</Text>
            <Text strong>{money(product.price)}</Text>
          </Pressable>
        ))}
      </Sheet>
    </Page>
  );
}
