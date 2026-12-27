export const API_ENDPOINTS = {
  // login: "login/",       // سنربطه لاحقاً عند إنشاء دالة تسجيل الدخول
  login: "api/v1/auth/login/",       // سنربطه لاحقاً عند إنشاء دالة تسجيل الدخول
  register: "api/v1/auth/register/",
  productReferenceData: "api/v1/catalog/products/reference-data/",
  products: "api/v1/catalog/products/",
  // register: "api/v1/auth/register/",
  users: "users",
  stores: "stores",
  inventory: "inventories", //<-- هذا السطر يجب أن يكون موجوداً ومكتوباً بشكل صحيح
  checkSlug: "stores",
  // مسارات منظومة الإدارة المالية للتاجر
  vendorWallets: 'vendor_wallets',
  walletLedgerTransactions: 'wallet_ledger_transactions',
  payoutRequests: 'payout_requests',
  carts: '/carts',
  cartItems: '/cart_items',
  inventoryReservations: '/inventory_reservations',

  // الجداول الجديدة غير الموجودة فقط (الطلبات الموحدة والمجزأة وسندات السداد)
  customerOrders: 'customer_orders',
  vendorSubOrders: 'vendor_sub_orders',
  orderItems: 'order_items',
  paymentRequests: 'payment_requests',
  paymentReceipts: '/payment_receipts',
} as const;