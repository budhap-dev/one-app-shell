// Mocked. To use a real service, change this file and nothing else.
import { customerById, offers, type Offer } from '../config';
import { wait } from './wait';

export async function getOffers(customerId: string): Promise<Offer[]> {
  await wait(300);
  return customerById(customerId).offers.map((id) => offers[id]);
}
