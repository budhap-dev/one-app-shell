// Mocked. One sign-in for every tab. A real version would open the company's own sign-in page
// and keep what comes back in the phone's secure storage. See docs/project-notes.md.
import { wait } from './wait';

/** Returns the session that the shell shares with each mini app. */
export async function signIn(customerId: string): Promise<string> {
  await wait(1100);
  return `demo-session-${customerId}`;
}
