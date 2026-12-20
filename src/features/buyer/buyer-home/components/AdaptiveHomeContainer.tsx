'use client';

import React, { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { CustomerHomeView } from './CustomerHomeView';
import { WorkshopHomeView } from './WorkshopHomeView';

type ViewMode = 'guest' | 'customer' | 'workshop';

interface AdaptiveHomeContainerProps {
  /** محتوى الصفحة الرئيسية للزائر كما هو حالياً */
  guestContent: React.ReactNode;
}

export function AdaptiveHomeContainer({
  guestContent,
}: AdaptiveHomeContainerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('guest');
  const [displayName, setDisplayName] = useState<string>('عبدالرحمن السقاف');

  // قراءة نوع المستخدم تلقائياً عند تسجيل الدخول
  useEffect(() => {
    const syncRoleFromStorage = () => {
      try {
        const raw = localStorage.getItem('current_user');
        if (!raw || raw === 'undefined' || raw === 'null') {
          setViewMode('guest');
          return;
        }
        const user = JSON.parse(raw);
        const role = user.user_Role || user.user_role;
        setDisplayName(user.full_name || 'مستخدم غيار');

        if (role === 'workshop') {
          setViewMode('workshop');
        } else if (role === 'customer') {
          setViewMode('customer');
        } else {
          setViewMode('guest');
        }
      } catch {
        setViewMode('guest');
      }
    };

    syncRoleFromStorage();
    window.addEventListener('ghyar-auth-changed', syncRoleFromStorage);
    window.addEventListener('storage', syncRoleFromStorage);
    return () => {
      window.removeEventListener('ghyar-auth-changed', syncRoleFromStorage);
      window.removeEventListener('storage', syncRoleFromStorage);
    };
  }, []);

  return (
    <>
      {/* شريط معاينة سريع للتنقل بين الواجهات الثلاث أثناء التطوير */}
      <div
        dir="rtl"
        className="bg-[#041523] border-b border-white/10 px-4 py-2 text-white"
      >
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>معاينة الواجهة حسب نوع المستخدم:</span>
          </span>

          <div className="flex items-center gap-1.5">
            {(
              [
                { key: 'guest', label: '1. واجهة الزائر' },
                { key: 'customer', label: '2. واجهة العميل العادي' },
                { key: 'workshop', label: '3. واجهة الورشة (B2B)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setViewMode(tab.key)}
                className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  viewMode === tab.key
                    ? 'bg-[#FBBF24] text-[#0A1128]'
                    : 'bg-white/10 hover:bg-white/20 text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* عرض الواجهة المناسبة */}
      {viewMode === 'guest' && <>{guestContent}</>}
      {viewMode === 'customer' && <CustomerHomeView userName={displayName} />}
      {viewMode === 'workshop' && <WorkshopHomeView workshopName={displayName} />}
    </>
  );
}