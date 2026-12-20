
export interface User {
  id: number | string;
  phone: string;
  phone_verified_at: string | null;
  full_name: string;
  user_Role: "customer" | "seller" | "admin";
  status: "active" | "inactive" | "suspended";
  created_at: string;
  updated_at: string;
}

export interface Store {
  /** المفتاح الأساسي للمتجر */
  id: number;
  
  /** معرّف المستخدم (المالك) المرتبط بهذا المتجر */
  user_id: number;
  
  /** اسم المتجر الرسمي */
  store_name: string;
  
  /** الرابط المخصص للمتجر (قد يكون غير متوفر في البداية) */
  slug?: string | null;
  
  /** رابط شعار المتجر */
  logo_url?: string | null;
  
  /** معرّف المدينة لتوجيه الطلبات */
  city_id?: number | null;
  
  /** العنوان النصي التفصيلي */
  address_text?: string | null;
  
  /** الإحداثيات الجغرافية (دوائر العرض والطول) */
  latitude?: number | null;
  longitude?: number | null;
  
  /** رقم واتساب خدمة العملاء */
  whatsapp_number?: string | null;
  
  /** حالة التوثيق (أمان وموثوقية) */
  is_whatsapp_verified: boolean;
  is_business_verified: boolean;
  is_store_verified: boolean;
  
  /** البيانات الضريبية والبنكية */
  tax_number?: string | null;
  cr_expiry_date?: string | null; // يفضل أن يكون نصاً بصيغة ISO Date مثل "2027-10-18"
  bank_iban?: string | null;
  
  /** التقييم والعمولة الخاصة بالمنصة */
  trust_score: number;
  commission_rate: number;
  
  /** أوقات العمل (كائن JSON يحتوي على الأيام كـ مفتاح والأوقات كـ قيمة) */
  working_hours_json?: Record<string, string> | null;
  
  /** إعدادات التوصيل والرد */
  delivery_offered: boolean;
  avg_response_time?: number | null; // بالدقائق
  
  /** سياسات الإرجاع والعلامات التجارية المدعومة */
  return_policy_days: number;
  supported_brands: string[]; // مصفوفة نصوص مثل: ["Toyota", "Hyundai"]
  
  /** الطوابع الزمنية */
  created_at?: string;
  updated_at?: string;
}
