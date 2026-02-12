// This file is kept for backward compatibility.
// In the NovaCart flow, payment is handled as step 2 of the CheckoutPage wizard.
// See CheckoutStepOnePage.ts which now handles the full 3-step checkout.
export { CheckoutPage as PaymentPage } from './CheckoutStepOnePage.js';
