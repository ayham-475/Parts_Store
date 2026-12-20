// types.ts
export type OrderStatus = 'جديد' | 'قيد التجهيز' | 'جاهز للتسليم' | 'مكتمل' | 'ملغي';
export type DeliveryType = 'توصيل للعميل' | 'استلام من المتجر' | 'توصيل للورشة';

export interface OrderStats {
  total: number;
  new: number;
  processing: number;
  ready: number;
  completed: number;
}
export interface Order {
  // المعرفات الأساسية
  id: number;
  order_code: string;              // بديل لـ parentOrderId/subOrderId
  user_id: number;
  store_id: string;                    // معرف المتجر (بديل لـ storeId)
  quote_id: number;                // المعرف المرجعي (بديل لـ reference)

  // التفاصيل المالية (الأسعار بالريال اليمني)
  total_amount_yer: number;        // إجمالي قيمة المنتجات (بديل لـ subTotalAmount)
  delivery_fee_yer: number;        // رسوم التوصيل
  net_amount_yer: number;          // الإجمالي النهائي بعد التوصيل 
  commission_amount: number;       // عمولة المنصة (بديل لـ platformCommission)

  // اللوجستيات والعنوان
  fulfillment_type: 'delivery' | 'pickup' | string; // نوع الاستلام (بديل لـ deliveryType)
  delivery_address: string;        // عنوان العميل (بديل لـ customerAddress)
  delivery_latitude: number;       // خطوط العرض (للموقع على الخريطة)
  delivery_longitude: number;      // خطوط الطول
  
  // الدفع
  payment_method: 'bank_transfer' | 'cod' | string; // طريقة الدفع
  payment_status: 'paid' | 'unpaid' | 'pending' | string; // حالة الدفع

  // حالة الطلب
  order_status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | string; // بديل لـ status
  cancellation_reason: string | null; // سبب الإلغاء إن وجد

  // التواريخ (بديل لـ date و time)
  created_at: string; // صيغة ISO 8601 مثل: "2026-11-09T11:10:00+03:00"
  updated_at: string;
}

export interface CustomerOrder {
  id: string | number;
  user_id: string | number | null;
  order_number: string;
  grand_total_yer: number;
  total_tax_amount_yer: number;
  payment_method: string;
  checkout_type: 'instant' | 'rfq_award';
  buyer_mode: 'b2c' | 'b2b';
  delivery_method: 'city_courier' | 'intercity_cargo' | 'store_pickup';
  recipient_name: string;
  primary_phone: string;
  backup_phone?: string | null;
  governorate: string;
  district: string;
  nearest_landmark: string;
  pickup_verification_code: string;
  created_at: string;
}

export interface VendorSubOrder {
  id: string | number;
  customer_order_id: string | number;
  store_id: string | number;
  store_name: string;
  sub_total_yer: number;
  shipping_fee_yer: number;
  platform_commission: number;
  net_vendor_payout: number;
  shipping_provider: string;
  tracking_number: string;
  vendor_status: 'awaiting_payment' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
}