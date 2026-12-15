// Mocked. To use a real service, change this file and nothing else.
import { customerById, popular, type Pick, type Reason } from '../config';
import { wait } from './wait';

export type Recommendations = {
  mode: 'personal' | 'no-consent' | 'unavailable';
  plan: string;
  picture: string;
  because: Reason[];
  picks: Pick[];
};

const popularPicks = (mode: Recommendations['mode']): Recommendations => ({
  mode,
  plan: popular.plan,
  picture: popular.picture,
  because: [],
  picks: popular.picks.map((product) => ({ product, reason: popular.reason })),
});

/** Never fails: if the service does, customers get popular picks instead of an error. */
export async function getRecommendations(
  customerId: string,
  opts: { consent: boolean; simulateFailure?: boolean },
): Promise<Recommendations> {
  await wait(600);
  if (!opts.consent) return popularPicks('no-consent');
  try {
    if (opts.simulateFailure) throw new Error('The demo control is set to fail');
    const { plan, picture, because, picks } = customerById(customerId);
    return { mode: 'personal', plan, picture, because, picks };
  } catch {
    return popularPicks('unavailable');
  }
}
