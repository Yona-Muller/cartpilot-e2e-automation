# CartPilot E2E Automation

CartPilot is an end-to-end browser automation system that searches, selects, and purchases products on the [NovaCart Marketplace](https://navo-cart.vercel.app) demo e-commerce site. It exposes a REST API that triggers Playwright-based browser automation behind the scenes, with real-time progress updates via Server-Sent Events (SSE).

## Table of Contents

- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [API Endpoints](#api-endpoints)
- [Automation Flow](#automation-flow)
- [Testing](#testing)
- [Project Structure](#project-structure)

## Architecture

```
Client (React)  ──HTTP──▶  Server (Express)  ──Playwright──▶  NovaCart Site
     ▲                          │
     └──── SSE progress ────────┘
```

- **Server** - Express API that receives search/purchase requests and drives a headless Chromium browser via Playwright.
- **Client** - React dashboard that displays products, triggers purchases, and shows real-time step-by-step progress.
- **Target Site** - [navo-cart.vercel.app](https://navo-cart.vercel.app) (NovaCart Marketplace), a demo e-commerce SPA with full registration, cart, and checkout flows.

## Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- Playwright browsers installed (Chromium)

## Installation

```bash
# Clone the repo
git clone <repo-url>
cd cartpilot-e2e-automation

# Install dependencies (monorepo workspaces)
npm install

# Install Playwright browsers
npx playwright install chromium
```

## Environment Variables

Copy the example file and adjust as needed:

```bash
cp .env.example .env
```

| Variable               | Default                        | Description                                                |
| ---------------------- | ------------------------------ | ---------------------------------------------------------- |
| `PORT`                 | `3001`                         | Server port                                                |
| `NODE_ENV`             | `development`                  | Environment mode                                           |
| **Target Site**        |                                |                                                            |
| `TARGET_BASE_URL`      | `https://navo-cart.vercel.app` | URL of the target e-commerce site                          |
| `TARGET_EMAIL`         | `cartpilot_test@testmail.com`  | Base email for test accounts                               |
| `TARGET_PASSWORD`      | `CartPilot123!`                | Password for test accounts                                 |
| **Browser**            |                                |                                                            |
| `BROWSER_HEADLESS`     | `true`                         | Set to `false` to see the browser window during automation |
| `DEFAULT_TIMEOUT_MS`   | `30000`                        | Default wait timeout for selectors (ms)                    |
| **Retry**              |                                |                                                            |
| `RETRY_ATTEMPTS`       | `3`                            | Number of retry attempts for flaky operations              |
| `RETRY_BASE_DELAY_MS`  | `1000`                         | Base delay for exponential backoff (ms)                    |
| **Screenshots**        |                                |                                                            |
| `SCREENSHOT_DIR`       | `./screenshots`                | Directory where confirmation screenshots are saved         |
| `LOG_LEVEL`            | `info`                         | Logging level (`debug`, `info`, `warn`, `error`)           |
| **Account (Shipping)** |                                |                                                            |
| `ACCOUNT_FIRST_NAME`   | `Cart`                         | First name for registration and shipping                   |
| `ACCOUNT_LAST_NAME`    | `Pilot`                        | Last name for registration and shipping                    |
| `ACCOUNT_ADDRESS`      | `123 Automation Ave`           | Shipping address                                           |
| `ACCOUNT_CITY`         | `Tel Aviv`                     | Shipping city                                              |
| `ACCOUNT_STATE`        | `IL`                           | Shipping state                                             |
| `ACCOUNT_ZIPCODE`      | `6100000`                      | Shipping ZIP code                                          |
| `ACCOUNT_COUNTRY`      | `US`                           | Shipping country                                           |
| **Payment**            |                                |                                                            |
| `PAYMENT_NAME_ON_CARD` | `Cart Pilot`                   | Name on credit card                                        |
| `PAYMENT_CARD_NUMBER`  | `4111111111111111`             | Test credit card number                                    |
| `PAYMENT_CVV`          | `123`                          | Card CVV                                                   |
| `PAYMENT_EXPIRY`       | `12/30`                        | Card expiry (MM/YY)                                        |

## Running the Project

```bash
# Start both server and client in development mode
npm run dev

# Start server only
npm run dev -w server

# Build for production
npm run build

# Start production server
npm run start -w server
```

The server will start on `http://localhost:3001` (or the configured `PORT`).

To watch the automation in action, set `BROWSER_HEADLESS=false` in your `.env` file. A Chromium window will open and you'll see each step being executed in real time.

## API Endpoints

### `POST /api/search`

Search for products on the target site.

```json
// Request
{ "query": "headphones", "maxPrice": 500 }

// Response 200
{
  "requestId": "uuid",
  "products": [
    {
      "id": "wireless-headphones",
      "title": "Wireless Headphones",
      "price": 299.99,
      "currency": "USD",
      "productUrl": "https://navo-cart.vercel.app/product/prod-elec-001",
      "source": "navo-cart.vercel.app",
      "imageUrl": "https://images.unsplash.com/..."
    }
  ],
  "totalFound": 3,
  "query": "headphones",
  "maxPrice": 500
}
```

### `POST /api/purchase`

Initiate a purchase flow (async). Returns immediately with a status URL.

```json
// Request
{ "productId": "wireless-headphones", "productIndex": 0, "searchQuery": "headphones" }

// Response 202
{
  "requestId": "uuid",
  "orderId": "uuid",
  "statusUrl": "/api/purchase/uuid/status",
  "message": "Purchase initiated. Connect to SSE for progress updates."
}
```

### `GET /api/purchase/:requestId/status`

SSE endpoint for real-time progress updates. Connect to receive step-by-step events:

```
data: {"overallStatus":"IN_PROGRESS","currentStep":"SEARCHING_PRODUCTS","steps":[...]}
data: {"overallStatus":"COMPLETED","screenshotUrl":"/api/screenshots/uuid-order-complete.png"}
```

### `GET /api/screenshots/:filename`

Serves the screenshot image taken at order confirmation.

### `GET /api/health`

Health check endpoint.

## Automation Flow

The automation executes the following steps sequentially using Playwright browser automation:

```
┌─────────────────────────────────────────────────────────┐
│                    PURCHASE FLOW                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. LAUNCHING_BROWSER                                   │
│     Launch headless Chromium (1280x720)                  │
│                                                         │
│  2. CREATING_ACCOUNT                                    │
│     Navigate to /register                                │
│     Fill: firstName, lastName, email, password           │
│     Submit registration form                             │
│     (unique email per request to avoid conflicts)        │
│                                                         │
│  3. LOGGING_IN                                          │
│     Verify auto-login after registration                 │
│     (check for account button in header)                 │
│                                                         │
│  4. NAVIGATING_TO_PRODUCTS                              │
│     Navigate to home page (/)                            │
│     Wait for product grid to load                        │
│                                                         │
│  5. SEARCHING_PRODUCTS                                  │
│     Type search query in header search bar               │
│     Submit search                                        │
│     Scrape product cards from results                    │
│                                                         │
│  6. SELECTING_PRODUCT                                   │
│     Match product by ID or use index fallback            │
│     Click on product card → navigate to detail page      │
│                                                         │
│  7. ADDING_TO_CART                                      │
│     Click "Add to Cart" on product detail page           │
│     Wait for "Added to cart!" confirmation               │
│                                                         │
│  8. NAVIGATING_TO_CART                                  │
│     Click cart icon in header                            │
│     Wait for cart page to load                           │
│                                                         │
│  9. PROCEEDING_TO_CHECKOUT                              │
│     Click "Proceed to Checkout"                          │
│     Fill shipping form (Step 1/3):                       │
│       Full Name, Address, City, State, ZIP, Country      │
│     Submit → advance to payment step                     │
│                                                         │
│  10. FILLING_PAYMENT                                    │
│      Fill payment form (Step 2/3):                       │
│        Name on Card, Card Number, Expiry, CVV            │
│      Submit → advance to review step                     │
│                                                         │
│  11. COMPLETING_ORDER                                   │
│      Review order summary (Step 3/3)                     │
│      Click "Place Order"                                 │
│      Wait for redirect to /order-confirmation/:id        │
│                                                         │
│  12. TAKING_SCREENSHOT                                  │
│      Capture full-page screenshot of confirmation page   │
│      Save to screenshots directory                       │
│                                                         │
│  13. CLOSING_BROWSER                                    │
│      Close browser and clean up                          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

The **search flow** is a subset: steps 1, 4, 5 (search + scrape), filter by maxPrice, then close browser.

Each step emits a progress event via SSE so the client can display real-time status. If any step fails, the error is reported and the browser is closed gracefully.

Failed steps are automatically retried with exponential backoff (configurable via `RETRY_ATTEMPTS` and `RETRY_BASE_DELAY_MS`).

## Testing

```bash
# Run all tests (unit + integration)
npm test

# Run unit tests only
npx vitest run server/tests/unit

# Run integration/E2E tests only
npx vitest run server/tests/integration

# Run tests in watch mode
npm run test:watch -w server
```

### Test Coverage

| Category        | File                  | What's Tested                                                                                                          |
| --------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Unit**        | `priceParser.test.ts` | USD price parsing (`$29.99`, `$1,299.99`, edge cases)                                                                  |
| **Unit**        | `Product.test.ts`     | Product normalization (price as float, currency=USD), filtering, selection policies (CHEAPEST, USER_SELECTED)          |
| **Unit**        | `Cart.test.ts`        | Cart creation, add items, quantity increment, subtotal calculation                                                     |
| **Unit**        | `retry.test.ts`       | Retry with exponential backoff, max attempts, retryable errors                                                         |
| **Integration** | `fullFlow.test.ts`    | Full E2E: search products on site, verify source/price; Full purchase flow with SSE tracking + screenshot verification |

## Project Structure

```
cartpilot-e2e-automation/
├── server/
│   ├── src/
│   │   ├── api/                    # Express routes & middleware
│   │   │   ├── searchRoutes.ts     # POST /api/search
│   │   │   ├── purchaseRoutes.ts   # POST /api/purchase + SSE status
│   │   │   ├── screenshotRoutes.ts # GET /api/screenshots/:file
│   │   │   └── middleware/         # Error handling, validation, request ID
│   │   ├── automation/
│   │   │   ├── selectors.ts        # All data-testid selectors for NovaCart
│   │   │   ├── BrowserManager.ts   # Playwright browser lifecycle
│   │   │   ├── pages/              # Page Object Model
│   │   │   │   ├── BasePage.ts     # Abstract base (navigate, click, fill, screenshot)
│   │   │   │   ├── LoginPage.ts    # Login & registration
│   │   │   │   ├── InventoryPage.ts# Product search, scrape & add-to-cart
│   │   │   │   ├── CartPage.ts     # Cart operations
│   │   │   │   ├── CheckoutStepOnePage.ts  # 3-step checkout wizard
│   │   │   │   └── CheckoutCompletePage.ts # Order confirmation
│   │   │   └── helpers/
│   │   │       ├── priceParser.ts   # $XX.XX price parsing
│   │   │       ├── waitHelpers.ts   # Playwright wait utilities
│   │   │       └── retry.ts        # Exponential backoff retry
│   │   ├── domain/                 # Business models
│   │   │   ├── Product.ts          # Product normalization, filtering, selection
│   │   │   ├── Cart.ts             # Cart operations & subtotal
│   │   │   ├── Order.ts            # Order model
│   │   │   └── types.ts            # Enums (Currency, OrderStatus, StepName)
│   │   ├── services/               # Business logic orchestration
│   │   │   ├── SearchService.ts    # Search flow
│   │   │   ├── PurchaseService.ts  # Purchase flow
│   │   │   └── ProgressEmitter.ts  # SSE event emitter
│   │   ├── config/index.ts         # Environment config
│   │   ├── logging/                # Pino logger
│   │   ├── app.ts                  # Express app setup
│   │   └── index.ts                # Server entry point
│   └── tests/
│       ├── unit/                   # Unit tests
│       └── integration/            # E2E integration tests
├── client/                         # React dashboard
├── .env.example                    # Environment template
└── package.json                    # Monorepo root
```
