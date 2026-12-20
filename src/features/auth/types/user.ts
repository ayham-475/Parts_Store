export interface User {
  id: number | string;
  phone: string;
  phone_verified_at: string | null;
  full_name: string;
  email?: string | null;
  city?: string;
  user_Role?: 'customer' | 'seller' | 'workshop' | 'admin';
  user_role?: 'customer' | 'seller' | 'workshop' | 'admin';
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  updated_at: string;
}

export interface Store {
  id: number | string;
  user_id: number | string;
  store_name: string;
  slug?: string | null;
  logo_url?: string | null;
  city_id?: number | null;
  address_text?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  whatsapp_number?: string | null;
  is_whatsapp_verified: boolean;
  is_business_verified: boolean;
  is_store_verified: boolean;
  tax_number?: string | null;
  cr_expiry_date?: string | null;
  bank_iban?: string | null;
  trust_score: number;
  commission_rate: number;
  working_hours_json?: string | Record<string, string> | null;
  delivery_offered: boolean;
  avg_response_time?: number | null;
  return_policy_days: number;
  supported_brands: string[];
  created_at?: string;
  updated_at?: string;
}
