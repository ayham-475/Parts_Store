export type SalesTabType = 'overview' | 'invoices' | 'quotes-conversion';

export type TimeRangeType = 'today' | 'week' | 'month' | 'year';

export type SalesChannel = 'طلب مباشر' | 'تسعيرة شاصي (Quote)' | 'ورشة معتمدة (B2B)' | 'مبيعات المعرض (POS)';

export type PartCategoryType = 'أصلي وكالة (OEM)' | 'تجاري / بديل معتمد' | 'تشليح / مستعمل';

export type SettlementStatus = 'محصّل نهائياً' | 'بانتظار التحصيل' | 'مرتجع جزئي' | 'ملغي';

export interface SalesSummaryStats {
  grossRevenue: number;
  grossRevenueTrend: string;
  netProfit: number;
  profitMarginPercentage: number;
  quotesConversionRate: number;
  convertedQuotesCount: number;
  averageOrderValue: number;
  returnsRate: number;
}

export interface DailySalesChartPoint {
  date: string;
  oemSales: number;        // مبيعات القطع الأصلية
  aftermarketSales: number; // مبيعات القطع التجارية والبديلة
  totalProfit: number;
}

export interface ChannelPerformance {
  channel: SalesChannel;
  revenue: number;
  percentage: number;
  ordersCount: number;
  color: string;
}

export interface PaymentGatewayBreakdown {
  method: string;
  amount: number;
  percentage: number;
  badgeColor: string;
}

export interface SalesInvoice {
  invoiceId: string;       // مثل #INV-8821
  orderId: string;         // مثل #1026
  customerName: string;
  customerType: 'عميل أفراد' | 'ورشة معتمدة' | 'شركة';
  channel: SalesChannel;
  partCategory: PartCategoryType;
  brand: string;
  paymentMethod: string;
  totalAmount: number;
  netProfit: number;
  profitPercentage: number;
  settlementStatus: SettlementStatus;
  date: string;
  time: string;
}