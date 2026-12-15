// Checks the files in customise/, so a typing mistake there gives a clear message.
import colours from '../customise/colours.json';
import { customers, ideas, inStore, offers, popular, products, tabs } from '../src/config';
import { contrast } from '../src/theme/contrast';
import { contrastPairs } from '../src/theme/tokens';
import { icons } from '../customise/icons';

const problems: string[] = [];
const need = (ok: unknown, message: string) => { if (!ok) problems.push(message); };
beforeEach(() => { problems.length = 0; });

test('every product belongs to a tab and has a price', () => {
  Object.values(products).forEach((p) => {
    need(tabs[p.app], `products.json: "${p.id}" has the app "${p.app}", which is not in app.json`);
    need(p.price > 0, `products.json: "${p.id}" needs a price above zero`);
  });
  expect(problems).toEqual([]);
});

test('every offer, pick and reason points at something that exists', () => {
  Object.values(offers).forEach((o) => need(products[o.product], `offers.json: "${o.id}" uses the product "${o.product}", which is not in products.json`));
  popular.picks.forEach((id) => need(products[id], `popular.json: the pick "${id}" is not in products.json`));
  customers.forEach((c) => {
    c.picks.forEach((pick) => need(products[pick.product], `customers.json: ${c.id}'s pick "${pick.product}" is not in products.json`));
    c.offers.forEach((id) => need(offers[id], `customers.json: ${c.id}'s offer "${id}" is not in offers.json`));
    Object.keys(c.basket).forEach((id) => need(products[id], `customers.json: ${c.id}'s basket has "${id}", which is not in products.json`));
    c.because.forEach((b) => need(tabs[b.from], `customers.json: ${c.id} has a reason from "${b.from}", which is not in app.json`));
  });
  expect(problems).toEqual([]);
});

test('the store knows where every product is, and only suggests real ones', () => {
  Object.keys(products).forEach((id) => need(inStore.places[id]?.aisle, `in-store.json: "${id}" needs an aisle in places`));
  Object.entries(inStore.goesWith).forEach(([id, others]) => [id, ...others].forEach((one) => need(products[one], `in-store.json: goesWith uses "${one}", which is not in products.json`)));
  expect(problems).toEqual([]);
});

test('ids are not used twice, and ideas use known icons', () => {
  expect(new Set(customers.map((c) => c.id)).size).toBe(customers.length);
  expect(new Set(ideas.map((i) => i.id)).size).toBe(ideas.length);
  ideas.forEach((i) => need(i.icon in icons, `ideas.json: the icon "${i.icon}" is not in icons.ts`));
  expect(problems).toEqual([]);
});

test('colours are written as six digits, such as #2b1238', () => {
  const pairs = { brand: colours.brand, highlight: colours.highlight, ...colours.tabs };
  Object.entries(pairs).forEach(([name, pair]) => [pair.main, pair.on].forEach((c) => need(/^#[0-9a-f]{6}$/i.test(c), `colours.json: ${name} has "${c}"`)));
  expect(problems).toEqual([]);
});

test.each(contrastPairs)('contrast is high enough: $name', ({ front, back, min }) => {
  expect(contrast(front, back)).toBeGreaterThanOrEqual(min);
});
