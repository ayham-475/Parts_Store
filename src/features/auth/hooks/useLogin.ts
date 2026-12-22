'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '../services/user.service';
import type { LoginRequest } from '../types/auth';
import { useToast } from '../../../Hooks/UseContext/useToast';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';

export const useLogin = () => {
  const router = useRouter();
  const toast = useToast();
  const { setAuthSession } = useAuthSession();

  const [formData, setFormData] = useState<LoginRequest>({
    phone: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (field: keyof LoginRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const executeLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    // 1. التأكد من أن الحقول غير فارغة
    if (!formData.phone.trim() || !formData.password) {
      setError('الرجاء إدخال رقم الهاتف وكلمة المرور');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // 2. إرسال البيانات إلى الخادم
      const response = await authService.login({
        phone: formData.phone.trim(),
        password: formData.password,
      });

      const user = response.user;
  console.log("Login response:", user);

      // 3. حفظ بيانات المستخدم والتوكن في الجلسة
      setAuthSession({
        user: user,
        token: response.token,
      });

      setSuccess(true);
      toast.showHideToast('تم تسجيل الدخول بنجاح');

      // 4. توجيه المستخدم حسب نوع حسابه
 if (user.is_superuser || user.is_staff) {
  router.push('/dashboard');
} else {
  router.push('/');
}
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'فشل تسجيل الدخول. تأكد من صحة البيانات أو تشغيل الخادم.';
      setError(message);
      setFormData((prev) => ({ ...prev, password: '' }));
    } finally {
      setLoading(false);
    }
  };

  return { formData, handleChange, executeLogin, loading, error, success };
};