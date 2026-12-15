import { tabTitle } from '../../config';
import { appColour } from '../../theme/tokens';
import type { MiniApp } from '../types';
import { PerksScreen } from './PerksScreen';

export const perks: MiniApp = {
  id: 'perks',
  title: tabTitle('perks'),
  kind: 'native',
  icon: 'perks',
  colour: appColour('perks'),
  Screen: PerksScreen,
  menuItems: [
    { id: 'card', group: 'Rewards', label: 'Member card', icon: 'card', to: { kind: 'screen', name: 'MemberCard' } },
    { id: 'offers', group: 'Rewards', label: 'My offers', icon: 'offer', to: { kind: 'tab', tab: 'perks' } },
  ],
};
