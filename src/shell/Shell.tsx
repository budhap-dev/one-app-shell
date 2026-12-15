import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator, useDrawerProgress, useDrawerStatus } from '@react-navigation/drawer';
import { DefaultTheme, NavigationContainer, type RouteProp } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { appName } from '../config';
import { ForYouScreen } from '../foryou/ForYouScreen';
import { IdeaScreen } from '../next/IdeaScreen';
import { NextScreen } from '../next/NextScreen';
import { useLayout } from '../theme/layout';
import { steady } from '../theme/motion';
import { useTheme } from '../theme/theme';
import { color } from '../theme/tokens';
import { Hideable } from '../ui/Hideable';
import { PlaceholderScreen } from '../ui/PlaceholderScreen';
import { useApps } from './AppsContext';
import { BasketScreen } from './BasketScreen';
import { Header } from './Header';
import { ListScreen } from './ListScreen';
import { MemberCardScreen } from './MemberCardScreen';
import { Menu } from './Menu';
import { menuEntries } from './menuEntries';
import { forYou, navigation, type StackParams } from './navigate';
import { PrivacyScreen } from './PrivacyScreen';
import { TabBar } from './TabBar';
import { ThemeScreen } from './ThemeScreen';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator<StackParams>();
const Tab = createBottomTabNavigator();

export function Shell() {
  const { width } = useWindowDimensions();
  const theme = useTheme();
  const colors = { ...DefaultTheme.colors, primary: theme.brand, background: color.page, card: color.surface, text: color.text, border: color.divider };
  return (
    <NavigationContainer ref={navigation} theme={{ ...DefaultTheme, colors }} documentTitle={{ formatter: () => appName }}>
      <Drawer.Navigator
        drawerContent={() => <MenuWhenOpen />}
        screenOptions={{ headerShown: false, drawerType: 'front', overlayColor: color.scrim, drawerStyle: { width: Math.min(360, width * 0.88) } }}
      >
        <Drawer.Screen name="Main" component={Main} />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}

function MenuWhenOpen() {
  const open = useDrawerStatus() === 'open';
  const [opened, setOpened] = useState(0);
  const [was, setWas] = useState(open);
  if (was !== open) {
    setWas(open);
    if (open) setOpened(opened + 1);
  }
  return <Hideable hidden={!open}><Menu opened={opened} /></Hideable>;
}

/** Everything behind the menu. It shrinks a little, and screen readers skip it, while the menu is open. */
function Main() {
  const theme = useTheme();
  const open = useDrawerStatus() === 'open';
  const progress = useDrawerProgress();
  const still = useReducedMotion();
  const shrink = useAnimatedStyle(() => ({ transform: [{ scale: still ? 1 : interpolate(progress.get(), [0, 1], [1, 0.95]) }] }));
  return (
    <Hideable hidden={open} style={{ backgroundColor: theme.brand }}>
      <Animated.View style={[{ flex: 1 }, shrink]}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: still ? 'fade' : 'default' }}>
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen name="List" component={ListScreen} />
          <Stack.Screen name="Basket" component={BasketScreen} />
          <Stack.Screen name="MemberCard" component={MemberCardScreen} />
          <Stack.Screen name="Privacy" component={PrivacyScreen} />
          <Stack.Screen name="Theme" component={ThemeScreen} />
          <Stack.Screen name="Next" component={NextScreen} />
          <Stack.Screen name="Idea" component={IdeaScreen} />
          <Stack.Screen name="Placeholder" component={Placeholder} />
        </Stack.Navigator>
      </Animated.View>
    </Hideable>
  );
}

function Placeholder({ route }: { route: RouteProp<StackParams, 'Placeholder'> }) {
  const entry = menuEntries(useApps()).find((item) => item.id === route.params.id);
  if (entry?.to.kind !== 'placeholder') return null;
  return <PlaceholderScreen title={entry.label} icon={entry.icon} from={entry.from} about={entry.to.about} samples={entry.to.samples} />;
}

function Tabs() {
  const theme = useTheme();
  const apps = useApps();
  const { wide } = useLayout();
  const [current, setCurrent] = useState(forYou);
  return (
    <View style={{ flex: 1 }}>
      <Header />
      <AccentStrip to={apps.find((app) => app.id === current)?.colour.main ?? theme.highlight} />
      <Tab.Navigator
        tabBar={(props) => <TabBar {...props} />}
        backBehavior="initialRoute"
        initialRouteName={forYou}
        screenOptions={{ headerShown: false, tabBarPosition: wide ? 'left' : 'bottom' }}
        screenListeners={{ state: ({ data }) => setCurrent(data.state.routes[data.state.index].name) }}
      >
        <Tab.Screen name={forYou} component={ForYouScreen} />
        {apps.map((app) => <Tab.Screen key={app.id} name={app.id} component={app.Screen} />)}
      </Tab.Navigator>
    </View>
  );
}

/** A thin line under the header that fades to the open tab's colour. */
function AccentStrip({ to }: { to: string }) {
  const [colours, setColours] = useState({ from: to, to });
  if (colours.to !== to) setColours({ from: colours.to, to });
  const part = useSharedValue(1);
  useEffect(() => {
    part.set(0);
    part.set(withTiming(1, steady));
  }, [part, to]);
  const fade = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(part.get(), [0, 1], [colours.from, colours.to]) }));
  return <Animated.View style={[{ height: 5 }, fade]} />;
}
