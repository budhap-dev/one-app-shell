// The rules of the demo, with no screens in them.
import { customerById, customers, offers, popular, products, type Offer } from '../config';
import { firstTheme } from '../theme/themes';

export type ListItem = { product: string; done: boolean };
type Shop = { activeOffers: string[]; trolley: Record<string, number> };
export type Receipt = { total: number; earned: number; items: number };
export type State = {
  /** The one sign-in that every tab shares. Empty until the customer signs in. */
  session?: string;
  /** Kept through signing out and starting again, because it belongs to the phone. */
  theme: string;
  customerId: string;
  balance: number;
  list: ListItem[];
  activeOffers: string[];
  /** Things to buy online, from any shop. */
  basket: Record<string, number>;
  /** What each shop's last order came to. */
  ordered: Record<string, number>;
  /** Things scanned in store. Never mixed with the basket. */
  trolley: Record<string, number>;
  lastScanned?: string;
  /** Suggestions the customer has turned down on this shop. */
  notNow: string[];
  receipt?: Receipt;
  personal: boolean;
  storeMode: boolean;
  failWeb: boolean;
  failPicks: boolean;
  /** Goes up when the journey starts again, so web pages start again too. */
  run: number;
};

export type Action =
  | { type: 'add'; product: string }
  | { type: 'toggle'; product: string }
  | { type: 'remove'; product: string }
  | { type: 'activate'; offer: string }
  | { type: 'scan'; product: string }
  | { type: 'finish' }
  | { type: 'new-shop' }
  | { type: 'basket'; product: string; by: 1 | -1 }
  | { type: 'list-to-basket' }
  | { type: 'check-out'; app: string }
  | { type: 'not-now'; product: string }
  | { type: 'sign-in'; id: string; session: string }
  | { type: 'set'; key: 'personal' | 'storeMode' | 'failWeb' | 'failPicks'; on: boolean }
  | { type: 'theme'; id: string }
  | { type: 'start-again' };

const journey = (id: string) => ({
  customerId: id,
  balance: customerById(id).balance,
  list: [],
  activeOffers: [],
  basket: customerById(id).basket,
  ordered: {},
  trolley: {},
  lastScanned: undefined,
  notNow: [],
  receipt: undefined,
});

export const start = (): State => ({
  ...journey(customers[0].id),
  theme: firstTheme.id,
  personal: true,
  storeMode: false,
  failWeb: false,
  failPicks: false,
  run: 0,
});

const pounds = (pence: number) => pence / 100;
const pence = (amount: number) => Math.round(amount * 100);

export const trolleyTotal = (trolley: State['trolley']) =>
  pounds(Object.entries(trolley).reduce((sum, [id, count]) => sum + pence(products[id].price) * count, 0));

export const countOf = (basket: Record<string, number>) => Object.values(basket).reduce((sum, count) => sum + count, 0);

/** The part of the basket that one shop will fill. */
export const basketFor = (state: Pick<State, 'basket'>, app: string) =>
  Object.fromEntries(Object.entries(state.basket).filter(([id]) => products[id].app === app));

/** Active offers on things in the trolley. Each one counts once, however many were scanned. */
export const offersInTrolley = (state: Shop): Offer[] =>
  state.activeOffers.map((id) => offers[id]).filter((offer) => offer && state.trolley[offer.product]);

export const moneyEarned = (state: Shop) =>
  pounds(offersInTrolley(state).reduce((sum, offer) => sum + pence(offer.back), 0));

/** What "Scan an item" picks up next: the shopping list first, then the customer's picks, then popular things. */
export function nextToScan(state: State) {
  const queue = [
    ...state.list.filter((item) => !item.done).map((item) => item.product),
    ...customerById(state.customerId).picks.map((pick) => pick.product),
    ...popular.picks,
  ];
  return queue.find((id) => !state.trolley[id]) ?? queue[0];
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add':
      if (!products[action.product] || state.list.some((item) => item.product === action.product)) return state;
      return { ...state, list: [...state.list, { product: action.product, done: false }] };
    case 'toggle':
      return { ...state, list: state.list.map((item) => (item.product === action.product ? { ...item, done: !item.done } : item)) };
    case 'remove':
      return { ...state, list: state.list.filter((item) => item.product !== action.product) };
    case 'activate':
      if (state.activeOffers.includes(action.offer)) return state;
      return { ...state, activeOffers: [...state.activeOffers, action.offer] };
    case 'scan':
      if (!products[action.product] || state.receipt) return state;
      return {
        ...state,
        trolley: { ...state.trolley, [action.product]: (state.trolley[action.product] ?? 0) + 1 },
        lastScanned: action.product,
        list: state.list.map((item) => (item.product === action.product ? { ...item, done: true } : item)),
      };
    case 'basket': {
      if (!products[action.product]) return state;
      const { [action.product]: had = 0, ...others } = state.basket;
      const count = had + action.by;
      return { ...state, basket: count > 0 ? { ...state.basket, [action.product]: count } : others };
    }
    case 'list-to-basket': {
      const basket = { ...state.basket };
      for (const { product, done } of state.list) if (!done) basket[product] ??= 1;
      return { ...state, basket, list: state.list.map((item) => ({ ...item, done: true })) };
    }
    case 'check-out': {
      const going = basketFor(state, action.app);
      if (!countOf(going)) return state;
      return {
        ...state,
        basket: Object.fromEntries(Object.entries(state.basket).filter(([id]) => !going[id])),
        ordered: { ...state.ordered, [action.app]: trolleyTotal(going) },
      };
    }
    case 'not-now':
      return { ...state, notNow: [...state.notNow, action.product] };
    case 'finish': {
      const items = countOf(state.trolley);
      if (!items || state.receipt) return state;
      const earned = moneyEarned(state);
      return {
        ...state,
        receipt: { total: trolleyTotal(state.trolley), earned, items },
        balance: pounds(pence(state.balance) + pence(earned)),
      };
    }
    case 'new-shop':
      return { ...state, trolley: {}, lastScanned: undefined, notNow: [], receipt: undefined };
    case 'sign-in':
      return { ...state, ...journey(action.id), session: action.session, run: state.run + 1 };
    case 'set':
      return { ...state, [action.key]: action.on };
    case 'start-again':
      return { ...start(), theme: state.theme, run: state.run + 1 };
    case 'theme':
      return { ...state, theme: action.id };
  }
}
