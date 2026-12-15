import { food } from './food';
import { perks } from './perks';
import { scan } from './scan';
import { style } from './style';
import type { MiniApp } from './types';

/** The shell builds its tabs, menu and colours from this list. To add a mini app, add a folder and a line here. */
export const miniApps: MiniApp[] = [food, style, perks, scan];
