'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '../../features/auth/services/user.service';

// أدوار بسيطة وواضحة للمتجر الواحد
export type AppRole = 'admin' | 'customer' | 'guest';

// بيانات المستخدم كما ترجع من Django
export interface SessionUser {
  id: number | string;
  username?: string;
  full_name?: string;
  email?: string | null;
  phone?: string | null;
  is_staff?: boolean;
  is_superuser?: boolean;
  is_active?: boolean;
}

export interface SetSessionInput {
  user: SessionUser;
  token: string;
}

interface AuthSessionContextValue {
  user: SessionUser | null;
  role: AppRole;
  isAdmin: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuthSession: (payload: SetSessionInput) => void;
  clearAuthSession: () => Promise<void>;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

// التأكد أن القيمة موجودة وليست النص "undefined" أو "null"
function isValidValue(value: string | null | undefined): value is string {
  return Boolean(value && value !== 'undefined' && value !== 'null');
}

// تحديد دور المستخدم من حقول Django مباشرةً
function getUserRole(user: SessionUser | null): AppRole {
  if (!user) return 'guest';
  if (user.is_superuser || user.is_staff) return 'admin';
  return 'customer';
}

// حفظ الكوكيز ليقرأها middleware.ts
function saveCookies(token: string, role: AppRole) {
  const maxAge = 60 * 60 * 24 * 7; // 7 أيام
  document.cookie = `ghyar_token=${encodeURIComponent(token)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  document.cookie = `ghyar_role=${encodeURIComponent(role)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

// حذف الكوكيز عند تسجيل الخروج
function deleteCookies() {
  document.cookie = 'ghyar_token=; path=/; max-age=0; SameSite=Lax';
  document.cookie = 'ghyar_role=; path=/; max-age=0; SameSite=Lax';
}

export function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // استرجاع الجلسة عند فتح الصفحة أو تحديثها
  useEffect(() => {
    try {
      const token = localStorage.getItem('access_token');
      const savedUser = localStorage.getItem('current_user');

      if (!isValidValue(token) || !isValidValue(savedUser)) {
        deleteCookies();
        setUser(null);
      } else {
        const parsedUser: SessionUser = JSON.parse(savedUser);
        const userRole = getUserRole(parsedUser);

        setUser(parsedUser);
        saveCookies(token, userRole);
      }
    } catch {
      localStorage.removeItem('access_token');
      localStorage.removeItem('current_user');
      deleteCookies();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // حفظ الجلسة بعد تسجيل الدخول
  const setAuthSession = ({ user: newUser, token }: SetSessionInput) => {
    if (!isValidValue(token)) {
      console.error('التوكن مفقود أو قيمته undefined — تأكد من اسم التوكن القادم من Django.');
      return;
    }

    const userRole = getUserRole(newUser);

    localStorage.setItem('access_token', token);
    localStorage.setItem('current_user', JSON.stringify(newUser));
    saveCookies(token, userRole);

    setUser(newUser);
  };

  // تسجيل الخروج وتنظيف كل البيانات القديمة
  const clearAuthSession = async () => {
    try {
      await authService.logout();
    } catch {
      // نستمر بحذف الجلسة محلياً حتى لو فشل الاتصال بالخادم
    }

    localStorage.removeItem('access_token');
    localStorage.removeItem('current_user');
    localStorage.removeItem('current_store');
    localStorage.removeItem('current_staff_role');
    deleteCookies();

    setUser(null);
    router.replace('/login');
  };

  const role = getUserRole(user);
  const isAdmin = role === 'admin';
  const isAuthenticated = Boolean(user);

  return (
    <AuthSessionContext.Provider
      value={{
        user,
        role,
        isAdmin,
        isAuthenticated,
        isLoading,
        setAuthSession,
        clearAuthSession,
      }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession() {
  const context = useContext(AuthSessionContext);
  if (!context) {
    throw new Error('يجب استخدام useAuthSession داخل AuthSessionProvider');
  }
  return context;
}