'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2, ShieldAlert, Clock, LogOut } from 'lucide-react';
import {
  AppRole,
  PermissionKey,
} from '../../features/auth/permissions';
import { useAuthSession } from '../../Hooks/UseContext/useAuthSession';

interface RoleGuardProps {
  /** الأدوار المسموح لها بدخول هذا المسار */
  allowedRoles: AppRole[];
  /** صلاحية دقيقة إضافية (اختياري) */
  requiredPermission?: PermissionKey;
  /** منع الدخول إذا كان الحساب معلقاً أو قيد المراجعة */
  requireActiveAccount?: boolean;
  children: React.ReactNode;
}

export function RoleGuard({
  allowedRoles,
  requiredPermission,
  requireActiveAccount = false,
  children,
}: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    role,
    accountStatus,
    isAuthenticated,
    isLoading,
    can,
    homeRoute,
    clearAuthSession,
  } = useAuthSession();

  const roleAllowed = allowedRoles.includes(role);
  const permissionAllowed = requiredPermission
    ? can(requiredPermission)
    : true;
  const isAuthorized = roleAllowed && permissionAllowed;

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthorized) {
      if (!isAuthenticated) {
        router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      } else {
        router.replace(homeRoute);
      }
    }
  }, [isLoading, isAuthorized, isAuthenticated, homeRoute, pathname, router]);

  if (isLoading || !isAuthorized) {
    return (
      <div
        dir="rtl"
        className="min-h-[65vh] flex flex-col items-center justify-center gap-3 bg-[#F8FAFC]"
      >
        <Loader2 className="w-8 h-8 animate-spin text-[#0057FF]" />
        <p className="text-xs font-black text-slate-600">
          جاري التحقق من صلاحيات الوصول...
        </p>
      </div>
    );
  }

  // معالجة الحساب المحظور
  if (accountStatus === 'suspended') {
    return (
      <div
        dir="rtl"
        className="min-h-[70vh] flex items-center justify-center p-4 bg-[#F8FAFC]"
      >
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 p-7 text-center space-y-4 shadow-lg">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-black text-slate-900">
            تم إيقاف هذا الحساب مؤقتاً
          </h2>
          <p className="text-xs font-bold text-slate-500 leading-relaxed">
            يرجى التواصل مع إدارة منصة غيار لمراجعة حالة حسابك واستعادة الصلاحيات.
          </p>
          <button
            type="button"
            onClick={() => clearAuthSession()}
            className="w-full h-11 rounded-xl bg-slate-900 text-white text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>
    );
  }

  // معالجة المنشأة قيد المراجعة الإدارية عند تفعيل requireActiveAccount
  if (requireActiveAccount && accountStatus === 'pending_review') {
    return (
      <div
        dir="rtl"
        className="min-h-[70vh] flex items-center justify-center p-4 bg-[#F8FAFC]"
      >
        <div className="max-w-md w-full bg-white rounded-3xl border border-amber-200 p-7 text-center space-y-4 shadow-lg">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-black text-slate-900">
            ملف منشأتك قيد المراجعة والاعتماد
          </h2>
          <p className="text-xs font-bold text-slate-500 leading-relaxed">
            فريق التوثيق يراجع بيانات السجل التجاري والوثائق المرفوعة، وسيتم إشعارك فور التفعيل.
          </p>
          <button
            type="button"
            onClick={() => clearAuthSession()}
            className="w-full h-11 rounded-xl bg-[#0A1128] text-white text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}