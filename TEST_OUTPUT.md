# Test Output — CartPilot E2E Automation

> Generated on: 2026-02-15
> Node.js: v20.20.0 | Vitest: v1.6.1

---

## Unit Tests — Full Output

```
 RUN  v1.6.1 /home/yona/Documents/cartpilot-e2e-automation

 ✓ server/tests/unit/automation/retry.test.ts > withRetry > succeeds on first try without retry
 ✓ server/tests/unit/domain/Cart.test.ts > Cart > createCart returns empty cart
 ✓ server/tests/unit/domain/Cart.test.ts > Cart > addToCart adds product correctly
 ✓ server/tests/unit/domain/Cart.test.ts > Cart > addToCart same product twice increments quantity
 ✓ server/tests/unit/domain/Cart.test.ts > Cart > addToCart multiple products
 ✓ server/tests/unit/domain/Cart.test.ts > Cart > calculateSubtotal with empty cart returns 0
 ✓ server/tests/unit/domain/Cart.test.ts > Cart > calculateSubtotal with multiple items
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > parses "$29.99" correctly
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > parses "$999.99" correctly
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > parses "$5.00" correctly
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > parses price with commas "$1,299.99"
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > parses whole number "$500"
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > parses plain number without dollar sign
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > parses "$0" as zero
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > trims whitespace
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > throws on empty string
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > throws on "abc"
 ✓ server/tests/unit/automation/priceParser.test.ts > parsePrice > throws on negative price
 ✓ server/tests/unit/domain/Product.test.ts > slugify > converts title to lowercase slug
 ✓ server/tests/unit/domain/Product.test.ts > slugify > handles special characters
 ✓ server/tests/unit/domain/Product.test.ts > slugify > handles multiple spaces
 ✓ server/tests/unit/domain/Product.test.ts > normalizeProduct > normalizes raw product data correctly
 ✓ server/tests/unit/domain/Product.test.ts > filterProducts > returns all products when query is empty
 ✓ server/tests/unit/domain/Product.test.ts > filterProducts > filters by "top" returns three products
 ✓ server/tests/unit/domain/Product.test.ts > filterProducts > filters case-insensitively
 ✓ server/tests/unit/domain/Product.test.ts > filterProducts > filters by "dress" returns 2 dress products
 ✓ server/tests/unit/domain/Product.test.ts > filterProducts > filters by maxPrice=29.99
 ✓ server/tests/unit/domain/Product.test.ts > filterProducts > combines query and maxPrice
 ✓ server/tests/unit/domain/Product.test.ts > filterProducts > returns empty array when no matches
 ✓ server/tests/unit/domain/Product.test.ts > selectProduct > CHEAPEST returns cheapest product
 ✓ server/tests/unit/domain/Product.test.ts > selectProduct > USER_SELECTED returns correct product
 ✓ server/tests/unit/domain/Product.test.ts > selectProduct > USER_SELECTED with invalid id returns null
 ✓ server/tests/unit/domain/Product.test.ts > selectProduct > returns null for empty array
 ✓ server/tests/unit/automation/retry.test.ts > withRetry > retries on failure and succeeds on second attempt
 ✓ server/tests/unit/automation/retry.test.ts > withRetry > throws after exhausting all attempts
 ✓ server/tests/unit/automation/retry.test.ts > withRetry > does not retry if retryableErrors returns false
 ✓ server/tests/unit/automation/retry.test.ts > withRetry > respects maxDelayMs cap

 Test Files  4 passed (4)
      Tests  37 passed (37)
   Start at  12:07:17
   Duration  610ms (transform 238ms, setup 0ms, collect 331ms, tests 102ms, environment 1ms, prepare 688ms)
```

---

## Test Breakdown by File

### `priceParser.test.ts` — 11 tests

| # | Test | Status |
|---|------|--------|
| 1 | parses "$29.99" correctly | PASS |
| 2 | parses "$999.99" correctly | PASS |
| 3 | parses "$5.00" correctly | PASS |
| 4 | parses price with commas "$1,299.99" | PASS |
| 5 | parses whole number "$500" | PASS |
| 6 | parses plain number without dollar sign | PASS |
| 7 | parses "$0" as zero | PASS |
| 8 | trims whitespace | PASS |
| 9 | throws on empty string | PASS |
| 10 | throws on "abc" | PASS |
| 11 | throws on negative price | PASS |

### `Product.test.ts` — 15 tests

| # | Test | Status |
|---|------|--------|
| 1 | slugify — converts title to lowercase slug | PASS |
| 2 | slugify — handles special characters | PASS |
| 3 | slugify — handles multiple spaces | PASS |
| 4 | normalizeProduct — normalizes raw product data correctly | PASS |
| 5 | filterProducts — returns all products when query is empty | PASS |
| 6 | filterProducts — filters by "top" returns three products | PASS |
| 7 | filterProducts — filters case-insensitively | PASS |
| 8 | filterProducts — filters by "dress" returns 2 dress products | PASS |
| 9 | filterProducts — filters by maxPrice=29.99 | PASS |
| 10 | filterProducts — combines query and maxPrice | PASS |
| 11 | filterProducts — returns empty array when no matches | PASS |
| 12 | selectProduct — CHEAPEST returns cheapest product | PASS |
| 13 | selectProduct — USER_SELECTED returns correct product | PASS |
| 14 | selectProduct — USER_SELECTED with invalid id returns null | PASS |
| 15 | selectProduct — returns null for empty array | PASS |

### `Cart.test.ts` — 6 tests

| # | Test | Status |
|---|------|--------|
| 1 | createCart returns empty cart | PASS |
| 2 | addToCart adds product correctly | PASS |
| 3 | addToCart same product twice increments quantity | PASS |
| 4 | addToCart multiple products | PASS |
| 5 | calculateSubtotal with empty cart returns 0 | PASS |
| 6 | calculateSubtotal with multiple items | PASS |

### `retry.test.ts` — 5 tests

| # | Test | Status |
|---|------|--------|
| 1 | succeeds on first try without retry | PASS |
| 2 | retries on failure and succeeds on second attempt | PASS |
| 3 | throws after exhausting all attempts | PASS |
| 4 | does not retry if retryableErrors returns false | PASS |
| 5 | respects maxDelayMs cap | PASS |

---

## Integration / E2E Tests

The integration tests in `server/tests/integration/fullFlow.test.ts` require a live browser (Playwright + Chromium) and a running NovaCart instance. They cover:

| # | Test | Timeout | What It Does |
|---|------|---------|-------------|
| 1 | searches for products on navo-cart.vercel.app | 60s | Launches browser, searches for "headphones", verifies product data (id, title, price, source) |
| 2 | searches, initiates purchase, and gets screenshot | 180s | Full E2E: search → select → add to cart → checkout → payment → confirm → screenshot |

These tests validate:
- Real browser automation against the live NovaCart site
- SSE progress tracking through all 13 purchase steps
- Screenshot file creation and serving via the API
- Product data normalization (price > 0, source = "navo-cart.vercel.app")

To run integration tests locally:

```bash
npx playwright install chromium
npx vitest run server/tests/integration
```

---

## Summary

```
┌────────────────────────────────────────────────────┐
│              TEST RESULTS SUMMARY                  │
├────────────────────────────────────────────────────┤
│  Unit Tests:         37 passed  /  37 total        │
│  Test Files:          4 passed  /   4 total        │
│  Duration:           610ms                         │
│  Status:             ALL PASSING                   │
└────────────────────────────────────────────────────┘
```
