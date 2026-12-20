'use client'; // تأكد من وجودها في السطر الأول إذا كنت تستخدم Next.js App Router
import { User } from '../../features/auth/types/user';
import React, { createContext, useState, useEffect, useMemo ,useCallback } from 'react';
import {RegisterResponseStore} from '../../features/auth/types/auth';
import { useRouter } from 'next/navigation';
import { authService } from '../../features/auth/services/user.service';

export interface MerchantStoreContextValue {
  user: User | null;
  store: RegisterResponseStore | null;
  logout:()=>Promise<void>
}

export const StoreDataContext = createContext<MerchantStoreContextValue | null>(null);

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  const [storeData, setStoreData] = useState<RegisterResponseStore | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const router=useRouter()
  useEffect(() => {
    const loadDataStore = () => {
      try {
        const savedUser = localStorage.getItem('current_user');
        const savedStore = localStorage.getItem('current_store');

        if (savedUser && savedStore) {
          setUserData(JSON.parse(savedUser));
          setStoreData(JSON.parse(savedStore));
        }
      } catch (error) {
        console.error('خطأ في قراءة البيانات من الـ localStorage:', error);
        localStorage.removeItem('current_user');
        localStorage.removeItem('current_store');
      }
    };

    loadDataStore();
  }, []);
  const logout = useCallback(async () => {
  try {
    // TODO: فعّل هذا الجزء عند ربط الباك إند الحقيقي لإلغاء الجلسة وحذف الـ HttpOnly Cookie
    // await fetch('/api/auth/logout', {
    //   method: 'POST',
    //   credentials: 'include',
    // });
  } catch (error) {
    console.error('فشل الاتصال بالسيرفر أثناء تسجيل الخروج:', error);
  } finally {
    localStorage.removeItem('current_user');
    localStorage.removeItem('current_store');
    setUserData(null);
    setStoreData(null);

    router.replace('/login');
    router.refresh();
  }
}, [router]);

  const value = useMemo<MerchantStoreContextValue>(
    () => ({
      user: userData,
      store: storeData,
      logout,
    }),
    [userData, storeData,logout],
    
  );

  return (
    <StoreDataContext.Provider value={value}>
      {children}
    </StoreDataContext.Provider>
  );
};