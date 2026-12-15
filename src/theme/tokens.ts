// Colours, sizes and spacing, named by what they are for. Brand colours come from customise/colours.json.
import colours from '../../customise/colours.json';
import { mix } from './contrast';

export type Pair = { main: string; on: string };

const white = '#ffffff';

export const color = {
  brand: colours.brand.main,
  onBrand: colours.brand.on,
  highlight: colours.highlight.main,
  onHighlight: colours.highlight.on,
  action: colours.brand.main,
  onAction: colours.brand.on,
  page: '#f6f4f8',
  surface: white,
  surfaceSunken: '#ece8f0',
  text: '#1f1726',
  textMuted: '#5c5266',
  border: '#8a8094',
  divider: '#e2dce8',
  success: '#12693a',
  successSoft: '#e0f4e8',
  scrim: 'rgba(20, 8, 28, 0.55)',
  viewfinder: '#171020',
  onViewfinder: white,
  clear: 'transparent',
  shadow: 'rgba(20, 8, 28, 0.18)',
};

const tabPairs: Record<string, Pair> = colours.tabs;

/** The block colour for a mini app, with the colour to use on top of it. */
export const appColour = (id: string): Pair => tabPairs[id] ?? colours.brand;

/** A pale version of a mini app's colour, for backgrounds behind normal text. */
export const appTint = (id: string) => mix(appColour(id).main, white, 0.9);

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };
export const radius = { s: 8, m: 14, l: 20, pill: 999 };
export const type = {
  title: { fontSize: 28, lineHeight: 34 },
  heading: { fontSize: 20, lineHeight: 26 },
  body: { fontSize: 16, lineHeight: 23 },
  small: { fontSize: 14, lineHeight: 20 },
  tiny: { fontSize: 12, lineHeight: 16 },
};
export const touch = 48;
export const contentWidth = 1040;
export const readingWidth = 680;

/** Every pair used for text (4.5 to 1) or for control edges and icons (3 to 1). Checked by the tests. */
export const contrastPairs: { name: string; front: string; back: string; min: number }[] = [
  { name: 'brand text', front: color.onBrand, back: color.brand, min: 4.5 },
  { name: 'highlight text', front: color.onHighlight, back: color.highlight, min: 4.5 },
  { name: 'text on page', front: color.text, back: color.page, min: 4.5 },
  { name: 'text on surface', front: color.text, back: color.surface, min: 4.5 },
  { name: 'text on sunken surface', front: color.text, back: color.surfaceSunken, min: 4.5 },
  { name: 'muted text on page', front: color.textMuted, back: color.page, min: 4.5 },
  { name: 'muted text on surface', front: color.textMuted, back: color.surface, min: 4.5 },
  { name: 'muted text on sunken surface', front: color.textMuted, back: color.surfaceSunken, min: 4.5 },
  { name: 'brand colour as text', front: color.brand, back: color.surface, min: 4.5 },
  { name: 'success text', front: color.success, back: color.successSoft, min: 4.5 },
  { name: 'success text on surface', front: color.success, back: color.surface, min: 4.5 },
  { name: 'viewfinder text', front: color.onViewfinder, back: color.viewfinder, min: 4.5 },
  { name: 'control border', front: color.border, back: color.surface, min: 3 },
  ...Object.entries(tabPairs).flatMap(([id, pair]) => [
    { name: `${id} tab text`, front: pair.on, back: pair.main, min: 4.5 },
    { name: `text on the ${id} tint`, front: color.text, back: appTint(id), min: 4.5 },
    { name: `muted text on the ${id} tint`, front: color.textMuted, back: appTint(id), min: 4.5 },
  ]),
];
