import { useWindowDimensions } from 'react-native';

/** Follows the window, not the device, so rotation, split screen and foldables all work. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  return { height, wide: width >= 600, columns: width >= 1000 ? 4 : width >= 600 ? 2 : 1 };
}
