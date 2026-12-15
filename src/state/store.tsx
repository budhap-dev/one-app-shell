import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';
import { reducer, start, type Action, type State } from './logic';

const Store = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, start);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export function useStore() {
  const store = useContext(Store);
  if (!store) throw new Error('useStore needs a StoreProvider above it');
  return store;
}
