import type { User, Store } from './user';

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  store?: RegisterResponseStore | null;
  workshop?: Record<string, unknown> | null;
  staffRole?: 'owner' | 'accountant' | 'warehouse_manager' | 'picker';
  token: string;
}

export interface AuthResponsestore {
  user?: Store;
  store?: RegisterResponseStore;
  token: string;
  refresh_token?: string;
}

export interface RegisterRequest {
  user_type: 'customer' | 'seller';
  full_name: string;
  phone: string;
  email: string;
  user_Role: 'customer' | 'store' | 'workshop' | 'seller';
  password: string;
  password_confirmation: string;
  city: string;
  terms_accepted: boolean;
}

export interface RegisterResponseStore {
  id?: string;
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
