import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { customers, pictureAddress, products } from '../src/config';
import { shopPage } from '../src/miniapps/web/page';
import { themes } from '../src/theme/themes';
import { ProductPicture } from '../src/ui/ProductPicture';

const mockAddress = 'https://pictures.example.com/0123.png?a=1&b=2';
jest.mock('../src/config', () => ({ ...jest.requireActual('../src/config'), productPicture: () => mockAddress }));
jest.mock('@expo/vector-icons', () => ({ MaterialCommunityIcons: Object.assign(() => null, { font: {} }) }));

test('the barcode goes into the address, and leading zeros are kept', () => {
  expect(pictureAddress('https://pictures.example.com/{barcode}.png', '0123')).toBe('https://pictures.example.com/0123.png');
  expect(pictureAddress('https://pictures.example.com/?code={barcode}&size=200', 'A/1')).toBe('https://pictures.example.com/?code=A%2F1&size=200');
});

test.each([
  ['no barcode', 'https://pictures.example.com/{barcode}.png', ''],
  ['no address', '', '0123'],
  ['nowhere to put the barcode', 'https://pictures.example.com/', '0123'],
  ['an insecure address', 'http://pictures.example.com/{barcode}.png', '0123'],
])('nothing is fetched with %s', (_, address, barcode) => {
  expect(pictureAddress(address, barcode)).toBeUndefined();
});

test('the fetched picture stays hidden until it has loaded', async () => {
  await render(<ProductPicture id={Object.keys(products)[0]} />);
  const picture = () => screen.getByTestId('fetched-picture', { includeHiddenElements: true });
  const opacity = () => StyleSheet.flatten(picture().props.style).opacity;
  expect(picture().props.source).toEqual({ uri: mockAddress });
  await fireEvent(picture(), 'error');
  expect(opacity()).toBe(0);
  await fireEvent(picture(), 'load');
  expect(opacity()).toBe(1);
});

test('the bundled pages use the same pictures', () => {
  expect(shopPage('food', customers[0].id, themes[0])).toContain('src="https://pictures.example.com/0123.png?a=1&#38;b=2"');
});
