// Moving around, from anywhere in the app.
import { createNavigationContainerRef, DrawerActions, StackActions } from '@react-navigation/native';

type ScreenParams = {
  List: undefined;
  Basket: undefined;
  MemberCard: undefined;
  Privacy: undefined;
  Theme: undefined;
  Next: undefined;
  Idea: { id: string };
  Placeholder: { id: string };
};
export type StackParams = ScreenParams & { Tabs: { screen?: string } | undefined };

export const forYou = 'foryou';
export const navigation = createNavigationContainerRef();

const when = (act: () => void) => { if (navigation.isReady()) act(); };

export const goTo = <N extends keyof ScreenParams>(name: N, ...[params]: undefined extends ScreenParams[N] ? [] : [ScreenParams[N]]) =>
  when(() => navigation.dispatch(StackActions.push(name, params)));
export const goToTab = (id: string) => when(() => navigation.dispatch(StackActions.popTo('Tabs', { screen: id })));
export const goHome = () => goToTab(forYou);
export const goBack = () => when(() => { if (navigation.canGoBack()) navigation.goBack(); });
export const openMenu = () => when(() => navigation.dispatch(DrawerActions.openDrawer()));
export const closeMenu = () => when(() => navigation.dispatch(DrawerActions.closeDrawer()));
