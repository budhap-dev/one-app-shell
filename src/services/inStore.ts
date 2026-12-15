// Mocked. A real version would need the store the customer is in, its aisle plan and its live stock.
import { inStore, products } from '../config';
import type { State } from '../state/logic';
import { wait } from './wait';

export type Suggestion = { product: string; reason: string; aisle: string };

/** One thing worth picking up next, or nothing. Only ever something this store has. */
export async function suggestNext({ lastScanned, trolley, list, notNow }: Pick<State, 'lastScanned' | 'trolley' | 'list' | 'notNow'>): Promise<Suggestion | undefined> {
  await wait(300);
  if (!lastScanned) return undefined;
  const aisleOf = (id: string) => inStore.places[id]?.aisle;
  const toGet = list.filter((item) => !item.done).map((item) => item.product);
  const ideas = [
    ...toGet.filter((id) => aisleOf(id) === aisleOf(lastScanned)).map((id) => ({ product: id, reason: 'On your list, and right here' })),
    ...(inStore.goesWith[lastScanned] ?? []).map((id) => ({ product: id, reason: `Goes with ${products[lastScanned].name}` })),
    ...toGet.map((id) => ({ product: id, reason: 'Next on your list' })),
  ];
  const best = ideas.find(({ product }) => inStore.places[product]?.inStock && !trolley[product] && !notNow.includes(product));
  return best && { ...best, aisle: aisleOf(best.product) };
}
