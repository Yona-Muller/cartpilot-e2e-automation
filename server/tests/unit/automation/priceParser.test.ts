import { describe, it, expect } from 'vitest';
import { parsePrice, PriceParseError } from '../../../src/automation/helpers/priceParser.js';
import { Currency } from '../../../src/domain/types.js';

describe('parsePrice', () => {
  it('parses "$29.99" correctly', () => {
    const result = parsePrice('$29.99');
    expect(result).toEqual({ price: 29.99, currency: Currency.USD });
  });

  it('parses "$999.99" correctly', () => {
    const result = parsePrice('$999.99');
    expect(result).toEqual({ price: 999.99, currency: Currency.USD });
  });

  it('parses "$5.00" correctly', () => {
    const result = parsePrice('$5.00');
    expect(result).toEqual({ price: 5, currency: Currency.USD });
  });

  it('parses price with commas "$1,299.99"', () => {
    const result = parsePrice('$1,299.99');
    expect(result).toEqual({ price: 1299.99, currency: Currency.USD });
  });

  it('parses whole number "$500"', () => {
    const result = parsePrice('$500');
    expect(result).toEqual({ price: 500, currency: Currency.USD });
  });

  it('parses plain number without dollar sign', () => {
    const result = parsePrice('500');
    expect(result).toEqual({ price: 500, currency: Currency.USD });
  });

  it('parses "$0" as zero', () => {
    const result = parsePrice('$0');
    expect(result).toEqual({ price: 0, currency: Currency.USD });
  });

  it('trims whitespace', () => {
    const result = parsePrice('  $35.50  ');
    expect(result).toEqual({ price: 35.5, currency: Currency.USD });
  });

  it('throws on empty string', () => {
    expect(() => parsePrice('')).toThrow(PriceParseError);
  });

  it('throws on "abc"', () => {
    expect(() => parsePrice('abc')).toThrow(PriceParseError);
  });

  it('throws on negative price', () => {
    expect(() => parsePrice('$-500')).toThrow(PriceParseError);
  });
});
