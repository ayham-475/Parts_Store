export interface WorkingHoursParsed {
  mode: 'single_shift' | 'double_shift';
  days: string;
  from: string;
  to: string;
  eveningFrom?: string;
  eveningTo?: string;
}

export interface StoreProfileData {
  id: string | number;
  user_id: string | number;
  store_name: string;
  slug: string;
  bio?: string;
  logo_url: string;
  cover_url?: string;
  city_id: number;
  address_text: string;
  whatsapp_number: string;
  is_whatsapp_verified: boolean;
  is_business_verified: boolean;
  is_store_verified: boolean;
  trust_score: number;
  working_hours_json: string;
  delivery_offered: boolean;
  avg_response_time: number;
  return_policy_days: number;
  supported_brands: string[];
  created_at?: string;
  updated_at?: string;
}

export interface StoreOwnerData {
  id: string | number;
  full_name: string;
  phone: string;
  email: string;
  user_role: string;
  status: string;
}

export interface EditableProfilePayload {
  store_name: string;
  slug: string;
  bio: string;
  logo_url: string;
  cover_url: string;
  city_id: number;
  address_text: string;
  whatsapp_number: string;
  email: string;
  supported_brands: string[];
}

export const CITIES_MAP: Record<number, string> = {
  1: 'أمانة العاصمة (صنعاء)',
  2: 'عدن',
  3: 'تعز',
  4: 'إب',
  5: 'الحديدة',
  6: 'حضرموت',
  7: 'ذمار',
  8: 'مأرب',
};

export const AVAILABLE_BRANDS: string[] = [
  'تويوتا Toyota',
  'لكزس Lexus',
  'هيونداي Hyundai',
  'كيا Kia',
  'نيسان Nissan',
  'ميتسوبيشي Mitsubishi',
  'هوندا Honda',
  'مازدا Mazda',
  'مرسيدس Mercedes',
  'بي إم دبليو BMW',
  'فورد Ford',
];