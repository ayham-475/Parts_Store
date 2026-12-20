'use client';

import React from 'react';
import { ToastProvider } from './useToast';
import { DialogProvider } from './useDialog';
import { AuthSessionProvider } from './useAuthSession';
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
<AuthSessionProvider>
    <ToastProvider>
      <DialogProvider>
        {children}
      </DialogProvider>
    </ToastProvider>
    </AuthSessionProvider>
  );
}