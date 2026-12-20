'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authService } from '../services/user.service';
import type { LoginRequest } from '../types/auth';
import { useToast } from '../../../Hooks/UseContext/useToast';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';
import { AppRole, getDefaultHomeRoute } from '../permissions';
import { isSafeRedirectPath } from '../../../lib/security/sanitize';

export const useLogin = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const { setAuthSession } = useAuthSession();

  const [formData, setFormData] = useState<LoginRequest>({
    phone: '',
    password: '',
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const handleChange = (field: keyof LoginRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const executeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!formData.phone.trim() || !formData.password) {
      setError('الرجاء إدخال رقم الهاتف وكلمة المرور');
      setLoading(false);
      return;
    }

    try {
      const response = await authService.login({
        phone: formData.phone.trim(),
        password: formData.password,
      });

      type AuthenticatedRole = Exclude<AppRole, 'guest'>;
      const rawUser = response.user;
      const resolvedRole: AuthenticatedRole =
        rawUser.user_role || rawUser.user_Role || 'customer';

      setAuthSession({
        user: {
          ...rawUser,
          id: rawUser.id,
          user_role: resolvedRole,
        },
        token: response.token,
        store: response.store ?? null,
        workshop: (response.workshop as any) ?? null,
        staffRole: response.staffRole ?? 'owner',
      });

      setSuccess(true);
      toast.showHideToast('تم تسجيل الدخول بنجاح');

      const defaultRoute = getDefaultHomeRoute(resolvedRole, {
        hasStoreProfile:
          resolvedRole === 'seller' ? Boolean(response.store) : undefined,
        hasWorkshopProfile:
          resolvedRole === 'workshop' ? Boolean(response.workshop) : undefined,
      });

      const requestedRedirect = searchParams.get('redirect');
      const targetPath = isSafeRedirectPath(requestedRedirect)
        ? requestedRedirect
        : defaultRoute;

      setTimeout(() => {
        router.replace(targetPath);
      }, 450);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'فشل الاتصال بالخادم. تأكد من صحة البيانات أو تشغيل الخادم.';

      setError(message);
      setFormData((prev) => ({ ...prev, password: '' }));
    } finally {
      setLoading(false);
    }
  };

  return { formData, handleChange, executeLogin, loading, error, success };
};
