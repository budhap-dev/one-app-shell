// What a web page may say to the shell. Anything else is ignored.
import { allowedWebHosts, products } from '../../config';

/** Stands in for the address of the pages that ship with the app. It can never be a real site. */
export const bundledAddress = 'https://bundled.invalid/';

export type PageMessage = { type: 'added-to-list'; productId: string } | { type: 'session-needed' };

/** The host of a secure address, or undefined for anything unusual. */
export const hostOf = (address: string) => /^https:\/\/([a-z0-9.-]+)(?::\d+)?(?:[/?#]|$)/i.exec(address)?.[1].toLowerCase();

/** `home` is the tab's own web address, or empty when it shows the bundled page. */
export function isAllowed(address: string, home: string) {
  if (!home) return address === bundledAddress || address === 'about:blank' || address === 'about:srcdoc';
  const host = hostOf(address);
  return !!host && [hostOf(home), ...allowedWebHosts.map((h) => h.toLowerCase())].includes(host);
}

export function readMessage(raw: string, from: string, home: string): PageMessage | undefined {
  if (!isAllowed(from, home)) return undefined;
  try {
    const message: unknown = JSON.parse(raw);
    if (!message || typeof message !== 'object' || !('type' in message)) return undefined;
    if (message.type === 'session-needed') return { type: 'session-needed' };
    if (message.type === 'added-to-list' && 'productId' in message && typeof message.productId === 'string' && Object.hasOwn(products, message.productId)) {
      return { type: 'added-to-list', productId: message.productId };
    }
  } catch { /* Not JSON, so not for us. */ }
  return undefined;
}
