import { describe, it, expect } from 'vitest';
import { createCart, addToCart, calculateSubtotal } from '../../../src/domain/Cart.js';
import { Product } from '../../../src/domain/Product.js';
import { Currency } from '../../../src/domain/types.js';

const mockProduct: Product = {
  id: 'sauce-labs-backpack',
  title: 'Sauce Labs Backpack',
  price: 29.99,
  currency: Currency.USD,
  productUrl: '',
  source: 'saucedemo.com',
  imageUrl: '',
};

const mockProduct2: Product = {
  id: 'sauce-labs-onesie',
  title: 'Sauce Labs Onesie',
  price: 7.99,
  currency: Currency.USD,
  productUrl: '',
  source: 'saucedemo.com',
  imageUrl: '',
};

describe('Cart', () => {
  it('createCart returns empty cart', () => {
    const cart = createCart();
    expect(cart.items).toHaveLength(0);
    expect(cart.totalItems).toBe(0);
    expect(cart.subtotal).toBe(0);
  });

  it('addToCart adds product correctly', () => {
    const cart = addToCart(createCart(), mockProduct);
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].product.id).toBe('sauce-labs-backpack');
    expect(cart.items[0].quantity).toBe(1);
    expect(cart.totalItems).toBe(1);
    expect(cart.subtotal).toBe(29.99);
  });

  it('addToCart same product twice increments quantity', () => {
    let cart = addToCart(createCart(), mockProduct);
    cart = addToCart(cart, mockProduct);
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(2);
    expect(cart.totalItems).toBe(2);
    expect(cart.subtotal).toBe(59.98);
  });

  it('addToCart multiple products', () => {
    let cart = addToCart(createCart(), mockProduct);
    cart = addToCart(cart, mockProduct2);
    expect(cart.items).toHaveLength(2);
    expect(cart.totalItems).toBe(2);
    expect(cart.subtotal).toBe(37.98);
  });

  it('calculateSubtotal with empty cart returns 0', () => {
    expect(calculateSubtotal(createCart())).toBe(0);
  });

  it('calculateSubtotal with multiple items', () => {
    let cart = addToCart(createCart(), mockProduct, 2);
    cart = addToCart(cart, mockProduct2, 3);
    // 29.99 * 2 + 7.99 * 3 = 59.98 + 23.97 = 83.95
    expect(calculateSubtotal(cart)).toBe(83.95);
  });
});
