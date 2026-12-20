import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '../services/user.service';
import type { RegisterRequest } from '../types/auth';

export const useRegister = () => {
  const router = useRouter();
  
  const [formData, setFormData] = useState<RegisterRequest>({
    user_type: 'customer',
    full_name: '',
    user_Role: 'customer',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
    city: 'صنعاء (أمانة العاصمة)',
    terms_accepted: false,
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const handleChange = (field: keyof RegisterRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const executeRegister = async (e: React.FormEvent): Promise<boolean> => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // --- طبقة التحقق المحلي (Validation) ---
    if (!formData.full_name || !formData.phone || !formData.password) {
      setError("الرجاء تعبئة جميع الحقول المطلوبة.");
      setLoading(false);
      return false;
    }
    
    if (formData.password !== formData.password_confirmation) {
      setError("كلمات المرور غير متطابقة، يرجى التأكد منها.");
      setLoading(false);
      return false;
    }

    if (formData.password.length < 8) {
      setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل لحماية حسابك.");
      setLoading(false);
      return false;
    }

    try {
      // console.log("Executing registration with data:", formData);
      const response = await authService.register(formData);

      if (response?.token) {
        localStorage.setItem('access_token', response.token);
      }
      
      setSuccess(true);
      return true;
    } catch (err: any) {
      console.error("🔥 خطأ إنشاء الحساب:", err.message);
      setError(err.message || "فشل الاتصال بالخادم. يرجى التأكد من تشغيل الخادم التجريبي.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { formData, handleChange, executeRegister, loading, error, success };
};



