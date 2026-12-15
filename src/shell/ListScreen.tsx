import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { money, products, tabTitle } from '../config';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';
import { color, radius, space, touch } from '../theme/tokens';
import { announce } from '../ui/announce';
import { AppIcon } from '../ui/AppIcon';
import { Button, IconButton } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProductPicture } from '../ui/ProductPicture';
import { DetailScreen } from '../ui/Screen';
import { SearchBox, SearchResults } from '../ui/Search';
import { Text } from '../ui/Text';
import { goTo } from './navigate';

export function ListScreen() {
  const theme = useTheme();
  const { state, dispatch } = useStore();
  const [text, setText] = useState('');
  const left = state.list.filter((item) => !item.done).length;
  return (
    <DetailScreen title="Shopping list">
      <SearchBox label="Add something to your list" value={text} onChange={setText} />
      <SearchResults text={text} />
      {state.list.length === 0 ? (
        <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
          <AppIcon name="list" size={48} tint={theme.brand} />
          <Text heading size="heading">Your list is empty</Text>
          <Text muted style={{ textAlign: 'center' }}>Search above, or use “Add to list” on anything you see in the app.</Text>
        </Card>
      ) : (
        <Card>
          <Text muted size="small">{left ? `${left} left to get` : 'Everything is ticked off'}</Text>
          {state.list.map(({ product: id, done }) => {
            const product = products[id];
            return (
              <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel={`${product.name}, ${money(product.price)}`}
                  aria-checked={done}
                  onPress={() => dispatch({ type: 'toggle', product: id })}
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: touch }}
                >
                  <View style={{ width: 26, height: 26, borderRadius: radius.s, borderWidth: 2, borderColor: done ? color.success : color.border, backgroundColor: done ? color.success : color.surface, alignItems: 'center', justifyContent: 'center' }}>
                    {done && <AppIcon name="tick" size={18} tint={color.surface} />}
                  </View>
                  <ProductPicture id={id} size={44} />
                  <View style={{ flex: 1 }}>
                    <Text strong={!done} muted={done} style={done && { textDecorationLine: 'line-through' }}>{product.name}</Text>
                    <Text muted size="small">{tabTitle(product.app)}, {money(product.price)}</Text>
                  </View>
                </Pressable>
                <IconButton
                  icon="remove"
                  say={`Remove ${product.name}`}
                  onPress={() => {
                    dispatch({ type: 'remove', product: id });
                    announce(`${product.name} removed`);
                  }}
                />
              </View>
            );
          })}
          {left > 0 && (
            <Button
              wide
              label={`Buy ${left === 1 ? 'it' : `these ${left}`} online`}
              icon="basket"
              kind="outline"
              onPress={() => {
                dispatch({ type: 'list-to-basket' });
                announce(`${left} ${left === 1 ? 'item' : 'items'} moved to your basket`);
                goTo('Basket');
              }}
            />
          )}
        </Card>
      )}
    </DetailScreen>
  );
}
