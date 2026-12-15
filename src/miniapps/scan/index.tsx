import { tabTitle } from '../../config';
import { appColour } from '../../theme/tokens';
import { shoppingList } from '../sharedMenu';
import type { MiniApp } from '../types';
import { ScanScreen } from './ScanScreen';

export const scan: MiniApp = {
  id: 'scan',
  title: tabTitle('scan'),
  kind: 'native',
  icon: 'scan',
  colour: appColour('scan'),
  Screen: ScanScreen,
  menuItems: [
    shoppingList,
    {
      id: 'receipts',
      group: 'Rewards',
      label: 'Receipts',
      icon: 'receipt',
      to: {
        kind: 'placeholder',
        about: 'Every receipt from scanning in store will be kept here, so paper ones are no longer needed.',
        samples: ['Saturday, 14 items', 'Tuesday, 3 items', 'Last month, 22 items'],
      },
    },
  ],
};
