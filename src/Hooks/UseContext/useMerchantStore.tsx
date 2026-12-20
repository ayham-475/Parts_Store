'use client';

import React, { createContext, useMemo } from 'react';
import { User } from '../../features/auth/types/user';
import { RegisterResponseStore } from '../../features/auth/types/auth';
import { useAuthSession } from './useAuthSession';

export interface MerchantStoreContextValue {
  user: User | null;
  store: RegisterResponseStore | null;
  logout: () => Promise<void>;
}

export const StoreDataContext = createContext<MerchantStoreContextValue>({
  user: null,
  store: null,
  logout: async () => {},
});

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, store, clearAuthSession } = useAuthSession();

  const value = useMemo<MerchantStoreContextValue>(
    () => ({
      user: (user as unknown as User) ?? null,
      store: (store as unknown as RegisterResponseStore) ?? null,
      logout: clearAuthSession,
    }),
    [user, store, clearAuthSession]
  );

  return (
    <StoreDataContext.Provider value={value}>
      {children}
    </StoreDataContext.Provider>
  );
};
