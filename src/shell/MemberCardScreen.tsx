import { View } from 'react-native';
import { appName, customerById, money } from '../config';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';
import { color, radius, space } from '../theme/tokens';
import { Logo } from '../ui/Logo';
import { DetailScreen } from '../ui/Screen';
import { Text } from '../ui/Text';

/** Bars made from the digits. They look right but mean nothing to a real scanner. */
function Barcode({ number }: { number: string }) {
  const bars = [...number.replace(/\D/g, '')].flatMap((digit) => [1 + (Number(digit) % 3), 1, 1 + ((Number(digit) * 7 + 1) % 4), 2]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Made-up barcode" style={{ flexDirection: 'row', height: 120, alignSelf: 'stretch' }}>
      {bars.map((width, i) => <View key={i} style={{ flex: width, backgroundColor: i % 2 ? color.surface : color.text }} />)}
    </View>
  );
}

export function MemberCardScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const customer = customerById(state.customerId);
  return (
    <DetailScreen title="Member card">
      <View style={{ borderRadius: radius.l, overflow: 'hidden', backgroundColor: color.surface, borderWidth: 1, borderColor: color.divider }}>
        <View style={{ backgroundColor: theme.brand, padding: space.xl, gap: space.l }}>
          <Logo tint={theme.onBrand} />
          <View>
            <Text strong size="title" tint={theme.onBrand}>{customer.fullName}</Text>
            <Text tint={theme.onBrand}>{money(state.balance)} to spend</Text>
          </View>
        </View>
        <View style={{ padding: space.xl, gap: space.m, alignItems: 'center' }}>
          <Barcode number={customer.memberNumber} />
          <Text strong>{customer.memberNumber}</Text>
        </View>
      </View>
      <Text muted style={{ textAlign: 'center' }}>One card for everything in {appName}. Show it at the till.</Text>
    </DetailScreen>
  );
}
