export const SELECTORS = {
  // Header / Navigation
  header: {
    header: '[data-testid="header"]',
    logo: '[data-testid="header-logo"]',
    searchForm: '[data-testid="header-search-form"]',
    searchInput: '[data-testid="header-search-input"]',
    searchSubmit: '[data-testid="header-search-submit"]',
    categorySelect: '[data-testid="header-category-select"]',
    accountBtn: '[data-testid="header-account-btn"]',
    accountDropdown: '[data-testid="header-account-dropdown"]',
    ordersLink: '[data-testid="header-orders-link"]',
    logoutBtn: '[data-testid="header-logout-btn"]',
    loginLink: '[data-testid="header-login-link"]',
    registerLink: '[data-testid="header-register-link"]',
    cartIcon: '[data-testid="header-cart-icon"]',
    cartCount: '[data-testid="header-cart-count"]',
  },

  // Home / Product listing page
  products: {
    homePage: '[data-testid="home-page"]',
    mainContent: '[data-testid="main-content"]',
    sortSelect: '[data-testid="sort-select"]',
    resultsCount: '[data-testid="results-count"]',
    productGrid: '[data-testid="product-grid"]',
    productGridLoading: '[data-testid="product-grid-loading"]',
    productGridEmpty: '[data-testid="product-grid-empty"]',
    productCard: '[data-testid="product-card"]',
    productImage: '[data-testid="product-image"]',
    productTitle: '[data-testid="product-title"]',
    productBrand: '[data-testid="product-brand"]',
    productRating: '[data-testid="product-rating"]',
    productPrice: '[data-testid="product-price"]',
    productLowStock: '[data-testid="product-low-stock"]',
    productOutOfStock: '[data-testid="product-out-of-stock"]',
  },

  // Sidebar filters
  sidebar: {
    sidebar: '[data-testid="sidebar"]',
    categories: '[data-testid="sidebar-categories"]',
    categoryAll: '[data-testid="sidebar-category-all"]',
    priceFilter: '[data-testid="sidebar-price-filter"]',
    priceMin: '[data-testid="sidebar-price-min"]',
    priceMax: '[data-testid="sidebar-price-max"]',
    ratingFilter: '[data-testid="sidebar-rating-filter"]',
  },

  // Pagination
  pagination: {
    container: '[data-testid="pagination"]',
    prev: '[data-testid="pagination-prev"]',
    next: '[data-testid="pagination-next"]',
  },

  // Product detail page
  productDetail: {
    page: '[data-testid="product-detail-page"]',
    loading: '[data-testid="product-detail-loading"]',
    notFound: '[data-testid="product-not-found"]',
    container: '[data-testid="product-detail"]',
    image: '[data-testid="product-detail-image"]',
    title: '[data-testid="product-detail-title"]',
    brand: '[data-testid="product-detail-brand"]',
    rating: '[data-testid="product-detail-rating"]',
    price: '[data-testid="product-detail-price"]',
    description: '[data-testid="product-detail-description"]',
    category: '[data-testid="product-detail-category"]',
    stock: '[data-testid="product-detail-stock"]',
    quantitySelect: '[data-testid="product-quantity-select"]',
    addToCartBtn: '[data-testid="product-add-to-cart"]',
    loginToBuy: '[data-testid="product-login-to-buy"]',
    addedMessage: '[data-testid="product-added-message"]',
  },

  // Login page
  login: {
    page: '[data-testid="login-page"]',
    title: '[data-testid="login-title"]',
    form: '[data-testid="login-form"]',
    email: '[data-testid="login-email"]',
    password: '[data-testid="login-password"]',
    submitBtn: '[data-testid="login-submit"]',
    error: '[data-testid="login-error"]',
    registerLink: '[data-testid="login-register-link"]',
  },

  // Register page
  register: {
    page: '[data-testid="register-page"]',
    title: '[data-testid="register-title"]',
    form: '[data-testid="register-form"]',
    firstName: '[data-testid="register-first-name"]',
    lastName: '[data-testid="register-last-name"]',
    email: '[data-testid="register-email"]',
    password: '[data-testid="register-password"]',
    submitBtn: '[data-testid="register-submit"]',
    error: '[data-testid="register-error"]',
    loginLink: '[data-testid="register-login-link"]',
  },

  // Cart page
  cart: {
    page: '[data-testid="cart-page"]',
    loading: '[data-testid="cart-loading"]',
    empty: '[data-testid="cart-empty"]',
    continueShopping: '[data-testid="cart-continue-shopping"]',
    item: '[data-testid="cart-item"]',
    itemImage: '[data-testid="cart-item-image"]',
    itemTitle: '[data-testid="cart-item-title"]',
    itemPrice: '[data-testid="cart-item-price"]',
    itemQuantity: '[data-testid="cart-item-quantity"]',
    itemRemove: '[data-testid="cart-item-remove"]',
    itemSubtotal: '[data-testid="cart-item-subtotal"]',
    summary: '[data-testid="cart-summary"]',
    total: '[data-testid="cart-total"]',
    checkoutBtn: '[data-testid="cart-checkout"]',
  },

  // Checkout page (3-step wizard)
  checkout: {
    page: '[data-testid="checkout-page"]',
    steps: '[data-testid="checkout-steps"]',
    stepIndicator1: '[data-testid="checkout-step-1-indicator"]',
    stepIndicator2: '[data-testid="checkout-step-2-indicator"]',
    stepIndicator3: '[data-testid="checkout-step-3-indicator"]',

    // Step 1: Shipping
    shippingForm: '[data-testid="checkout-shipping-form"]',
    shippingFullName: '[data-testid="shipping-full-name"]',
    shippingAddress: '[data-testid="shipping-address"]',
    shippingCity: '[data-testid="shipping-city"]',
    shippingState: '[data-testid="shipping-state"]',
    shippingZip: '[data-testid="shipping-zip"]',
    shippingCountry: '[data-testid="shipping-country"]',
    shippingSubmit: '[data-testid="checkout-shipping-submit"]',

    // Step 2: Payment
    paymentForm: '[data-testid="checkout-payment-form"]',
    paymentName: '[data-testid="payment-name"]',
    paymentCardNumber: '[data-testid="payment-card-number"]',
    paymentExpiry: '[data-testid="payment-expiry"]',
    paymentCvv: '[data-testid="payment-cvv"]',
    paymentBack: '[data-testid="checkout-payment-back"]',
    paymentSubmit: '[data-testid="checkout-payment-submit"]',

    // Step 3: Review
    review: '[data-testid="checkout-review"]',
    reviewShippingAddress: '[data-testid="review-shipping-address"]',
    reviewPaymentInfo: '[data-testid="review-payment-info"]',
    reviewItem: '[data-testid="review-item"]',
    reviewBack: '[data-testid="checkout-review-back"]',
    confirmBtn: '[data-testid="checkout-confirm"]',
    error: '[data-testid="checkout-error"]',

    // Summary sidebar
    summary: '[data-testid="checkout-summary"]',
    subtotal: '[data-testid="checkout-subtotal"]',
    tax: '[data-testid="checkout-tax"]',
    shipping: '[data-testid="checkout-shipping"]',
    total: '[data-testid="checkout-total"]',
  },

  // Order confirmation page
  orderConfirmation: {
    page: '[data-testid="order-confirmation"]',
    loading: '[data-testid="confirmation-loading"]',
    notFound: '[data-testid="confirmation-not-found"]',
    orderId: '[data-testid="order-id"]',
    orderDate: '[data-testid="order-date"]',
    orderStatus: '[data-testid="order-status"]',
    orderItem: '[data-testid="order-item"]',
    shippingAddress: '[data-testid="order-shipping-address"]',
    subtotal: '[data-testid="order-subtotal"]',
    tax: '[data-testid="order-tax"]',
    shipping: '[data-testid="order-shipping"]',
    total: '[data-testid="order-total"]',
    viewOrdersLink: '[data-testid="view-orders-link"]',
    continueShoppingLink: '[data-testid="continue-shopping-link"]',
  },
} as const;
