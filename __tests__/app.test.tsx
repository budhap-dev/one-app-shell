import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
import { Dimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { WebView } from 'react-native-webview';
import { customers, inStore, money, offers, popular, products, tabTitle } from '../src/config';
import App from '../src/App';
import { bundledAddress } from '../src/miniapps/web/messages';
import { miniApps } from '../src/miniapps/registry';
import type { MiniApp } from '../src/miniapps/types';
import { AppsContext } from '../src/shell/AppsContext';
import { Menu } from '../src/shell/Menu';
import { StoreProvider } from '../src/state/store';
import { themes } from '../src/theme/themes';

jest.mock('@expo/vector-icons', () => ({ MaterialCommunityIcons: Object.assign(() => null, { font: {} }) }));

jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, default: actual.default, useReducedMotion: jest.fn() };
});

const [first, ...others] = customers;
const offer = offers[first.offers[0]];
const product = products[offer.product];

const press = async (element: Parameters<typeof fireEvent.press>[0]) => { await fireEvent.press(element); };
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const tab = (id: string) => screen.getByRole('tab', { name: tabTitle(id) });
// Animations don't run under Jest, so the open menu still counts as hidden.
const inMenu = { includeHiddenElements: true };
const menuButton = () => screen.getByRole('button', { name: 'Menu', ...inMenu });
const pressMenu = async (role: 'button' | 'radio' | 'switch', name: string | RegExp) => { await press(screen.getByRole(role, { name, ...inMenu })); };

async function setWidth(width: number) {
  const size = { width, height: 900, scale: 1, fontScale: 1 };
  await act(async () => { Dimensions.set({ window: size, screen: size }); });
}

async function open(apps?: MiniApp[]) {
  await render(<App apps={apps} />);
  await press(button(`Continue as ${first.firstName}`));
  await screen.findByRole('header', { name: first.plan });
}

beforeEach(async () => {
  jest.mocked(useReducedMotion).mockReturnValue(true);
  await setWidth(390);
});

test('For you and the four apps show as tabs in order, and each opens its screen', async () => {
  await open();
  expect(screen.getAllByRole('tab').map((t) => t.props.accessibilityLabel)).toEqual(['For you', ...['food', 'style', 'perks', 'scan'].map(tabTitle)]);
  const forYou = screen.getByRole('tab', { name: 'For you' });
  expect(forYou).toBeSelected();
  for (const [id, proof] of [
    ['food', () => screen.getByTestId(`web-${tabTitle('food')}`)],
    ['style', () => screen.getByTestId(`web-${tabTitle('style')}`)],
    ['perks', () => screen.getByText('Your offers')],
    ['scan', () => screen.getByText('Scan as you shop')],
  ] as const) {
    await press(tab(id));
    expect(tab(id)).toBeSelected();
    expect(forYou).not.toBeSelected();
    await waitFor(proof);
  }
  await press(forYou);
  expect(forYou).toBeSelected();
  expect(screen.getByRole('header', { name: first.plan })).toBeTruthy();
});

test('the menu opens, lists every mini app’s items, opens a placeholder, and closes', async () => {
  await open();
  expect(menuButton()).toBeCollapsed();
  await press(menuButton());
  await waitFor(() => expect(menuButton()).toBeExpanded());
  for (const label of miniApps.flatMap((app) => app.menuItems.map((item) => item.label))) {
    expect(screen.getByRole('button', { name: new RegExp(`^${label}\\.`), ...inMenu })).toBeTruthy();
  }
  await pressMenu('button', /^Orders\./);
  await waitFor(() => expect(menuButton()).toBeCollapsed());
  expect(await screen.findByRole('header', { name: 'Orders' })).toBeTruthy();
  expect(screen.getAllByText('Sample').length).toBeGreaterThan(1);
});

test('adding a fifth mini app to the registry adds its tab and menu items', async () => {
  const fifth: MiniApp = {
    id: 'travel',
    title: 'Travel',
    kind: 'native',
    icon: 'spark',
    colour: miniApps[0].colour,
    Screen: () => <View testID="travel-screen" />,
    menuItems: [{ id: 'trips', group: 'Shopping', label: 'My trips', icon: 'spark', to: { kind: 'tab', tab: 'travel' } }],
  };
  const apps = [...miniApps, fifth];
  await open(apps);
  await press(screen.getByRole('tab', { name: 'Travel' }));
  expect(await screen.findByTestId('travel-screen')).toBeTruthy();
  await screen.unmount();
  await render(<AppsContext.Provider value={apps}><StoreProvider><Menu /></StoreProvider></AppsContext.Provider>);
  expect(button('My trips. From Travel')).toBeTruthy();
});

