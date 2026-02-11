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
      titleText: 'Blue Top',
      priceText: 'Rs. 500',
      imageUrl: 'https://automationexercise.com/get_product_picture/1',
      productUrl: 'https://automationexercise.com/product_details/1',
    });

    expect(result).toEqual({
      id: 'blue-top',
      title: 'Blue Top',
      price: 500,
      currency: Currency.INR,
      productUrl: 'https://automationexercise.com/product_details/1',
      source: 'automationexercise.com',
      imageUrl: 'https://automationexercise.com/get_product_picture/1',
    });
  });
});

const mockProducts: Product[] = [
  {
    id: 'blue-top',
    title: 'Blue Top',
    price: 500,
    currency: Currency.INR,
    productUrl: '',
    source: 'automationexercise.com',
    imageUrl: '',
  },
  {
    id: 'men-tshirt',
    title: 'Men Tshirt',
    price: 400,
    currency: Currency.INR,
    productUrl: '',
    source: 'automationexercise.com',
    imageUrl: '',
  },
  {
    id: 'sleeveless-dress',
    title: 'Sleeveless Dress',
    price: 1000,
    currency: Currency.INR,
    productUrl: '',
    source: 'automationexercise.com',
    imageUrl: '',
  },
  {
    id: 'stylish-dress',
    title: 'Stylish Dress',
    price: 1500,
    currency: Currency.INR,
    productUrl: '',
    source: 'automationexercise.com',
    imageUrl: '',
  },
  {
    id: 'winter-top',
    title: 'Winter Top',
    price: 600,
    currency: Currency.INR,
    productUrl: '',
    source: 'automationexercise.com',
    imageUrl: '',
  },
  {
    id: 'fancy-green-top',
    title: 'Fancy Green Top',
    price: 700,
    currency: Currency.INR,
    productUrl: '',
    source: 'automationexercise.com',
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

  it('filters by maxPrice=500', () => {
    const result = filterProducts(mockProducts, '', 500);
    expect(result).toHaveLength(2);
    expect(result.map((p) => p.id).sort()).toEqual([
      'blue-top',
      'men-tshirt',
    ]);
  });

  it('combines query and maxPrice', () => {
    const result = filterProducts(mockProducts, 'top', 600);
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
    expect(result?.price).toBe(400);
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
