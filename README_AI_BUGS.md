# AI-Generated Bugs & Fixes — CartPilot E2E Automation

This document catalogs specific cases where AI (Claude Code) produced incorrect, risky, or flawed recommendations during the development of CartPilot, and how each issue was identified and resolved.

---

## Bug #1 — Unstable CSS Class Selectors

| | |
|---|---|
| **Severity** | High |
| **Category** | Selectors |
| **Root Cause** | AI relied on CSS classes from automationexercise.com that are tied to styling, not to testing |
| **Impact** | Tests break on any CSS/layout change — completely unreliable for CI |

### AI-Generated Code (Before)

```typescript
// selectors.ts — AI wrote CSS-class-based selectors
export const SELECTORS = {
  products: {
    productCard: '.features_items .col-sm-4',
    productName: '.productinfo p',
    productPrice: '.productinfo h2',
    addToCart: '.add-to-cart',
  },
  cart: {
    cartTable: '#cart_info_table',
    cartRow: '#cart_info_table tbody tr',
    cartProductName: '.cart_description h4 a',
    cartPrice: '.cart_price p',
    checkoutBtn: '.btn.btn-default.check_out',
  },
  login: {
    emailInput: 'input[data-qa="login-email"]',
    passwordInput: 'input[data-qa="login-password"]',
    loginBtn: 'button[data-qa="login-button"]',
  },
};
```

### Why It's Wrong

CSS classes like `.features_items`, `.productinfo`, and `.cart_description` exist to serve the UI framework's styling needs. They are:

- **Not stable** — any CSS refactor, component library upgrade, or redesign will rename or remove them.
- **Not semantic** — `.col-sm-4` describes a Bootstrap grid column, not a product card.
- **Not portable** — these selectors are specific to automationexercise.com and break immediately on NovaCart.

### Fixed Code (After)

```typescript
// selectors.ts — replaced with data-testid attributes
export const SELECTORS = {
  products: {
    productCard: '[data-testid="product-card"]',
    productTitle: '[data-testid="product-title"]',
    productPrice: '[data-testid="product-price"]',
    productGrid: '[data-testid="product-grid"]',
  },
  cart: {
    item: '[data-testid="cart-item"]',
    itemTitle: '[data-testid="cart-item-title"]',
    itemPrice: '[data-testid="cart-item-price"]',
    checkoutBtn: '[data-testid="cart-checkout"]',
  },
  login: {
    email: '[data-testid="login-email"]',
    password: '[data-testid="login-password"]',
    submitBtn: '[data-testid="login-submit"]',
  },
};
```

### How It Was Fixed

All selectors were rewritten by reading the NovaCart React source code directly and extracting every `data-testid` attribute. The full selector map now lives in `server/src/automation/selectors.ts` with 80+ `data-testid`-based selectors organized by page section.

---

## Bug #2 — `waitForNetworkIdle` Causes Flaky Timeouts on SPA

| | |
|---|---|
| **Severity** | High |
| **Category** | Waits / Timing |
| **Root Cause** | AI used `networkidle` as the default wait strategy for every navigation |
| **Impact** | Random timeout failures (30s+) because React SPAs maintain open connections |

### AI-Generated Code (Before)

```typescript
// BasePage.ts — AI used networkidle after every navigation
async navigate(): Promise<void> {
  await this.page.goto(url, { waitUntil: 'networkidle' });
}

// InventoryPage.ts — AI waited for network idle after search
async searchProducts(query: string): Promise<void> {
  await this.fill(SELECTORS.header.searchInput, query);
  await this.click(SELECTORS.header.searchSubmit);
  await this.page.waitForLoadState('networkidle');
}
```

### Why It's Wrong

`waitForLoadState('networkidle')` waits until there are no network connections for 500ms. This is problematic for SPAs because:

- **React apps often keep connections open** — analytics, WebSocket heartbeats, background API polling.
- **It's non-deterministic** — sometimes passes in 1s, sometimes times out at 30s.
- **It doesn't guarantee UI readiness** — the network may be idle before React has finished rendering, or the network may never be fully idle.

