export interface Product {
  id: string;
  title: string;
  price: number;
  currency: string;
  productUrl: string;
  source: string;
  imageUrl: string;
}

export interface SearchResponse {
  requestId: string;
  products: Product[];
  totalFound: number;
  query: string;
  maxPrice?: number;
}

export interface PurchaseInitResponse {
  requestId: string;
  orderId: string;
  statusUrl: string;
  message: string;
}

export interface StepResult {
  step: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  error?: string;
  data?: unknown;
}

export interface AutomationProgress {
  requestId: string;
  orderId?: string;
  steps: StepResult[];
  currentStep: string | null;
  overallStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  screenshotUrl?: string;
}

export const STEP_LABELS: Record<string, string> = {
  LAUNCHING_BROWSER: 'Launching browser',
  LOGGING_IN: 'Logging in to Swag Labs',
  NAVIGATING_TO_INVENTORY: 'Navigating to inventory',
  SCRAPING_PRODUCTS: 'Scanning products',
  FILTERING_PRODUCTS: 'Filtering results',
  SELECTING_PRODUCT: 'Selecting product',
  ADDING_TO_CART: 'Adding to cart',
  NAVIGATING_TO_CART: 'Opening cart',
  PROCEEDING_TO_CHECKOUT: 'Proceeding to checkout',
  FILLING_SHIPPING: 'Filling shipping details',
  REVIEWING_ORDER: 'Reviewing order',
  COMPLETING_ORDER: 'Completing order',
  TAKING_SCREENSHOT: 'Taking screenshot',
  CLOSING_BROWSER: 'Closing browser',
};
