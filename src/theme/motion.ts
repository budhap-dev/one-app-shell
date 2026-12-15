// Every timing and spring in one place. Effects move, scale and fade only.
import { FadeInDown, FadeInLeft } from 'react-native-reanimated';

export const quick = { duration: 180 };
export const steady = { duration: 280 };
// Reanimated's own mass is 4, which makes these slow and wobbly.
export const spring = { mass: 1, damping: 16, stiffness: 220 };
export const bouncy = { mass: 1, damping: 9, stiffness: 260 };
export const launchMs = 1400;
export const countUpMs = 700;
export const scanSweepMs = 1600;
export const loaderTurnMs = 520;

/** Cards rise in one after another. Reanimated skips this when reduce motion is on. */
export const rise = (index: number) => FadeInDown.delay(index * 60).duration(steady.duration);
export const slideIn = (index: number) => FadeInLeft.delay(index * 25).duration(quick.duration);
