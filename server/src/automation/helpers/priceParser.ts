import { Currency } from '../../domain/types.js';

export interface ParsedPrice {
  price: number;
  currency: Currency;
}

export class PriceParseError extends Error {
  constructor(input: string) {
    super(`Cannot parse price from: "${input}"`);
    this.name = 'PriceParseError';
  }
}

export function parsePrice(priceText: string): ParsedPrice {
  if (!priceText || typeof priceText !== 'string') {
    throw new PriceParseError(String(priceText));
  }

  const trimmed = priceText.trim();
  if (!trimmed) {
    throw new PriceParseError(trimmed);
  }

  // NovaCart uses "$XX.XX" format
  let numericPart = trimmed;

  // Strip "$" prefix
  if (numericPart.startsWith('$')) {
    numericPart = numericPart.slice(1);
  }

  // Remove commas (e.g., "1,299.99")
  numericPart = numericPart.replace(/,/g, '').trim();

  // Validate: must be a positive number pattern
  if (!/^\d+\.?\d*$/.test(numericPart)) {
    throw new PriceParseError(trimmed);
  }

  const price = parseFloat(numericPart);
  if (!isFinite(price) || price < 0) {
    throw new PriceParseError(trimmed);
  }

  return { price, currency: Currency.USD };
}
