import type { ComponentType } from 'react';
import type { IconName } from '../../customise/icons';
import type { Pair } from '../theme/tokens';

export type MenuGroup = 'Shopping' | 'Rewards' | 'In store' | 'Account' | 'More';

export type MenuItem = {
  /** Two mini apps can supply the same item, such as orders. The menu then shows it once, with both names. */
  id: string;
  group: MenuGroup;
  label: string;
  icon: IconName;
  to:
    | { kind: 'tab'; tab: string }
    | { kind: 'screen'; name: 'List' | 'Basket' | 'MemberCard' | 'Privacy' | 'Theme' | 'Next' }
    | { kind: 'placeholder'; about: string; samples: string[] };
};

export type MiniApp = {
  id: string;
  title: string;
  kind: 'web' | 'native';
  icon: IconName;
  colour: Pair;
  Screen: ComponentType;
  menuItems: MenuItem[];
};
