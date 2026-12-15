import { inStore, products } from '../src/config';
import { suggestNext } from '../src/services/inStore';

const [scanned, ideas] = Object.entries(inStore.goesWith).find(([, others]) => others.some((id) => inStore.places[id].inStock))!;
const expected = ideas.find((id) => inStore.places[id].inStock)!;
const ask = { lastScanned: scanned, trolley: { [scanned]: 1 }, list: [], notNow: [] };

test('suggests something that goes with the last scan, and says where it is', async () => {
  expect(await suggestNext(ask)).toEqual({ product: expected, reason: `Goes with ${products[scanned].name}`, aisle: inStore.places[expected].aisle });
  expect(await suggestNext({ ...ask, lastScanned: undefined })).toBeUndefined();
});

test('never suggests what is out of stock, already in the trolley or turned down', async () => {
  for (const id of Object.keys(products)) {
    const found = await suggestNext({ ...ask, lastScanned: id, trolley: { [id]: 1 } });
    if (found) expect(inStore.places[found.product].inStock).toBe(true);
  }
  expect((await suggestNext({ ...ask, trolley: { [scanned]: 1, [expected]: 1 } }))?.product).not.toBe(expected);
  expect((await suggestNext({ ...ask, notNow: [expected] }))?.product).not.toBe(expected);
});

test('something on the list in the same aisle comes first', async () => {
  const pair = Object.keys(products).flatMap((a) => Object.keys(products).map((b) => [a, b])).find(([a, b]) =>
    a !== b && inStore.places[a].aisle === inStore.places[b].aisle && inStore.places[b].inStock);
  if (!pair) return;
  const [here, beside] = pair;
  const found = await suggestNext({ lastScanned: here, trolley: { [here]: 1 }, list: [{ product: beside, done: false }], notNow: [] });
  expect(found).toMatchObject({ product: beside, reason: 'On your list, and right here' });
});
