'use client';

import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Send,
  CheckCircle2,
  MessageSquareHeart,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { apiRequest } from '../../lib/api/client';
import { API_ENDPOINTS } from '../../lib/api/endpoints';
import {
  sanitizeEmail,
  sanitizeRichNote,
  sanitizeText,
  sanitizeYemenPhone,
} from '../../lib/security/sanitize';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('استشارة تصميم أو تفصيل أثاث');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = sanitizeText(name);
    const cleanPhone = sanitizeYemenPhone(phone);
    const cleanEmail = sanitizeEmail(email);
    const cleanSubject = sanitizeText(subject);
    const cleanMessage = sanitizeRichNote(message, 1500);

    if (cleanName.length < 2) {
      setErrorMsg('يرجى إدخال الاسم الكامل بشكل صحيح.');
      return;
    }
    if (!cleanPhone || cleanPhone.length < 9) {
      setErrorMsg('يرجى إدخال رقم جوال يمني صحيح مكون من 9 أرقام.');
      return;
    }
    if (cleanMessage.length < 10) {
      setErrorMsg('يرجى كتابة تفاصيل طلبك أو استفسارك (10 أحرف على الأقل).');
      return;
    }

    setIsSubmitting(true);
    try {
      const refCode = `MSG-${Date.now().toString().slice(-6)}`;
      await apiRequest(API_ENDPOINTS.contactMessages, {
        method: 'POST',
        body: JSON.stringify({
          reference_code: refCode,
          full_name: cleanName,
          phone: cleanPhone,
          email: cleanEmail || null,
          subject: cleanSubject,
          message: cleanMessage,
          status: 'new',
          created_at: new Date().toISOString(),
        }),
      });
      setSubmittedRef(refCode);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setErrorMsg('تعذر إرسال الرسالة حالياً، يرجى التأكد من اتصال خادم البيانات والمحاولة مجدداً.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-12 md:py-16 bg-[#FAF8F5] border-t border-[#E5DDD0]"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* بيانات التواصل */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E5DDD0] text-xs font-extrabold text-[#0F766E]">
              <MessageSquareHeart className="w-3.5 h-3.5" />
              <span>خدمة العملاء واستشارات الديكور</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#141B29]">
              تواصل مع مستشاري الأثاث والديكور
            </h2>

            <p className="text-sm text-[#4A5568] leading-relaxed">
              هل تحتاج إلى معاينة مقاسات، أو عرض سعر لتأثيث فيلا أو مشروع فندقي، أو متابعة طلبك؟ فريقنا جاهز لخدمتك يومياً.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-[#E5DDD0]">
                <div className="w-10 h-10 rounded-xl bg-[#FDF8EE] text-[#C8922D] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#64748B]">الخط الساخن وواتساب المبيعات</p>
                  <p className="text-sm font-black text-[#141B29] mt-0.5" dir="ltr">
                    +967 779 549 785
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-[#E5DDD0]">
                <div className="w-10 h-10 rounded-xl bg-[#EEF6F4] text-[#0F766E] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#64748B]">البريد الإلكتروني الرسمي</p>
                  <p className="text-sm font-black text-[#141B29] mt-0.5" dir="ltr">
                    care@riwaq-furniture.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-[#E5DDD0]">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#141B29] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#64748B]">المركز الرئيسي وصالة العرض</p>
                  <p className="text-sm font-bold text-[#141B29] mt-0.5">
                    صنعاء - شارع الخمسين، حي الأصبحي — وشبكة معارض في عدن وتعز
                  </p>
                  <p className="text-xs text-[#64748B] mt-1 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#0F766E]" />
                    السبت - الخميس: 9:00 صباحاً حتى 10:00 مساءً
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* نموذج الإرسال المرتبط بـ db.json */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5DDD0] p-6 sm:p-8 shadow-xs">
            {submittedRef ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-xl font-black text-[#141B29]">
                  تم استلام رسالتك وحفظها بنجاح
                </h3>
                <p className="text-sm text-[#4A5568]">
                  رقم المرجع الخاص بطلبك:{' '}
                  <span className="font-mono font-bold text-[#0F766E]">{submittedRef}</span>
                </p>
                <p className="text-xs text-[#64748B]">
                  سيتواصل معك أحد مستشاري رُوَاق خلال ساعات العمل الرسمية.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="px-5 py-2.5 rounded-xl bg-[#141B29] text-white text-xs font-bold hover:bg-[#1E293B] transition-colors cursor-pointer"
                >
                  إرسال رسالة جديدة
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="text-lg font-black text-[#141B29] mb-2">
                  أرسل استفسارك أو اطلب زيارة معاينة
                </h3>

                {errorMsg && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#4A5568]">
                      الاسم الكامل *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: م. سارة الحداد"
                      className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-sm text-[#141B29] focus:outline-none focus:border-[#C8922D]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#4A5568]">
                      رقم الجوال (واتساب) *
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="77xxxxxxx"
                      className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-sm text-[#141B29] text-right focus:outline-none focus:border-[#C8922D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#4A5568]">
                      البريد الإلكتروني (اختياري)
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-sm text-[#141B29] text-right focus:outline-none focus:border-[#C8922D]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#4A5568]">
                      نوع الاستفسار
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#141B29] focus:outline-none focus:border-[#C8922D]"
                    >
                      <option value="استشارة تصميم أو تفصيل أثاث">
                        استشارة تصميم أو تفصيل أثاث
                      </option>
                      <option value="عرض سعر مشروع أو فندق (B2B)">
                        عرض سعر مشروع أو فندق (B2B)
                      </option>
                      <option value="متابعة طلب وشحن وتركيب">
                        متابعة طلب وشحن وتركيب
                      </option>
                      <option value="انضمام معرض أثاث جديد">
                        انضمام معرض أثاث جديد
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#4A5568]">
                    تفاصيل الرسالة *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="اكتب أبعاد الغرفة، القطع المطلوبة، أو استفسارك..."
                    className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-sm text-[#141B29] focus:outline-none focus:border-[#C8922D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#141B29] hover:bg-[#1E293B] disabled:opacity-60 text-white font-extrabold text-sm transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#FBBF24]" />
                  <span>{isSubmitting ? 'جاري الإرسال والحفظ...' : 'إرسال الرسالة الآن'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