test('each customer gets their own plan, picks and offers, and starts afresh', async () => {
  await open();
  await press(button(`Add ${products[first.picks[0].product].name} to list`));
  expect(button('Shopping list, 1 item')).toBeTruthy();
  for (const customer of [first, ...others]) {
    await pressMenu('radio', new RegExp(`^${customer.firstName},`));
    expect(await screen.findByRole('header', { name: customer.plan })).toBeTruthy();
    expect(button('Shopping list, 0 items')).toBeTruthy();
    for (const pick of customer.picks) expect(button(`Add ${products[pick.product].name} to list`)).toBeTruthy();
    await press(tab('perks'));
    for (const id of customer.offers) {
      expect(await screen.findByRole('button', { name: `Activate ${money(offers[id].back)} ${offers[id].title}` })).toBeTruthy();
    }
  }
});

test('popular picks show, with no error, when the service fails', async () => {
  await open();
  await pressMenu('switch', 'Make recommendations fail');
  expect(await screen.findByRole('header', { name: popular.plan })).toBeTruthy();
  for (const id of popular.picks) expect(button(`Add ${products[id].name} to list`)).toBeTruthy();
  expect(screen.queryByText(/error|fail|wrong/i)).toBeNull();
});

test('popular picks show when personalisation is off', async () => {
  await open();
  await pressMenu('button', /^Privacy and personalisation\./);
  const choice = await screen.findByRole('switch', { name: 'Personal recommendations' });
  expect(choice).toBeChecked();
  await press(choice);
  await press(button('Back'));
  expect(await screen.findByRole('header', { name: popular.plan })).toBeTruthy();
  await press(button('Why am I seeing this?'));
  expect(screen.getByText(/don’t use anything about you/)).toBeTruthy();
});

test('a web page that fails offers Try again, which loads it again', async () => {
  await open();
  await press(tab('food'));
  const name = `web-${tabTitle('food')}`;
  await act(async () => { screen.getByTestId(name).props.onError(); });
  expect(screen.queryByTestId(name)).toBeNull();
  await press(button('Try again'));
  expect(screen.getByTestId(name)).toBeTruthy();
});

test('the page can add to the list, and other messages change nothing', async () => {
  await open();
  await press(tab('food'));
  const send = (data: string, url: string) => act(async () => { screen.getByTestId(`web-${tabTitle('food')}`).props.onMessage({ nativeEvent: { data, url } }); });
  const good = JSON.stringify({ type: 'added-to-list', productId: product.id });
  await send(good, 'https://elsewhere.example.com/');
  await send('{oops', bundledAddress);
  await send('{"type":"pay"}', bundledAddress);
  expect(button('Shopping list, 0 items')).toBeTruthy();
  await send(good, bundledAddress);
  expect(button('Shopping list, 1 item')).toBeTruthy();
});

test('activate an offer, scan the product twice and finish: the total is right and the offer counts once', async () => {
  await open();
  await press(tab('perks'));
  await press(await screen.findByRole('button', { name: `Activate ${money(offer.back)} ${offer.title}` }));
  expect(screen.getByLabelText(`${money(offer.back)} ${offer.title}, active`)).toBeTruthy();

  await press(tab('scan'));
  for (let i = 0; i < 2; i++) {
    await press(button('Choose an item instead'));
    await press(button(`Scan ${product.name}, ${money(product.price)}`));
    await waitFor(() => screen.getByText(`${i + 1} × ${money(product.price)}`));
  }
  expect(screen.getByText(`Total ${money(product.price * 2)}`)).toBeTruthy();
  await press(button('Finish'));
  expect(screen.getByText(`${money(offer.back)} earned`)).toBeTruthy();

  await press(button(`See it in ${tabTitle('perks')}`));
  expect(await screen.findByLabelText(money(first.balance + offer.back))).toBeTruthy();
});

