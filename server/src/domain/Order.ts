import { Cart } from './Cart.js';
import { OrderStatus } from './types.js';

export interface ShippingDetails {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface Order {
  id: string;
  cart: Cart;
  shipping: ShippingDetails;
  status: OrderStatus;
  screenshotPath?: string;
  createdAt: Date;
  completedAt?: Date;
  error?: string;
}
