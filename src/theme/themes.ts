// The themes a customer can choose. Everyday comes from customise/colours.json, the rest from customise/themes.json.
import type { IconName } from '../../customise/icons';
import app from '../../customise/app.json';
import colours from '../../customise/colours.json';
import list from '../../customise/themes.json';
import type { Pair } from './tokens';

export type Theme = {
  id: string;
  name: string;
  group: string;
  icon: IconName;
  /** Shown on For you. Everyday has none. */
  line?: string;
  brand: string;
  onBrand: string;
  highlight: string;
  onHighlight: string;
  action: string;
  onAction: string;
};

type Entry = { id: string; name: string; group: string; icon: string; line?: string; brand: Pair; highlight: Pair };

const everyday: Entry = { id: 'everyday', name: 'Everyday', group: 'Always on', icon: 'home', brand: colours.brand, highlight: colours.highlight };

export const themes: Theme[] = [everyday, ...(list as Entry[])].map(({ brand, highlight, icon, ...rest }) => ({
  ...rest,
  icon: icon as IconName,
  brand: brand.main,
  onBrand: brand.on,
  highlight: highlight.main,
  onHighlight: highlight.on,
  action: brand.main,
  onAction: brand.on,
}));

export const themeById = (id: string) => themes.find((theme) => theme.id === id) ?? themes[0];
/** The theme the app starts with, from customise/app.json. */
export const firstTheme = themeById(app.theme);
