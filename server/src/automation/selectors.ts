export const SELECTORS = {
  // Consent overlay (Google consent that may appear)
  consent: {
    consentOverlay: '.fc-consent-root',
    consentButton: '.fc-cta-consent',
  },

  // Products page: /products
  products: {
    searchInput: '#search_product',
    searchButton: '#submit_search',
    featuresItems: '.features_items',
    productCard: '.features_items .col-sm-4',
    productInfo: '.productinfo',
    productName: '.productinfo p',
    productPrice: '.productinfo h2',
    productImage: '.productinfo img',
    addToCartOverlay: '.product-overlay .add-to-cart',
    viewProductLink: 'a[href^="/product_details/"]',
    searchedTitle: '.features_items h2.title',
  },

  // Add to cart modal
  cartModal: {
    modal: '#cartModal',
    viewCartLink: '#cartModal a[href="/view_cart"]',
    continueButton: '.close-modal',
  },

  // Login page: /login
  login: {
    loginEmail: '[data-qa="login-email"]',
    loginPassword: '[data-qa="login-password"]',
    loginButton: '[data-qa="login-button"]',
    signupName: '[data-qa="signup-name"]',
    signupEmail: '[data-qa="signup-email"]',
    signupButton: '[data-qa="signup-button"]',
    loginError: '.login-form p[style*="color: red"]',
    signupError: '.signup-form p[style*="color: red"]',
  },

  // Signup page: /signup
  signup: {
    genderMr: '#id_gender1',
    password: '[data-qa="password"]',
    days: '[data-qa="days"]',
    months: '[data-qa="months"]',
    years: '[data-qa="years"]',
    firstName: '[data-qa="first_name"]',
    lastName: '[data-qa="last_name"]',
    company: '[data-qa="company"]',
    address: '[data-qa="address"]',
    address2: '[data-qa="address2"]',
    country: '[data-qa="country"]',
    state: '[data-qa="state"]',
    city: '[data-qa="city"]',
    zipcode: '[data-qa="zipcode"]',
    mobile: '[data-qa="mobile_number"]',
    createAccountButton: '[data-qa="create-account"]',
  },

  // Account created page
  accountCreated: {
    title: '[data-qa="account-created"]',
    continueButton: '[data-qa="continue-button"]',
  },

  // Cart page: /view_cart
  cart: {
    cartInfoTable: '#cart_info_table',
    cartRow: '#cart_info_table tbody tr',
    productName: '.cart_description h4 a',
    productPrice: '.cart_price p',
    productQuantity: '.cart_quantity button',
    productTotal: '.cart_total_price',
    deleteButton: '.cart_quantity_delete a',
    checkoutButton: '.check_out',
    emptyCartText: '#empty_cart',
    // Modal shown when not logged in
    checkoutModal: '#checkoutModal',
    registerLoginLink: '#checkoutModal a[href="/login"]',
  },

  // Checkout page: /checkout
  checkout: {
    deliveryAddress: '#address_delivery',
    billingAddress: '#address_invoice',
    commentTextarea: 'textarea.form-control',
    placeOrderLink: 'a[href="/payment"]',
  },

  // Payment page: /payment
  payment: {
    nameOnCard: '[data-qa="name-on-card"]',
    cardNumber: '[data-qa="card-number"]',
    cvc: '[data-qa="cvc"]',
    expiryMonth: '[data-qa="expiry-month"]',
    expiryYear: '[data-qa="expiry-year"]',
    payButton: '[data-qa="pay-button"]',
    successMessage: '#success_message',
  },

  // Order placed / payment done page
  orderPlaced: {
    orderConfirmed: '[data-qa="order-placed"]',
    continueButton: '[data-qa="continue-button"]',
  },

  // Navbar
  nav: {
    cartLink: 'a[href="/view_cart"]',
    loginLink: 'a[href="/login"]',
    logoutLink: 'a[href="/logout"]',
    deleteAccountLink: 'a[href="/delete_account"]',
    loggedInAs: 'li:has(a:has(i.fa-user))',
  },
} as const;
