// The only file that reads customise/. Everything else imports from here.
import app from '../customise/app.json';
import customerList from '../customise/customers.json';
import ideaList from '../customise/ideas.json';
import offerMap from '../customise/offers.json';
import popularData from '../customise/popular.json';
import productMap from '../customise/products.json';
import store from '../customise/in-store.json';
import type { IconName } from '../customise/icons';

export type Product = { id: string; app: string; name: string; detail: string; price: number; barcode?: string };
export type Offer = { id: string; product: string; back: number; title: string };
export type Reason = { from: string; text: string };
export type Pick = { product: string; reason: string; score?: number };
export type Customer = {
  id: string;
  firstName: string;
  fullName: string;
  about: string;
  memberNumber: string;
  balance: number;
  plan: string;
  picture: string;
  because: Reason[];
  picks: Pick[];
  offers: string[];
  /** What is already in their online baskets when they sign in. */
  basket: Record<string, number>;
};
export type Idea = {
  id: string;
  icon: IconName;
  title: string;
  problem: string;
  detail: string;
  steps?: string[];
  demo?: 'search' | 'store-mode';
};

const withIds = <T>(map: Record<string, T>) =>
  Object.fromEntries(Object.entries(map).map(([id, value]) => [id, { ...value, id }])) as Record<string, T & { id: string }>;

export const appName = app.appName;
export const tabs: Record<string, { title: string; webAddress?: string; pageHeading?: string; arrives?: string }> = app.tabs;
export const allowedWebHosts: string[] = app.allowedWebHosts;
export const products: Record<string, Product> = withIds(productMap);
export const offers: Record<string, Offer> = withIds(offerMap);
export const customers = customerList as unknown as Customer[];
export const popular = popularData;
export const inStore: { store: string; places: Record<string, { aisle: string; inStock: boolean }>; goesWith: Record<string, string[]> } = store;
export const ideas = ideaList as Idea[];

/** Puts a barcode into an address such as https://pictures.example.com/{barcode}.png. Phones only load https addresses. */
export function pictureAddress(address: string, barcode = '') {
  if (!barcode || !address.startsWith('https://') || !address.includes('{barcode}')) return undefined;
  return address.split('{barcode}').join(encodeURIComponent(barcode));
}

// Expo only fills this in when it is written out in full.
const pictures = process.env.EXPO_PUBLIC_PRODUCT_PICTURE_URL || app.productPictureAddress;
/** Where to fetch a product's picture, if there is an address and the product has a barcode. */
export const productPicture = (id: string) => pictureAddress(pictures, products[id]?.barcode);

export const customerById = (id: string) => customers.find((c) => c.id === id) ?? customers[0];
export const tabTitle = (id: string) => tabs[id]?.title ?? id;
export const money = (amount: number) => `${app.currency}${amount.toFixed(2)}`;
