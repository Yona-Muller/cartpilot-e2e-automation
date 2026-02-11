import { Currency, SelectionPolicy } from './types.js';
import { parsePrice } from '../automation/helpers/priceParser.js';

export interface Product {
  id: string;
  title: string;
  price: number;
  currency: Currency;
  productUrl: string;
  source: string;
  imageUrl: string;
}

export interface RawProductData {
  titleText: string;
  priceText: string;
  imageUrl: string;
  productUrl: string;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function normalizeProduct(raw: RawProductData): Product {
  const { price, currency } = parsePrice(raw.priceText);
  return {
    id: slugify(raw.titleText),
    title: raw.titleText,
    price,
    currency,
    productUrl: raw.productUrl,
    source: 'automationexercise.com',
    imageUrl: raw.imageUrl,
  };
}

export function filterProducts(
  products: Product[],
  query: string,
  maxPrice?: number
): Product[] {
  const lowerQuery = query.toLowerCase();
  return products.filter((p) => {
    const matchesQuery = !query || p.title.toLowerCase().includes(lowerQuery);
    const matchesPrice = maxPrice === undefined || p.price <= maxPrice;
    return matchesQuery && matchesPrice;
  });
}

export function selectProduct(
  products: Product[],
  policy: SelectionPolicy,
  selectedId?: string
): Product | null {
  if (products.length === 0) return null;

  if (policy === SelectionPolicy.USER_SELECTED && selectedId) {
    return products.find((p) => p.id === selectedId) || null;
  }

  // CHEAPEST: sort ascending and return first
  const sorted = [...products].sort((a, b) => a.price - b.price);
  return sorted[0];
}
