import { describe, it, expect } from 'vitest';
import { createCart, addToCart, calculateSubtotal } from '../../../src/domain/Cart.js';
import { Product } from '../../../src/domain/Product.js';
import { Currency } from '../../../src/domain/types.js';

const mockProduct: Product = {
  id: 'blue-top',
  title: 'Blue Top',
  price: 500,
  currency: Currency.INR,
  productUrl: '',
  source: 'automationexercise.com',
  imageUrl: '',
};

const mockProduct2: Product = {
  id: 'men-tshirt',
  title: 'Men Tshirt',
  price: 400,
  currency: Currency.INR,
  productUrl: '',
  source: 'automationexercise.com',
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
    expect(cart.items[0].product.id).toBe('blue-top');
    expect(cart.items[0].quantity).toBe(1);
    expect(cart.totalItems).toBe(1);
    expect(cart.subtotal).toBe(500);
  });

  it('addToCart same product twice increments quantity', () => {
    let cart = addToCart(createCart(), mockProduct);
    cart = addToCart(cart, mockProduct);
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(2);
    expect(cart.totalItems).toBe(2);
    expect(cart.subtotal).toBe(1000);
  });

  it('addToCart multiple products', () => {
    let cart = addToCart(createCart(), mockProduct);
    cart = addToCart(cart, mockProduct2);
    expect(cart.items).toHaveLength(2);
    expect(cart.totalItems).toBe(2);
    expect(cart.subtotal).toBe(900);
  });

  it('calculateSubtotal with empty cart returns 0', () => {
    expect(calculateSubtotal(createCart())).toBe(0);
  });

  it('calculateSubtotal with multiple items', () => {
    let cart = addToCart(createCart(), mockProduct, 2);
    cart = addToCart(cart, mockProduct2, 3);
    // 500 * 2 + 400 * 3 = 1000 + 1200 = 2200
    expect(calculateSubtotal(cart)).toBe(2200);
  });
});
