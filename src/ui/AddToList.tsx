import { products } from '../config';
import { useStore } from '../state/store';
import { announce } from './announce';
import { Button } from './Button';
import { tap } from './haptics';

export function AddToList({ product }: { product: string }) {
  const { state, dispatch } = useStore();
  const { name } = products[product];
  const added = state.list.some((item) => item.product === product);
  return (
    <Button
      label={added ? 'On your list' : 'Add to list'}
      say={added ? `${name}, on your list` : `Add ${name} to list`}
      icon={added ? 'tick' : 'add'}
      kind={added ? 'outline' : 'main'}
      disabled={added}
      onPress={() => {
        dispatch({ type: 'add', product });
        const count = state.list.length + 1;
        announce(`${name} added to your shopping list, ${count} ${count === 1 ? 'item' : 'items'}`);
        tap();
      }}
    />
  );
}
