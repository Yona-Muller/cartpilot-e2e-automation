import { describe, it, expect } from 'vitest';
import {
  normalizeProduct,
  filterProducts,
  selectProduct,
  slugify,
  Product,
} from '../../../src/domain/Product.js';
import { Currency, SelectionPolicy } from '../../../src/domain/types.js';

describe('slugify', () => {
  it('converts title to lowercase slug', () => {
    expect(slugify('Sauce Labs Backpack')).toBe('sauce-labs-backpack');
  });

  it('handles special characters', () => {
    expect(slugify('Test.allTheThings() T-Shirt (Red)')).toBe(
      'testallthethings-t-shirt-red'
    );
  });
});

describe('normalizeProduct', () => {
  it('normalizes raw product data correctly', () => {
    const result = normalizeProduct({
      titleText: 'Sauce Labs Backpack',
      priceText: '$29.99',
      imageUrl: 'https://example.com/img.png',
      productUrl: 'https://www.saucedemo.com/inventory-item.html?id=4',
    });

    expect(result).toEqual({
      id: 'sauce-labs-backpack',
      title: 'Sauce Labs Backpack',
      price: 29.99,
      currency: Currency.USD,
      productUrl: 'https://www.saucedemo.com/inventory-item.html?id=4',
      source: 'saucedemo.com',
      imageUrl: 'https://example.com/img.png',
    });
  });
});

const mockProducts: Product[] = [
  {
    id: 'sauce-labs-backpack',
    title: 'Sauce Labs Backpack',
    price: 29.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'saucedemo.com',
    imageUrl: '',
  },
  {
    id: 'sauce-labs-bike-light',
    title: 'Sauce Labs Bike Light',
    price: 9.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'saucedemo.com',
    imageUrl: '',
  },
  {
    id: 'sauce-labs-onesie',
    title: 'Sauce Labs Onesie',
    price: 7.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'saucedemo.com',
    imageUrl: '',
  },
  {
    id: 'sauce-labs-bolt-t-shirt',
    title: 'Sauce Labs Bolt T-Shirt',
    price: 15.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'saucedemo.com',
    imageUrl: '',
  },
  {
    id: 'sauce-labs-fleece-jacket',
    title: 'Sauce Labs Fleece Jacket',
    price: 49.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'saucedemo.com',
    imageUrl: '',
  },
  {
    id: 'testallthethings-t-shirt-red',
    title: 'Test.allTheThings() T-Shirt (Red)',
    price: 15.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'saucedemo.com',
    imageUrl: '',
  },
];

describe('filterProducts', () => {
  it('returns all products when query is empty', () => {
    const result = filterProducts(mockProducts, '');
    expect(result).toHaveLength(6);
  });

  it('filters by "backpack" returns one product', () => {
    const result = filterProducts(mockProducts, 'backpack');
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Sauce Labs Backpack');
  });

  it('filters case-insensitively', () => {
    const result = filterProducts(mockProducts, 'BACKPACK');
    expect(result).toHaveLength(1);
  });

  it('filters by "sauce" returns 5 Sauce Labs products', () => {
    const result = filterProducts(mockProducts, 'sauce');
    expect(result).toHaveLength(5);
  });

  it('filters by maxPrice=10', () => {
    const result = filterProducts(mockProducts, '', 10);
    expect(result).toHaveLength(2);
    expect(result.map((p) => p.id).sort()).toEqual([
      'sauce-labs-bike-light',
      'sauce-labs-onesie',
    ]);
  });

  it('combines query and maxPrice', () => {
    const result = filterProducts(mockProducts, 'sauce', 10);
    expect(result).toHaveLength(2);
  });

  it('returns empty array when no matches', () => {
    const result = filterProducts(mockProducts, 'xyz');
    expect(result).toHaveLength(0);
  });
});

describe('selectProduct', () => {
  it('CHEAPEST returns cheapest product', () => {
    const result = selectProduct(mockProducts, SelectionPolicy.CHEAPEST);
    expect(result?.id).toBe('sauce-labs-onesie');
    expect(result?.price).toBe(7.99);
  });

  it('USER_SELECTED returns correct product', () => {
    const result = selectProduct(
      mockProducts,
      SelectionPolicy.USER_SELECTED,
      'sauce-labs-backpack'
    );
    expect(result?.id).toBe('sauce-labs-backpack');
  });

  it('USER_SELECTED with invalid id returns null', () => {
    const result = selectProduct(
      mockProducts,
      SelectionPolicy.USER_SELECTED,
      'nonexistent'
    );
    expect(result).toBeNull();
  });

  it('returns null for empty array', () => {
    const result = selectProduct([], SelectionPolicy.CHEAPEST);
    expect(result).toBeNull();
  });
});
