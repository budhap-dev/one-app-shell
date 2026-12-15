import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { goBack } from '../shell/navigate';
import { useTheme } from '../theme/theme';
import { color, contentWidth, readingWidth, space } from '../theme/tokens';
import { IconButton } from './Button';
import { Text } from './Text';

/** A scrolling page inside a tab. */
export function Page({ children, reading }: { children: ReactNode; reading?: boolean }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.page }} contentContainerStyle={{ paddingBottom: space.xxl }}>
      <View style={{ width: '100%', maxWidth: reading ? readingWidth : contentWidth, alignSelf: 'center', padding: space.l, gap: space.l }}>
        {children}
      </View>
    </ScrollView>
  );
}

/** A page opened from the menu, with its title and a back button. */
export function DetailScreen({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: color.page, paddingBottom: bottom }}>
      <View style={{ paddingTop: top, backgroundColor: theme.brand }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: space.xs, paddingRight: space.l }}>
          <IconButton icon="back" say="Back" tint={theme.onBrand} onPress={goBack} />
          <Text heading size="heading" tint={theme.onBrand} style={{ flex: 1 }}>{title}</Text>
        </View>
      </View>
      <Page reading>{children}</Page>
    </View>
  );
}
