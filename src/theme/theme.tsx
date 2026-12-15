import { createContext, useContext, type ReactNode } from 'react';
import { useStore } from '../state/store';
import { firstTheme, themeById } from './themes';

const ThemeContext = createContext(firstTheme);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { state } = useStore();
  return <ThemeContext.Provider value={themeById(state.theme)}>{children}</ThemeContext.Provider>;
}

/** The brand colours that change with the theme. Colours that never change are in tokens.ts. */
export const useTheme = () => useContext(ThemeContext);
