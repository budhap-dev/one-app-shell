// The rules of the demo, with no screens in them.
import { customerById, customers, offers, popular, products, type Offer } from '../config';

export type ListItem = { product: string; done: boolean };
type Shop = { activeOffers: string[]; trolley: Record<string, number> };
export type Receipt = { total: number; earned: number; items: number };
export type State = {
  customerId: string;
  balance: number;
  list: ListItem[];
  activeOffers: string[];
  trolley: Record<string, number>;
  lastScanned?: string;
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
  | { type: 'customer'; id: string }
  | { type: 'set'; key: 'personal' | 'storeMode' | 'failWeb' | 'failPicks'; on: boolean }
  | { type: 'start-again' };

const journey = (id: string) => ({
  customerId: id,
  balance: customerById(id).balance,
  list: [],
  activeOffers: [],
  trolley: {},
  lastScanned: undefined,
  receipt: undefined,
});

export const start = (): State => ({
  ...journey(customers[0].id),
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
    case 'finish': {
      const items = Object.values(state.trolley).reduce((sum, count) => sum + count, 0);
      if (!items || state.receipt) return state;
      const earned = moneyEarned(state);
      return {
        ...state,
        receipt: { total: trolleyTotal(state.trolley), earned, items },
        balance: pounds(pence(state.balance) + pence(earned)),
      };
    }
    case 'new-shop':
      return { ...state, trolley: {}, lastScanned: undefined, receipt: undefined };
    case 'customer':
      return { ...state, ...journey(action.id), run: state.run + 1 };
    case 'set':
      return { ...state, [action.key]: action.on };
    case 'start-again':
      return { ...start(), run: state.run + 1 };
  }
}
