import { createContext, useContext } from 'react';
import { miniApps } from '../miniapps/registry';

/** The mini apps in use. The tests pass their own list to prove the shell only depends on this. */
export const AppsContext = createContext(miniApps);
export const useApps = () => useContext(AppsContext);
