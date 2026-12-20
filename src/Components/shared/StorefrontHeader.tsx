'use client';

import React, { useEffect, useState } from 'react';
import GuestHeader from '../layout/GuestHeader';
import BuyerHeader, { LoggedInBuyerUser } from './BuyerHeader';

export default function StorefrontHeader() {

  const [currentUser, setCurrentUser] = useState<LoggedInBuyerUser | null>(null);

  useEffect(() => {
    const syncUser = () => {
      try {
        const raw = localStorage.getItem('current_user');
        if (!raw || raw === 'undefined' || raw === 'null') {
          setCurrentUser(null);
          return;
        }
        setCurrentUser(JSON.parse(raw) as LoggedInBuyerUser);
      } catch {
        setCurrentUser(null);
      }
    };

    syncUser();

    // التحديث الفوري عند تسجيل الدخول أو الخروج في نفس التبويب أو تبويب آخر
    window.addEventListener('ghyar-auth-changed', syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      window.removeEventListener('ghyar-auth-changed', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);

  if (!currentUser) {
    return <GuestHeader />;
  }

  return <BuyerHeader user={currentUser} />;
}