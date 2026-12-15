import { customers, offers, products } from '../src/config';
import { moneyEarned, nextToScan, reducer, start, trolleyTotal, type Action } from '../src/state/logic';

const run = (...actions: Action[]) => actions.reduce(reducer, start());
const offer = offers[customers[0].offers[0]];

test('an offer counts once however many are scanned, and is paid once', () => {
  const shop = run({ type: 'activate', offer: offer.id }, { type: 'scan', product: offer.product }, { type: 'scan', product: offer.product });
  expect(trolleyTotal(shop.trolley)).toBeCloseTo(products[offer.product].price * 2);
  expect(moneyEarned(shop)).toBeCloseTo(offer.back);
  const paid = [{ type: 'finish' }, { type: 'finish' }].reduce((s, a) => reducer(s, a as Action), shop);
  expect(paid.balance).toBeCloseTo(customers[0].balance + offer.back);
});

test('without an active offer nothing is earned', () => {
  expect(run({ type: 'scan', product: offer.product }, { type: 'finish' }).receipt?.earned).toBe(0);
});

test('scanning ticks the item off the list, and the list comes first', () => {
  const last = customers[0].picks[3].product;
  const added = run({ type: 'add', product: last });
  expect(nextToScan(added)).toBe(last);
  expect(reducer(added, { type: 'scan', product: last }).list).toEqual([{ product: last, done: true }]);
});

test('the same product is only listed once, and unknown ones are ignored', () => {
  expect(run({ type: 'add', product: offer.product }, { type: 'add', product: offer.product }, { type: 'add', product: 'nonsense' }).list).toHaveLength(1);
});

test('a new customer starts a new journey', () => {
  const used = run({ type: 'add', product: offer.product }, { type: 'activate', offer: offer.id }, { type: 'scan', product: offer.product }, { type: 'finish' });
  const next = reducer(used, { type: 'customer', id: customers[1].id });
  expect(next).toMatchObject({ list: [], activeOffers: [], trolley: {}, receipt: undefined, balance: customers[1].balance });
});
