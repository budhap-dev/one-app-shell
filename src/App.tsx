import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { fontFiles } from '../customise/fonts';
import { miniApps } from './miniapps/registry';
import type { MiniApp } from './miniapps/types';
import { AppsContext } from './shell/AppsContext';
import { Launch } from './shell/Launch';
import { Shell } from './shell/Shell';
import { SignInScreen } from './shell/SignInScreen';
import { StoreProvider, useStore } from './state/store';
import { color } from './theme/tokens';
import { LiveRegion } from './ui/announce';

export default function App({ apps = miniApps }: { apps?: MiniApp[] }) {
  // If a font fails to load, carry on with the phone's own font.
  const [loaded, error] = useFonts({ ...MaterialCommunityIcons.font, ...fontFiles });
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: color.brand }} />;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppsContext.Provider value={apps}>
          <StoreProvider>
            <StatusBar style="light" />
            <SignedIn />
            <Launch />
            <LiveRegion />
          </StoreProvider>
        </AppsContext.Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Nothing in the app opens until there is a session for it to use. */
function SignedIn() {
  const { state } = useStore();
  return state.session ? <Shell /> : <SignInScreen />;
}
