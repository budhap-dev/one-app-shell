// Mocked. A real version would ask each shop's search and merge the answers.
import { products, tabTitle, type Product } from '../config';

export function searchAll(text: string): Product[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return Object.values(products).filter((p) => {
    const all = `${p.name} ${p.detail} ${tabTitle(p.app)}`.toLowerCase();
    return words.every((word) => all.includes(word));
  });
}
