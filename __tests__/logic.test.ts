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
  const next = reducer(used, { type: 'sign-in', id: customers[1].id, session: 'next' });
  expect(next).toMatchObject({ list: [], activeOffers: [], trolley: {}, receipt: undefined, balance: customers[1].balance, basket: customers[1].basket, session: 'next' });
});

test('checking out with one shop leaves the other shops and the trolley alone', () => {
  const ids = Object.keys(products);
  const one = ids[0];
  const other = ids.find((id) => products[id].app !== products[one].app)!;
  const empty = { ...start(), basket: {} };
  const state = [
    { type: 'basket', product: one, by: 1 },
    { type: 'basket', product: one, by: 1 },
    { type: 'basket', product: other, by: 1 },
    { type: 'scan', product: one },
    { type: 'check-out', app: products[one].app },
  ].reduce((s, a) => reducer(s, a as Action), empty);
  expect(state.basket).toEqual({ [other]: 1 });
  expect(state.trolley).toEqual({ [one]: 1 });
  expect(state.ordered[products[one].app]).toBeCloseTo(products[one].price * 2);
  expect(reducer(state, { type: 'basket', product: other, by: -1 }).basket).toEqual({});
});

test('buying the list online adds what is left, once, and ticks it off', () => {
  const [one, other] = Object.keys(products);
  const state = [
    { type: 'add', product: one },
    { type: 'add', product: other },
    { type: 'toggle', product: other },
    { type: 'list-to-basket' },
    { type: 'list-to-basket' },
  ].reduce((s, a) => reducer(s, a as Action), { ...start(), basket: {} });
  expect(state.basket).toEqual({ [one]: 1 });
  expect(state.list.every((item) => item.done)).toBe(true);
});
