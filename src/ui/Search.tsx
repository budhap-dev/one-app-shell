import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { money, tabTitle } from '../config';
import { searchAll } from '../services/search';
import { useTheme } from '../theme/theme';
import { color, radius, space, touch, type } from '../theme/tokens';
import { AddToList } from './AddToList';
import { AppIcon } from './AppIcon';
import { Card } from './Card';
import { ProductPicture } from './ProductPicture';
import { Text } from './Text';

export function SearchBox({ label, value, onChange }: { label: string; value: string; onChange: (text: string) => void }) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, backgroundColor: color.surface, borderWidth: 2, borderColor: focused ? theme.brand : color.border, borderRadius: radius.pill, paddingHorizontal: space.l }}>
      <AppIcon name="search" tint={color.textMuted} />
      <TextInput
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={color.textMuted}
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoCorrect={false}
        returnKeyType="search"
        style={{ flex: 1, minHeight: touch, color: color.text, fontSize: type.body.fontSize, outlineWidth: 0 }}
      />
    </View>
  );
}

export function SearchResults({ text }: { text: string }) {
  const found = searchAll(text);
  if (!text.trim()) return null;
  if (!found.length) return <Text muted>Nothing matches “{text.trim()}”. Try a shorter word.</Text>;
  return (
    <>
      <Text muted size="small" aria-live="polite">{found.length} {found.length === 1 ? 'result' : 'results'}</Text>
      {found.map((product) => (
        <Card key={product.id} style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
          <ProductPicture id={product.id} size={56} />
          <View style={{ flex: 1, minWidth: 130 }}>
            <Text strong>{product.name}</Text>
            <Text muted size="small">{tabTitle(product.app)}, {money(product.price)}</Text>
          </View>
          <AddToList product={product.id} />
        </Card>
      ))}
    </>
  );
}
