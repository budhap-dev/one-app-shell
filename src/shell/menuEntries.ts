import { appName } from '../config';
import type { MenuGroup, MenuItem, MiniApp } from '../miniapps/types';

export type MenuEntry = MenuItem & { from: string };

const groups: MenuGroup[] = ['Shopping', 'Rewards', 'In store', 'Account', 'More'];

const shellItems: MenuEntry[] = [
  { id: 'basket', group: 'Shopping', label: 'Your basket', icon: 'basket', from: 'every shop', to: { kind: 'screen', name: 'Basket' } },
  { id: 'stores', group: 'In store', label: 'Find a store', icon: 'store', from: appName, to: { kind: 'placeholder', about: 'One store finder for everything: opening times, departments and what is in stock.', samples: ['High Street, open until 8 pm', 'Riverside, open until 10 pm', 'Station Road, open until 11 pm'] } },
  { id: 'notifications', group: 'Account', label: 'Notifications', icon: 'bell', from: 'all apps', to: { kind: 'placeholder', about: 'Customers will choose once what they hear about, instead of in four separate apps.', samples: ['Your order is on its way', 'An offer ends tomorrow'] } },
  { id: 'theme', group: 'Account', label: 'Theme', icon: 'theme', from: appName, to: { kind: 'screen', name: 'Theme' } },
  { id: 'privacy', group: 'Account', label: 'Privacy and personalisation', icon: 'privacy', from: appName, to: { kind: 'screen', name: 'Privacy' } },
  { id: 'help', group: 'Account', label: 'Help', icon: 'help', from: 'all apps', to: { kind: 'placeholder', about: 'One place to get help with any order, offer or shop.', samples: ['Where is my order?', 'Return an item', 'Talk to us'] } },
  { id: 'next', group: 'More', label: 'What’s next', icon: 'ideas', from: appName, to: { kind: 'screen', name: 'Next' } },
];

/** One list of entries. Items that several mini apps supply appear once, naming them all. */
export function menuEntries(apps: MiniApp[]): MenuEntry[] {
  const entries = new Map<string, MenuEntry>();
  for (const app of apps) {
    for (const item of app.menuItems) {
      const known = entries.get(item.id);
      entries.set(item.id, known ? { ...known, from: `${known.from} and ${app.title}` } : { ...item, from: app.title });
    }
  }
  return [...entries.values(), ...shellItems];
}

export const groupedMenu = (apps: MiniApp[]) => {
  const entries = menuEntries(apps);
  return groups
    .map((title) => ({ title, items: entries.filter((entry) => entry.group === title) }))
    .filter((group) => group.items.length > 0);
};
