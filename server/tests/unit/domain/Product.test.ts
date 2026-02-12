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
    expect(slugify('Blue Top')).toBe('blue-top');
  });

  it('handles special characters', () => {
    expect(slugify('Men Tshirt (Premium)')).toBe('men-tshirt-premium');
  });

  it('handles multiple spaces', () => {
    expect(slugify('Fancy  Green  Top')).toBe('fancy-green-top');
  });
});

describe('normalizeProduct', () => {
  it('normalizes raw product data correctly', () => {
    const result = normalizeProduct({
      titleText: 'Wireless Headphones',
      priceText: '$79.99',
      imageUrl: 'https://images.unsplash.com/photo-headphones',
      productUrl: 'https://navo-cart.vercel.app/product/prod-elec-001',
    });

    expect(result).toEqual({
      id: 'wireless-headphones',
      title: 'Wireless Headphones',
      price: 79.99,
      currency: Currency.USD,
      productUrl: 'https://navo-cart.vercel.app/product/prod-elec-001',
      source: 'navo-cart.vercel.app',
      imageUrl: 'https://images.unsplash.com/photo-headphones',
    });
  });
});

const mockProducts: Product[] = [
  {
    id: 'blue-top',
    title: 'Blue Top',
    price: 29.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'navo-cart.vercel.app',
    imageUrl: '',
  },
  {
    id: 'men-tshirt',
    title: 'Men Tshirt',
    price: 19.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'navo-cart.vercel.app',
    imageUrl: '',
  },
  {
    id: 'sleeveless-dress',
    title: 'Sleeveless Dress',
    price: 49.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'navo-cart.vercel.app',
    imageUrl: '',
  },
  {
    id: 'stylish-dress',
    title: 'Stylish Dress',
    price: 89.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'navo-cart.vercel.app',
    imageUrl: '',
  },
  {
    id: 'winter-top',
    title: 'Winter Top',
    price: 34.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'navo-cart.vercel.app',
    imageUrl: '',
  },
  {
    id: 'fancy-green-top',
    title: 'Fancy Green Top',
    price: 39.99,
    currency: Currency.USD,
    productUrl: '',
    source: 'navo-cart.vercel.app',
    imageUrl: '',
  },
];

describe('filterProducts', () => {
  it('returns all products when query is empty', () => {
    const result = filterProducts(mockProducts, '');
    expect(result).toHaveLength(6);
  });

  it('filters by "top" returns three products', () => {
    const result = filterProducts(mockProducts, 'top');
    expect(result).toHaveLength(3);
    expect(result.map((p) => p.id).sort()).toEqual([
      'blue-top',
      'fancy-green-top',
      'winter-top',
    ]);
  });

  it('filters case-insensitively', () => {
    const result = filterProducts(mockProducts, 'TOP');
    expect(result).toHaveLength(3);
  });

  it('filters by "dress" returns 2 dress products', () => {
    const result = filterProducts(mockProducts, 'dress');
    expect(result).toHaveLength(2);
  });

  it('filters by maxPrice=29.99', () => {
    const result = filterProducts(mockProducts, '', 29.99);
    expect(result).toHaveLength(2);
    expect(result.map((p) => p.id).sort()).toEqual([
      'blue-top',
      'men-tshirt',
    ]);
  });

  it('combines query and maxPrice', () => {
    const result = filterProducts(mockProducts, 'top', 34.99);
    expect(result).toHaveLength(2);
    expect(result.map((p) => p.id).sort()).toEqual([
      'blue-top',
      'winter-top',
    ]);
  });

  it('returns empty array when no matches', () => {
    const result = filterProducts(mockProducts, 'xyz');
    expect(result).toHaveLength(0);
  });
});

describe('selectProduct', () => {
  it('CHEAPEST returns cheapest product', () => {
    const result = selectProduct(mockProducts, SelectionPolicy.CHEAPEST);
    expect(result?.id).toBe('men-tshirt');
    expect(result?.price).toBe(19.99);
  });

  it('USER_SELECTED returns correct product', () => {
    const result = selectProduct(
      mockProducts,
      SelectionPolicy.USER_SELECTED,
      'blue-top'
    );
    expect(result?.id).toBe('blue-top');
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
