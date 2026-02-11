import { describe, it, expect } from 'vitest';
import { parsePrice, PriceParseError } from '../../../src/automation/helpers/priceParser.js';
import { Currency } from '../../../src/domain/types.js';

describe('parsePrice', () => {
  it('parses "$29.99" correctly', () => {
    const result = parsePrice('$29.99');
    expect(result).toEqual({ price: 29.99, currency: Currency.USD });
  });

  it('parses "$7.99" correctly', () => {
    const result = parsePrice('$7.99');
    expect(result).toEqual({ price: 7.99, currency: Currency.USD });
  });

  it('parses price without dollar sign', () => {
    const result = parsePrice('29.99');
    expect(result).toEqual({ price: 29.99, currency: Currency.USD });
  });

  it('parses price with commas', () => {
    const result = parsePrice('$1,299.99');
    expect(result).toEqual({ price: 1299.99, currency: Currency.USD });
  });

  it('parses "$0.00"', () => {
    const result = parsePrice('$0.00');
    expect(result).toEqual({ price: 0, currency: Currency.USD });
  });

  it('parses integer price', () => {
    const result = parsePrice('$10');
    expect(result).toEqual({ price: 10, currency: Currency.USD });
  });

  it('trims whitespace', () => {
    const result = parsePrice('  $15.99  ');
    expect(result).toEqual({ price: 15.99, currency: Currency.USD });
  });

  it('throws on empty string', () => {
    expect(() => parsePrice('')).toThrow(PriceParseError);
  });

  it('throws on "abc"', () => {
    expect(() => parsePrice('abc')).toThrow(PriceParseError);
  });

  it('throws on negative price', () => {
    expect(() => parsePrice('$-5.00')).toThrow(PriceParseError);
  });
});