This is a well-known Playwright anti-pattern for modern SPAs.

### Fixed Code (After)

```typescript
// BasePage.ts — use domcontentloaded (fast, reliable)
async navigate(): Promise<void> {
  await this.page.goto(url, { waitUntil: 'domcontentloaded' });
}

// InventoryPage.ts — wait for the actual UI element, not network
async searchProducts(query: string): Promise<void> {
  await this.fill(SELECTORS.header.searchInput, query);
  await this.click(SELECTORS.header.searchSubmit);
  await this.page.waitForSelector(SELECTORS.products.productGrid, {
    state: 'visible',
    timeout: config.browser.defaultTimeoutMs,
  });
}
```

### How It Was Fixed

Replaced all `networkidle` waits with explicit `waitForSelector` calls targeting specific `data-testid` elements that confirm the page is ready. For example:
- After search → wait for `[data-testid="product-grid"]`
- After login → wait for `[data-testid="header-account-btn"]`
- After add to cart → wait for `[data-testid="product-added-message"]`

This approach is deterministic, fast, and resilient.

---

## Bug #3 — Wrong `maxPrice` in Integration Test

| | |
|---|---|
| **Severity** | Medium |
| **Category** | Test Data |
| **Root Cause** | AI assumed product prices without checking real site data |
| **Impact** | Integration test always fails — 0 products match the filter |

### AI-Generated Code (Before)

```typescript
// fullFlow.test.ts — AI assumed headphones cost under $200
const response = await request(app)
  .post('/api/search')
  .send({ query: 'headphones', maxPrice: 200 });

expect(response.body.products.length).toBeGreaterThan(0); // FAILS — 0 products
```

### Why It's Wrong

AI doesn't know runtime data. On NovaCart, headphone products are priced at $299.99+, so a `maxPrice: 200` filter returns zero results. The test assertion `toBeGreaterThan(0)` always fails.

### Fixed Code (After)

```typescript
// fullFlow.test.ts — adjusted to match actual NovaCart price range
const response = await request(app)
  .post('/api/search')
  .send({ query: 'headphones', maxPrice: 2000 });

expect(response.body.products.length).toBeGreaterThan(0); // PASSES
```

### How It Was Fixed

Ran a manual search on NovaCart, observed actual product prices, and adjusted `maxPrice` to `2000` to ensure the test matches real data. Added a comment explaining why the threshold was chosen.

**Lesson:** Always validate AI-generated test data against the actual target environment.

---

## Bug #4 — Checkout Flow Architecture Mismatch

| | |
|---|---|
| **Severity** | High |
| **Category** | Page Object Architecture |
| **Root Cause** | AI copied the multi-page checkout architecture from automationexercise.com onto a single-page wizard |
| **Impact** | Navigation errors, missing steps, `page.goto()` calls to non-existent routes |

### AI-Generated Code (Before)

```typescript
// AI created separate page objects for checkout and payment
class CheckoutPage extends BasePage {
  protected readonly pageUrl = '/checkout';
  // ... fills checkout form, clicks "Place Order"
}

class PaymentPage extends BasePage {
  protected readonly pageUrl = '/payment';
  // ... fills payment form on a SEPARATE page
}

// PurchaseService.ts — AI flow assumed separate pages
StepName.PROCEEDING_TO_CHECKOUT,  // navigate to /checkout
StepName.PLACING_ORDER,           // click "Place Order" button
StepName.FILLING_PAYMENT,         // navigate to /payment (DOESN'T EXIST)
StepName.COMPLETING_ORDER,        // submit payment form
```

### Why It's Wrong

NovaCart uses a **single-page 3-step wizard** at `/checkout`:
1. **Step 1:** Shipping form
2. **Step 2:** Payment form
3. **Step 3:** Review & Confirm

There is no separate `/payment` page. There is no "Place Order" button between checkout and payment — the wizard advances via "Continue" buttons. The `PLACING_ORDER` step simply doesn't exist in NovaCart's UX.

### Fixed Code (After)

