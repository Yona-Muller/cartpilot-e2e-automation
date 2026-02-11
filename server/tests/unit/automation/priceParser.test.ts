import { describe, it, expect } from 'vitest';
import { parsePrice, PriceParseError } from '../../../src/automation/helpers/priceParser.js';
import { Currency } from '../../../src/domain/types.js';

describe('parsePrice', () => {
  it('parses "Rs. 500" correctly', () => {
    const result = parsePrice('Rs. 500');
    expect(result).toEqual({ price: 500, currency: Currency.INR });
  });

  it('parses "Rs. 1000" correctly', () => {
    const result = parsePrice('Rs. 1000');
    expect(result).toEqual({ price: 1000, currency: Currency.INR });
  });

  it('parses "Rs.400" without space', () => {
    const result = parsePrice('Rs.400');
    expect(result).toEqual({ price: 400, currency: Currency.INR });
  });

  it('parses "Rs 700" without dot', () => {
    const result = parsePrice('Rs 700');
    expect(result).toEqual({ price: 700, currency: Currency.INR });
  });

  it('parses price with commas "Rs. 1,299"', () => {
    const result = parsePrice('Rs. 1,299');
    expect(result).toEqual({ price: 1299, currency: Currency.INR });
  });

  it('parses decimal price "Rs. 599.50"', () => {
    const result = parsePrice('Rs. 599.50');
    expect(result).toEqual({ price: 599.5, currency: Currency.INR });
  });

  it('parses plain number as INR', () => {
    const result = parsePrice('500');
    expect(result).toEqual({ price: 500, currency: Currency.INR });
  });

  it('parses "Rs. 0" as zero', () => {
    const result = parsePrice('Rs. 0');
    expect(result).toEqual({ price: 0, currency: Currency.INR });
  });

  it('trims whitespace', () => {
    const result = parsePrice('  Rs. 350  ');
    expect(result).toEqual({ price: 350, currency: Currency.INR });
  });

  it('case-insensitive "rs. 250"', () => {
    const result = parsePrice('rs. 250');
    expect(result).toEqual({ price: 250, currency: Currency.INR });
  });

  it('throws on empty string', () => {
    expect(() => parsePrice('')).toThrow(PriceParseError);
  });

  it('throws on "abc"', () => {
    expect(() => parsePrice('abc')).toThrow(PriceParseError);
  });

  it('throws on negative price', () => {
    expect(() => parsePrice('Rs. -500')).toThrow(PriceParseError);
  });
});
