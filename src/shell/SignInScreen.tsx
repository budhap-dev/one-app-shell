import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { customers } from '../config';
import { signIn } from '../services/session';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';
import { readingWidth, space } from '../theme/tokens';
import { AppTile } from '../ui/AppIcon';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Loader } from '../ui/Loader';
import { Logo } from '../ui/Logo';
import { Text } from '../ui/Text';
import { useApps } from './AppsContext';

/** The only sign-in. Every tab uses the session it creates. */
export function SignInScreen() {
  const theme = useTheme();
  const { dispatch } = useStore();
  const { top, bottom } = useSafeAreaInsets();
  const apps = useApps();
  const [busy, setBusy] = useState(false);
  const names = apps.map((app) => app.title);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.brand }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: space.l, paddingTop: top + space.xl, paddingBottom: bottom + space.xl }}>
      <View style={{ width: '100%', maxWidth: readingWidth, alignSelf: 'center', gap: space.xl }}>
        <View style={{ alignSelf: 'center' }}><Logo tint={theme.onBrand} /></View>
        <Card style={{ padding: space.xl, gap: space.l }}>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            {apps.map((app) => <AppTile key={app.id} id={app.id} icon={app.icon} size={44} />)}
          </View>
          <View style={{ gap: space.xs }}>
            <Text heading size="title">Sign in once</Text>
            <Text>One account for {names.slice(0, -1).join(', ')} and {names.at(-1)}.</Text>
          </View>
          {busy ? <Loader label="Signing you in" /> : (
            <>
              {customers.map((customer) => (
                <Button
                  key={customer.id}
                  wide
                  label={`Continue as ${customer.firstName}`}
                  icon="person"
                  kind={customer === customers[0] ? 'main' : 'outline'}
                  onPress={async () => {
                    setBusy(true);
                    dispatch({ type: 'sign-in', id: customer.id, session: await signIn(customer.id) });
                  }}
                />
              ))}
              <Text muted size="small">These are made-up customers, so there is no password. The finished app would open your own sign-in page here.</Text>
            </>
          )}
        </Card>
      </View>
    </ScrollView>
  );
}
