import { tabTitle } from '../../config';
import { appColour } from '../../theme/tokens';
import { orders } from '../sharedMenu';
import type { MiniApp } from '../types';
import { WebMiniApp } from '../web/WebMiniApp';

const StyleScreen = () => <WebMiniApp id="style" />;

export const style: MiniApp = {
  id: 'style',
  title: tabTitle('style'),
  kind: 'web',
  icon: 'style',
  colour: appColour('style'),
  Screen: StyleScreen,
  menuItems: [
    orders,
    {
      id: 'saved',
      group: 'Shopping',
      label: 'Saved items',
      icon: 'saved',
      to: { kind: 'placeholder', about: 'Things customers save while browsing will wait for them here.', samples: ['Linen shirt, size medium', 'Canvas shoes, size 6'] },
    },
  ],
};