test('scanning ticks the item off the shopping list', async () => {
  await open();
  await press(button(`Add ${product.name} to list`));
  await press(tab('scan'));
  await press(button('Scan an item'));
  await screen.findByText(`1 × ${money(product.price)}`);
  await press(button('Shopping list, 1 item'));
  expect(await screen.findByRole('checkbox', { name: new RegExp(product.name) })).toBeChecked();
});

test('tabs sit along the bottom on a phone and down the side on a tablet', async () => {
  await open();
  expect(screen.getByTestId('bottom-tabs')).toBeTruthy();
  await setWidth(820);
  expect(screen.getByTestId('side-rail')).toBeTruthy();
  expect(within(screen.getByTestId('side-rail')).getAllByRole('tab')).toHaveLength(miniApps.length + 1);
});

test('the launch animation plays, unless the phone asks for reduced motion', async () => {
  const skip = { name: 'Skip the opening animation' };
  await open();
  expect(screen.queryByRole('button', skip)).toBeNull();
  await screen.unmount();
  jest.mocked(useReducedMotion).mockReturnValue(false);
  await render(<App />);
  await press(await screen.findByRole('button', skip));
  await waitFor(() => expect(screen.queryByRole('button', skip)).toBeNull());
});

test('one sign-in reaches every app, and signing out closes all of them', async () => {
  const send = jest.spyOn(WebView.prototype, 'injectJavaScript');
  await render(<App />);
  expect(screen.queryAllByRole('tab')).toHaveLength(0);
  await press(button(`Continue as ${others[0].firstName}`));
  expect(await screen.findByRole('header', { name: others[0].plan })).toBeTruthy();
  for (const id of ['food', 'style']) {
    await press(tab(id));
    await act(async () => { screen.getByTestId(`web-${tabTitle(id)}`).props.onMessage({ nativeEvent: { data: '{"type":"session-needed"}', url: bundledAddress } }); });
    expect(send).toHaveBeenLastCalledWith(expect.stringContaining(`demo-session-${others[0].id}`));
  }
  await press(tab('perks'));
  expect(await screen.findByText(new RegExp(`^${others[0].firstName}’s`))).toBeTruthy();
  await pressMenu('button', /^Sign out\./);
  expect(await screen.findByRole('button', { name: `Continue as ${first.firstName}` })).toBeTruthy();
  expect(screen.queryAllByRole('tab')).toHaveLength(0);
});

test('the basket groups items by shop, and each shop checks out separately', async () => {
  await open();
  const pick = products[first.picks[0].product];
  await press(button(`Add ${pick.name} to basket`));
  const count = Object.values(first.basket).reduce((sum, n) => sum + n, 1);
  await press(button(new RegExp(`^Your basket, ${count} item`)));
  await press(await screen.findByRole('button', { name: `Check out with ${tabTitle(pick.app)}` }));
  expect(screen.getByText(/^Order placed, /)).toBeTruthy();
  expect(screen.queryByRole('button', { name: `Remove ${pick.name}` })).toBeNull();
});

test('scanning suggests one thing with its aisle, and Not now moves on', async () => {
  await open();
  await press(tab('scan'));
  await press(button('Choose an item instead'));
  await press(button(`Scan ${product.name}, ${money(product.price)}`));
  const idea = inStore.goesWith[product.id].find((id) => inStore.places[id].inStock)!;
  expect(await screen.findByText(inStore.places[idea].aisle)).toBeTruthy();
  await press(button(`Not now, ${products[idea].name}`));
  await waitFor(() => expect(screen.queryByRole('button', { name: `Not now, ${products[idea].name}` })).toBeNull());
});

test('a chosen theme changes the app, and stays after signing out', async () => {
  const theme = themes.find((t) => t.line)!;
  await open();
  expect(screen.queryByText(theme.line!)).toBeNull();
  await pressMenu('button', /^Theme\./);
  const choice = await screen.findByRole('radio', { name: `${theme.name}. ${theme.line}` });
  await press(choice);
  expect(choice).toBeChecked();
  await press(button('Back'));
  expect(await screen.findByText(theme.line!)).toBeTruthy();
  await pressMenu('button', /^Sign out\./);
  await press(await screen.findByRole('button', { name: `Continue as ${first.firstName}` }));
  expect(await screen.findByText(theme.line!)).toBeTruthy();
});
