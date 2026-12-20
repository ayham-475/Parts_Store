export const API_ENDPOINTS = {
  // المصادقة والحسابات
  login: 'users',
  register: 'users',
  users: 'users',
  stores: 'stores',
  storeStaff: 'store_staff',
  workshops: 'workshops',
  checkSlug: 'stores',

  // الكتالوج والمخزون والأقسام والمساحات
  inventory: 'inventories',
  categories: 'part_categories',
  savedRooms: 'user_saved_vehicles',
  reviews: 'product_reviews',
  favorites: 'favorites',
  userAddresses: 'user_addresses',
  coupons: 'coupons',

  // منظومة الإدارة المالية للتاجر
  vendorWallets: 'vendor_wallets',
  walletLedgerTransactions: 'wallet_ledger_transactions',
  payoutRequests: 'payout_requests',

  // السلة والحجوزات
  carts: 'carts',
  cartItems: 'cart_items',
  inventoryReservations: 'inventory_reservations',

  // الطلبات الموحدة والمجزأة وسندات السداد والمرتجعات
  customerOrders: 'customer_orders',
  vendorSubOrders: 'vendor_sub_orders',
  orderItems: 'order_items',
  paymentRequests: 'payment_requests',
  paymentReceipts: 'payment_receipts',
  returnRequests: 'return_requests',

  // طلبات التفصيل والتسعيرات الخاصة والمشاريع (RFQ)
  partRequests: 'part_requests',
  partRequestItems: 'part_request_items',
  partRequestImages: 'part_request_images',
  sellerQuotes: 'seller_quotes',
  sellerQuoteItems: 'seller_quote_items',
  sellerQuoteImages: 'seller_quote_images',

  // الإشعارات ورسائل التواصل
  notifications: 'notifications',
  contactMessages: 'contact_messages',
  inventoryMovements: 'inventory_movements',
} as const;
