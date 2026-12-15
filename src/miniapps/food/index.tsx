import { tabTitle } from '../../config';
import { appColour } from '../../theme/tokens';
import { orders, shoppingList } from '../sharedMenu';
import type { MiniApp } from '../types';
import { WebMiniApp } from '../web/WebMiniApp';

const FoodScreen = () => <WebMiniApp id="food" />;

export const food: MiniApp = {
  id: 'food',
  title: tabTitle('food'),
  kind: 'web',
  icon: 'food',
  colour: appColour('food'),
  Screen: FoodScreen,
  menuItems: [shoppingList, orders],
};
