'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuthSession } from '../../Hooks/UseContext/useAuthSession';

export function GuestEntryGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading, homeRoute } = useAuthSession();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(homeRoute);
    }
  }, [isLoading, isAuthenticated, homeRoute, router]);

  if (isLoading || isAuthenticated) {
    return (
      <div
        dir="rtl"
        className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#041523] text-white"
      >
        <Loader2 className="w-8 h-8 animate-spin text-[#FBBF24]" />
        <p className="text-xs font-black text-slate-300">
          جاري توجيهك إلى مساحتك...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}