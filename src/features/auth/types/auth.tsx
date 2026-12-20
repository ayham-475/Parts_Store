import type { User } from "./user";
import type {Store}  from "./user";
// البيانات المُرسلة عند تسجيل الدخول
export interface LoginRequest {
  phone: string;
  password: string; // تُرسل كنص عادي (Plain text) عبر اتصال مشفر HTTPS
}

// البيانات المُرسلة عند إنشاء حساب جديد

// البيانات المُستقبلة من الخادم بعد نجاح المصادقة (هذا ما سيرسله Django لاحقاً)
export interface AuthResponse {
  user: User;
  store?: RegisterResponseStore | null;
  token: string;
}
export interface AuthResponsestore {
  user: Store;
  token: string; // رمز الوصول (JWT)
  refresh_token?: string; // لتجديد الجلسة بأمان
}


// أضف هذه الواجهة إلى ملف الأنواع
export interface RegisterRequest {
  user_type: "customer" | "seller"; // "أنا مشتري" أو "أنا متجر"
  full_name: string;
  phone: string;
  email: string;
  user_Role: "customer" | "store"; // دور المستخدم: مشتري أو متجر
  password: string;
  password_confirmation: string;
  city: string; // المحافظة / المدينة
  terms_accepted: boolean; // أوافق على الشروط
}
export interface RegisterResponseStore {
  /** المفتاح الأساسي للمتجر */
  id: string;
  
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

