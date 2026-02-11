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

  // automationexercise.com uses "Rs. 500" format
  let currency = Currency.INR;
  let numericPart = trimmed;

  // Strip "Rs." or "Rs" prefix (case-insensitive)
  const rsMatch = numericPart.match(/^Rs\.?\s*/i);
  if (rsMatch) {
    currency = Currency.INR;
    numericPart = numericPart.slice(rsMatch[0].length);
  }

  // Remove commas (e.g., "1,299")
  numericPart = numericPart.replace(/,/g, '').trim();

  // Validate: must be a positive number pattern
  if (!/^\d+\.?\d*$/.test(numericPart)) {
    throw new PriceParseError(trimmed);
  }

  const price = parseFloat(numericPart);
  if (!isFinite(price) || price < 0) {
    throw new PriceParseError(trimmed);
  }

  return { price, currency };
}
