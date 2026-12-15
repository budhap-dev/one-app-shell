// Menu items that more than one mini app supplies.
import type { MenuItem } from './types';

export const shoppingList: MenuItem = { id: 'list', group: 'Shopping', label: 'Shopping list', icon: 'list', to: { kind: 'screen', name: 'List' } };
export const orders: MenuItem = {
  id: 'orders',
  group: 'Shopping',
  label: 'Orders',
  icon: 'orders',
  to: {
    kind: 'placeholder',
    about: 'Orders from every shop will appear here in one place, with the newest first.',
    samples: ['Groceries, arriving Thursday', 'Two items of clothing, ready to collect', 'Groceries, delivered last week'],
  },
};
