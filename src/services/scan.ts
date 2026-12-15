// Mocked. A real version would read the camera and look the barcode up.
import { products, type Product } from '../config';
import { wait } from './wait';

export async function lookUp(productId: string): Promise<Product | undefined> {
  await wait(250);
  return products[productId];
}
