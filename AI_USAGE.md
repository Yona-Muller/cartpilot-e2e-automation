# AI Usage Report — CartPilot E2E Automation

## AI Tools Used

| Tool               | Version / Model       | Purpose                                                                                                                        |
| ------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Claude Code**    | Claude Opus 4.6 (CLI) | Primary development assistant — architecture design, code generation, selector mapping, test writing, debugging, and migration |
| **GitHub Copilot** | VS Code Extension     | Inline code completions during development (autocompletion for repetitive patterns, TypeScript types)                          |

Claude Code was used throughout the full development lifecycle: project scaffolding, domain model design (Product, Cart, Order), Page Object Model implementation, service orchestration (SearchService, PurchaseService), selector mapping to `data-testid` attributes, unit/integration test creation, and the full migration from automationexercise.com to NovaCart.

GitHub Copilot assisted with boilerplate code and TypeScript type definitions but was not used for architectural decisions.

---

## Prompts Used (As Written)

### Prompt 1 — Site Migration

> אני רוצה שתשנה לי את האתר שממנו הוא לוקח את הדטה, שהוא ישתמש באתר https://navo-cart.vercel.app/

**What happened:** This prompt triggered a full-scale migration. Claude updated the base URL in config, rewrote all selectors from CSS class-based (`.features_items .col-sm-4`) to `data-testid`-based (`[data-testid="product-card"]`), adjusted the checkout flow from a multi-page process to a single-page 3-step wizard, rewrote the price parser for the new format, and updated all page objects and services.

**My involvement:** I manually verified every selector against the NovaCart source code and tested the full flow with `BROWSER_HEADLESS=false` to watch each step execute in real time.

### Prompt 2 — Browser Visibility During Automation

> תעשה שבשעת האוטומציה ייפתח החלון שבו האוטומציה נעשית ויראו איך הוא ממלא את כל השדות וכולי?

**What happened:** Claude changed `BROWSER_HEADLESS=false` in the `.env` file. Simple and correct — no issues here.

### Prompt 3 — README Generation

> תכתוב לי README.md הכולל: הוראות הרצה, משתני סביבה, תיאור זרימת האוטומציה

**What happened:** Claude generated the full README with architecture diagram, installation instructions, environment variable table, API endpoint documentation, the 13-step automation flow diagram, testing instructions, and the project structure tree. I reviewed it for accuracy and made minor wording adjustments.

---

## Incorrect / Risky AI Recommendations and How They Were Fixed

> For a detailed analysis of every AI-generated bug, including code diffs and root cause explanations, see **[README_AI_BUGS.md](README_AI_BUGS.md)**.

### 1. Unstable CSS Selectors (Instead of `data-testid`)

AI initially generated selectors based on CSS classes from automationexercise.com:

```typescript
// AI-generated — FRAGILE
productCard: '.features_items .col-sm-4',
productName: '.productinfo p',
addToCart: '.add-to-cart',
```

These selectors are coupled to styling and break on any CSS refactor. **Fixed** by mapping every selector to NovaCart's `data-testid` attributes, which are explicitly designed for automation stability.

### 2. Wrong `maxPrice` Threshold in Tests

AI wrote an integration test with `maxPrice: 200`, but NovaCart headphones cost $299+, so zero products matched and the test always failed. **Fixed** by adjusting to `maxPrice: 2000` based on actual site data.

### 3. Checkout Flow Mismatch

AI mapped the old multi-page checkout flow directly onto NovaCart's single-page wizard. **Fixed** by consolidating into a single `CheckoutPage` with 3 sequential steps (Shipping → Payment → Review).

### 4. `waitForNetworkIdle` on SPA Navigation

AI used `page.waitForLoadState('networkidle')` after every navigation, which causes flaky timeouts on React SPAs that keep WebSocket/polling connections open. **Fixed** by using `waitForSelector` on specific `data-testid` elements that confirm the target page is ready.

### 5. WebFetch for SPA Analysis

AI tried to analyze NovaCart via HTTP fetch, but as a React SPA, the HTML shell contains no meaningful content. **Fixed** by reading the NovaCart source code directly to extract selectors and page structure.

---

## Secret Leakage Prevention

### 1. `.env` Excluded from Version Control

The `.gitignore` file blocks all environment files from being committed:

```gitignore
.env
.env.local
```

Only `.env.example` is tracked, and it contains exclusively test/demo credentials.

### 2. `.env.example` Uses Safe Demo-Only Values

```bash
TARGET_EMAIL=cartpilot_test@testmail.com    # Not a real email
TARGET_PASSWORD=CartPilot123!               # Demo site password only
PAYMENT_CARD_NUMBER=4111111111111111        # Visa test card number (industry standard)
PAYMENT_CVV=123                             # Dummy CVV
```

These values only work on the NovaCart demo site and carry no real-world risk.

### 3. Unique Email Per Automation Run

Each purchase flow generates a unique email to avoid account conflicts and prevent credential reuse:

```typescript
// PurchaseService.ts
const uniqueEmail = `cartpilot_${requestId.slice(0, 8)}@testmail.com`;
```

### 4. No Secrets in Logs

The Pino logger records `requestId`, step names, attempt counts, and durations — **never** passwords, card numbers, or CVVs. Sensitive fields are filled via Playwright's `page.fill()`, which writes directly to the DOM input without echoing to stdout or logs.

### 5. Server-Side Only

All credentials are consumed exclusively on the server side. The React client never receives or handles passwords, payment details, or tokens. API responses contain only product data, order IDs, and progress status — no sensitive information is ever sent to the browser.

### 6. AI Prompt Hygiene

No real credentials were ever pasted into AI prompts. All prompts used task descriptions, file references, and requirement lists — never actual passwords or API keys.
