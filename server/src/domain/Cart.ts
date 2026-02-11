import { Product } from './Product.js';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
}

export function createCart(): Cart {
  return { items: [], totalItems: 0, subtotal: 0 };
}

export function addToCart(cart: Cart, product: Product, quantity = 1): Cart {
  const existingIndex = cart.items.findIndex((i) => i.product.id === product.id);
  const newItems = [...cart.items];

  if (existingIndex >= 0) {
    newItems[existingIndex] = {
      ...newItems[existingIndex],
      quantity: newItems[existingIndex].quantity + quantity,
    };
  } else {
    newItems.push({ product, quantity });
  }

  return {
    items: newItems,
    totalItems: newItems.reduce((sum, i) => sum + i.quantity, 0),
    subtotal: calculateSubtotal({ items: newItems, totalItems: 0, subtotal: 0 }),
  };
}

export function calculateSubtotal(cart: Cart): number {
  return parseFloat(
    cart.items
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
      .toFixed(2)
  );
}
