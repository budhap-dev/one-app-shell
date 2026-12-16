import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { getAnimatedStyle } from 'react-native-reanimated';
import { tabTitle } from '../src/config';
import { miniApps } from '../src/miniapps/registry';
import { forYou } from '../src/shell/navigate';
import { TabBar } from '../src/shell/TabBar';

jest.mock('@expo/vector-icons', () => ({ MaterialCommunityIcons: Object.assign(() => null, { font: {} }) }));

const routes = [forYou, ...miniApps.map((app) => app.id)].map((name) => ({ key: name, name }));

function Bar() {
  const [index, setIndex] = useState(0);
  const navigation = { emit: () => ({ defaultPrevented: false }), navigate: (name: string) => setIndex(routes.findIndex((route) => route.name === name)) };
  return <TabBar {...({ state: { routes, index }, navigation } as unknown as BottomTabBarProps)} />;
}

const tab = (name: string) => screen.getByRole('tab', { name });
// The library's types say this takes and returns nothing.
const animatedStyle = getAnimatedStyle as unknown as (element: unknown) => { opacity: number; transform: { scale: number }[] };
const bubble = (name: string) => animatedStyle(tab(name).children[0]);
const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

/** Real touches, because fireEvent.press skips the order that React Native uses for quick taps. */
async function tap(name: string, ms: number) {
  const event = { persist: () => {}, currentTarget: { measure: () => {} }, nativeEvent: { pageX: 0, pageY: 0, touches: [], changedTouches: [], timestamp: Date.now() } };
  await fireEvent(tab(name), 'responderGrant', event);
  await wait(ms);
  await fireEvent(tab(name), 'responderRelease', event);
  await wait(3000);
}

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

// Under 130 ms, React Native sends the press before the press out.
test.each([['quick', 40], ['slow', 400]])('one %s tap opens a tab and its bubble stays up', async (_, ms) => {
  const food = tabTitle('food');
  await render(<Bar />);
  expect(bubble(food).opacity).toBeCloseTo(0);
  await tap(food, ms);
  expect(tab(food)).toBeSelected();
  expect(bubble(food).opacity).toBeCloseTo(1);
  expect(bubble(food).transform[0].scale).toBeCloseTo(1);
  expect(bubble('For you').opacity).toBeCloseTo(0);
});
