import { products } from '../src/config';
import { bundledAddress, isAllowed, readMessage } from '../src/miniapps/web/messages';
import { shopPage } from '../src/miniapps/web/page';
import { themes } from '../src/theme/themes';

const home = 'https://shop.example.com/start';
const productId = Object.keys(products)[0];
const added = JSON.stringify({ type: 'added-to-list', productId });

test('reads the two messages it knows', () => {
  expect(readMessage(added, home, home)).toEqual({ type: 'added-to-list', productId });
  expect(readMessage('{"type":"session-needed"}', bundledAddress, '')).toEqual({ type: 'session-needed' });
});

test.each([
  ['another address', added, 'https://elsewhere.example.com/'],
  ['an insecure address', added, 'http://shop.example.com/'],
  ['an address made to look right', added, 'https://shop.example.com@elsewhere.example.com/'],
  ['a longer host', added, 'https://shop.example.com.elsewhere.example.com/'],
  ['broken JSON', '{oops', home],
  ['an unknown type', '{"type":"pay"}', home],
  ['an unknown product', '{"type":"added-to-list","productId":"constructor"}', home],
  ['null', 'null', home],
])('ignores %s', (_, raw, from) => {
  expect(readMessage(raw, from, home)).toBeUndefined();
});

test('the bundled address is not trusted once a real one is set', () => {
  expect(isAllowed(bundledAddress, home)).toBe(false);
  expect(isAllowed('about:blank', '')).toBe(true);
});

test('the bundled page offers four products to add', () => {
  expect(shopPage('food', 'maya', themes[0]).match(/data-id=/g)).toHaveLength(4);
});