```typescript
// Single CheckoutPage handles all 3 wizard steps
class CheckoutPage extends BasePage {
  protected readonly pageUrl = '/checkout';

  async fillShippingForm(): Promise<void> { /* Step 1 */ }
  async submitShipping(): Promise<void> { /* Advances to Step 2 */ }
  async fillPaymentForm(): Promise<void> { /* Step 2 */ }
  async submitPayment(): Promise<void> { /* Advances to Step 3 */ }
  async confirmOrder(): Promise<void> { /* Step 3: review + place order */ }
}

// PurchaseService.ts — fixed flow
StepName.PROCEEDING_TO_CHECKOUT,  // fill shipping (step 1)
StepName.FILLING_PAYMENT,         // fill payment (step 2)
StepName.COMPLETING_ORDER,        // review + confirm (step 3)
```

### How It Was Fixed

Read the NovaCart client source code to understand the checkout wizard component, removed the separate `PaymentPage` class, eliminated the `PLACING_ORDER` step, and consolidated everything into a single `CheckoutPage` class with methods for each wizard step.

---

## Bug #5 — WebFetch Cannot Analyze Client-Side Rendered SPAs

| | |
|---|---|
| **Severity** | Medium |
| **Category** | Development Tooling |
| **Root Cause** | AI attempted to fetch and parse a React SPA via HTTP to discover selectors |
| **Impact** | Zero useful data extracted — wasted development time |

### What AI Did

When tasked with mapping NovaCart's selectors, Claude Code used its `WebFetch` tool to load `https://navo-cart.vercel.app` and extract DOM structure. The response was:

```html
<!DOCTYPE html>
<html>
  <head><title>NovaCart Marketplace</title></head>
  <body>
    <div id="root"></div>
    <script src="/static/js/main.abc123.js"></script>
  </body>
</html>
```

No product cards, no forms, no `data-testid` attributes — just an empty shell.

### Why It's Wrong

NovaCart is a React SPA. All content is rendered client-side by JavaScript after the initial HTML loads. A simple HTTP fetch only returns the static HTML shell — it does not execute JavaScript, so none of the React components are rendered.

### How It Was Fixed

Instead of fetching the deployed site, the NovaCart client source code was read directly from the local filesystem. All `data-testid` attributes, component structures, form field names, and route definitions were extracted from the React JSX source files. This produced the complete and accurate selector map now in `selectors.ts`.

**Lesson:** Never rely on HTTP-based tools to analyze SPAs. Use source code or a real browser (DevTools / Playwright) instead.

---

## Summary Table

| # | Bug | Category | Severity | AI Root Cause | Fix |
|---|-----|----------|----------|---------------|-----|
| 1 | CSS class selectors | Selectors | High | Relied on styling classes instead of test-specific attributes | Rewrote all selectors to `data-testid` |
| 2 | `networkidle` waits | Timing | High | Applied static-site wait strategy to a live SPA | Replaced with `waitForSelector` on specific elements |
| 3 | Wrong `maxPrice: 200` | Test Data | Medium | Assumed prices without checking real data | Adjusted to `maxPrice: 2000` from actual site data |
| 4 | Multi-page checkout | Architecture | High | Copied old site's page structure to a different site | Consolidated into single wizard-based `CheckoutPage` |
| 5 | WebFetch on SPA | Tooling | Medium | Used HTTP fetch on a client-rendered React app | Read React source code directly for selectors |

---

## Key Takeaways

1. **AI doesn't know runtime data.** It generates plausible but untested values. Always validate test data against the actual target environment.
2. **AI maps patterns, not understanding.** It saw "checkout" and "payment" and assumed they're separate pages — because that's what the old site had. Always verify the target site's actual UX.
3. **`data-testid` is non-negotiable.** CSS selectors are a maintenance nightmare. Stable automation requires selectors that are decoupled from styling.
4. **`networkidle` is an anti-pattern for SPAs.** Use explicit element-based waits (`waitForSelector`) that confirm the specific UI state you need.
5. **AI web-fetching tools can't see SPAs.** Use source code or browser DevTools for client-rendered applications.
