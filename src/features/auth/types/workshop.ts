export const YEMEN_CITIES = [
  { id: 1, name: 'صنعاء (أمانة العاصمة)', lat: 15.3694, lng: 44.191 },
  { id: 2, name: 'عدن', lat: 12.7855, lng: 45.0187 },
  { id: 3, name: 'تعز', lat: 13.5789, lng: 44.0219 },
  { id: 4, name: 'الحديدة', lat: 14.7979, lng: 42.953 },
  { id: 5, name: 'إب', lat: 13.9759, lng: 44.1709 },
  { id: 6, name: 'المكلا (حضرموت)', lat: 14.5425, lng: 49.1242 },
  { id: 7, name: 'مأرب', lat: 15.4629, lng: 45.3258 },
  { id: 8, name: 'ذمار', lat: 14.5426, lng: 44.4051 },
] as const;

export const WORKSHOP_SPECIALTIES = [
  {
    id: 'general_mechanics',
    title: 'ميكانيكا عامة وتوضيب محركات',
    desc: 'صيانة دورية، محركات بنزين وديزل، وأنظمة نقل الحركة',
  },
  {
    id: 'auto_electrical',
    title: 'كهرباء سيارات وبرمجة كمبيوتر',
    desc: 'فحص كمبيوتر OBD، ضفائر، حساسات، وأنظمة إشعال',
  },
  {
    id: 'body_and_paint',
    title: 'سمكرة ودهان وهياكل',
    desc: 'إصلاح حوادث، قطع بودي خارجية، وطلاء حراري',
  },
  {
    id: 'suspension_brakes',
    title: 'عفشة ونظام تعليق وفرامل',
    desc: 'مساعدات، مقصات، أذرعة، وأنظمة فرامل ABS',
  },
  {
    id: 'ac_cooling',
    title: 'تكييف وأنظمة تبريد',
    desc: 'كمبروسرات، رديترات، وشحن فريون',
  },
  {
    id: 'hybrid_ev',
    title: 'صيانة سيارات هايبرد وكهربائية',
    desc: 'بطاريات الهايبرد، الإنفيرتر، وأنظمة الطاقة الحديثة',
  },
  {
    id: 'gearbox_transmission',
    title: 'توضيب جيربوكس أوتوماتيك وعادي',
    desc: 'ناقل حركة CVT، دبل كلتش، وأنظمة الدفع الرباعي',
  },
] as const;

export interface WorkshopRegisterPayload {
  user_id: number;
  workshop_name: string;
  workshop_specialties: string[]; // مصفوفة للتعامل المرن في الواجهة
  workshop_specialty: string; // نص منسق للإرسال لقاعدة البيانات
  commercial_register: string;
  cr_document_name?: string;
  tax_number: string;
  tax_document_name?: string;
  cr_expiry_date: string;
  city_id: number;
  address_text: string;
  latitude: number | null;
  longitude: number | null;
  is_location_confirmed: boolean;
  status: 'pending' | 'active' | 'rejected';
  has_mobile_service: boolean;
  preferred_catalog_lang: 'ar' | 'en';
  terms_confirmed: boolean;
  created_at?: string;
}

export interface WorkshopStepErrors {
  workshop_name?: string;
  workshop_specialties?: string;
  city_id?: string;
  address_text?: string;
  location?: string;
  commercial_register?: string;
  cr_document?: string;
  tax_number?: string;
  cr_expiry_date?: string;
  terms_confirmed?: string;
}