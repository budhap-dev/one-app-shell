// Every icon in the app. Change an icon here and it changes everywhere.
//
// Each value is one of:
//   'basket-outline'                      a name from https://pictogrammers.com/library/mdi/
//   { image: require('./images/x.png') }  your own picture file
//   { svg: '<svg …>…</svg>' }             your own SVG, pasted in as text
import type { ComponentProps } from 'react';
import type { ImageSourcePropType } from 'react-native';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

export type IconValue =
  | ComponentProps<typeof MaterialCommunityIcons>['name']
  | { image: ImageSourcePropType }
  | { svg: string };

const define = <K extends string>(icons: Record<K, IconValue>) => icons;

export const icons = define({
  // The four products
  food: 'basket-outline',
  style: 'hanger',
  perks: 'ticket-percent-outline',
  scan: 'barcode-scan',

  // Shell and menu
  home: 'home-outline',
  menu: 'menu',
  back: 'arrow-left',
  close: 'close',
  next: 'chevron-right',
  basket: 'cart-outline',
  list: 'format-list-checks',
  orders: 'package-variant-closed',
  saved: 'heart-outline',
  card: 'card-account-details-outline',
  offer: 'tag-outline',
  receipt: 'receipt-text-outline',
  store: 'storefront-outline',
  place: 'map-marker-outline',
  bell: 'bell-outline',
  privacy: 'shield-account-outline',
  help: 'help-circle-outline',
  ideas: 'lightbulb-on-outline',
  theme: 'palette-outline',

  // Themes
  spring: 'flower-tulip',
  summer: 'weather-sunny',
  autumn: 'leaf-maple',
  winter: 'snowflake',
  easter: 'egg-easter',
  eid: 'moon-waning-crescent',
  carnival: 'party-popper',
  diwali: 'candle',
  halloween: 'pumpkin',
  bonfire: 'firework',
  christmas: 'pine-tree',
  sale: 'sale',
  deal: 'tag',
  mealDeal: 'food-apple',
  sticker: 'label-percent',

  // Actions and states
  add: 'plus',
  less: 'minus',
  tick: 'check',
  remove: 'trash-can-outline',
  reload: 'refresh',
  info: 'information-outline',
  warning: 'cloud-alert-outline',
  search: 'magnify',
  repeat: 'repeat',
  offline: 'wifi-off',
  spark: 'creation-outline',
  person: 'account-outline',
});

export type IconName = keyof typeof icons;
