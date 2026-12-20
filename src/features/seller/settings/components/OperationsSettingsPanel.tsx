'use client';

import React, { useState } from 'react';
import {
  Clock,
  Truck,
  RotateCcw,
  PauseCircle,
  CheckCircle2,
  Save,
  Loader2,
  Sun,
  Moon,
} from 'lucide-react';
import {
  OperationsSettingsPayload,
  StoreSettingsEntity,
  WorkingHoursConfig,
} from '../types';
import { parseWorkingHours } from '../services/sellerSettings.service';

interface Props {
  store: StoreSettingsEntity;
  onSave: (payload: OperationsSettingsPayload) => Promise<void>;
}

const DAY_PRESETS = [
  'السبت - الخميس',
  'الأحد - الخميس',
  'طوال أيام الأسبوع (7 أيام)',
];

export const OperationsSettingsPanel = ({ store, onSave }: Props) => {
  const initialHours = parseWorkingHours(store.working_hours_json);

  const [isVacationMode, setIsVacationMode] = useState<boolean>(
    Boolean(store.is_vacation_mode)
  );
  const [vacationMessage, setVacationMessage] = useState<string>(
    store.vacation_message ||
      'المتجر في إجازة مؤقتة حالياً، سنعود لاستقبال طلباتكم قريباً.'
  );
  const [deliveryOffered, setDeliveryOffered] = useState<boolean>(
    Boolean(store.delivery_offered)
  );
  const [avgResponseTime, setAvgResponseTime] = useState<number>(
    Number(store.avg_response_time ?? 15)
  );
  const [returnPolicyDays, setReturnPolicyDays] = useState<number>(
    Number(store.return_policy_days ?? 3)
  );
  const [hours, setHours] = useState<WorkingHoursConfig>(initialHours);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave({
        is_vacation_mode: isVacationMode,
        vacation_message: vacationMessage.trim(),
        delivery_offered: deliveryOffered,
        avg_response_time: Math.max(5, Number(avgResponseTime) || 15),
        return_policy_days: Math.max(0, Number(returnPolicyDays) || 0),
        working_hours_json: JSON.stringify(hours),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. حالة استقبال الطلبات (وضع الإجازة) */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[15px] font-black text-[#0F172A]">
              حالة تشغيل المتجر واستقبال الطلبات
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              تحكّم في إتاحة المتجر للعملاء أو تفعيل وضع الإجازة المؤقتة أثناء
              الجرد أو الأعياد.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
              isVacationMode
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {isVacationMode ? (
              <>
                <PauseCircle className="w-3.5 h-3.5" />
                <span>وضع الإجازة مفعّل</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>مفتوح للطلبات</span>
              </>
            )}
          </span>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                تفعيل وضع الإجازة (إيقاف الطلبات الجديدة مؤقتاً)
              </p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                عند التفعيل، تظل منتجاتك ظاهرة للتصفح لكن يُعطّل زر الشراء
                وتُعفى من غرامات تأخير التجهيز، مع استمرار التزامك بالطلبات
                السابقة الجارية.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isVacationMode}
              onClick={() => setIsVacationMode((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                isVacationMode ? 'bg-amber-500' : 'bg-slate-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  isVacationMode ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {isVacationMode && (
            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                الرسالة التنبيهية للعملاء أثناء الإجازة
              </label>
              <input
                type="text"
                value={vacationMessage}
                onChange={(e) => setVacationMessage(e.target.value)}
                placeholder="مثال: المتجر مغلق للجرد السنوي ونعود يوم السبت القادم."
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-medium text-[#0F172A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/10 outline-none transition-all"
              />
            </div>
          )}
        </div>
      </section>

      {/* 2. ساعات العمل ونظام الدوام */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-[#2563EB]" />
          <div>
            <h2 className="text-[15px] font-black text-[#0F172A]">
              جدول ساعات العمل الرسمي
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              يُستخدم لحساب مهلة التجهيز تلقائياً وإظهار حالة «مفتوح الآن»
              للمشترين والورش.
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* اختيار نظام الفترة الواحدة أو الفترتين */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                setHours((prev) => ({ ...prev, mode: 'single_shift' }))
              }
              className={`p-3.5 rounded-xl border text-right transition-all cursor-pointer ${
                hours.mode === 'single_shift'
                  ? 'border-[#2563EB] bg-blue-50/40 ring-1 ring-[#2563EB]'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-[#2563EB]" />
                <span className="text-xs font-black text-[#0F172A]">
                  دوام متواصل (فترة واحدة)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                مناسب للمستودعات ومراكز التوزيع ذات الدوام الممتد.
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                setHours((prev) => ({
                  ...prev,
                  mode: 'double_shift',
                  eveningFrom: prev.eveningFrom || '16:00',
                  eveningTo: prev.eveningTo || '21:00',
                }))
              }
              className={`p-3.5 rounded-xl border text-right transition-all cursor-pointer ${
                hours.mode === 'double_shift'
                  ? 'border-[#2563EB] bg-blue-50/40 ring-1 ring-[#2563EB]'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4 text-[#2563EB]" />
                <span className="text-xs font-black text-[#0F172A]">
                  فترتان (صباحية ومسائية)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                النظام الشائع لمحلات قطع الغيار والورش في السوق اليمني.
              </p>
            </button>
          </div>

          {/* أيام العمل */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              أيام العمل الأسبوعية
            </label>
            <div className="flex flex-wrap gap-2 mb-2.5">
              {DAY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setHours((prev) => ({ ...prev, days: preset }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    hours.days === preset
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={hours.days}
              onChange={(e) =>
                setHours((prev) => ({ ...prev, days: e.target.value }))
              }
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] outline-none"
            />
          </div>

          {/* أوقات الدوام */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-3">
              <span className="text-xs font-black text-[#0F172A]">
                {hours.mode === 'double_shift'
                  ? 'الفترة الصباحية'
                  : 'ساعات العمل اليومية'}
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    من الساعة
                  </label>
                  <input
                    type="time"
                    value={hours.from}
                    onChange={(e) =>
                      setHours((prev) => ({ ...prev, from: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-bold text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    إلى الساعة
                  </label>
                  <input
                    type="time"
                    value={hours.to}
                    onChange={(e) =>
                      setHours((prev) => ({ ...prev, to: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-bold text-[#0F172A]"
                  />
                </div>
              </div>
            </div>

            {hours.mode === 'double_shift' && (
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-3">
                <span className="text-xs font-black text-[#0F172A]">
                  الفترة المسائية
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      من الساعة
                    </label>
                    <input
                      type="time"
                      value={hours.eveningFrom || '16:00'}
                      onChange={(e) =>
                        setHours((prev) => ({
                          ...prev,
                          eveningFrom: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-bold text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      إلى الساعة
                    </label>
                    <input
                      type="time"
                      value={hours.eveningTo || '21:00'}
                      onChange={(e) =>
                        setHours((prev) => ({
                          ...prev,
                          eveningTo: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-bold text-[#0F172A]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. سياسات التوصيل والاسترجاع وسرعة الاستجابة */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <Truck className="w-4 h-4 text-[#2563EB]" />
          <div>
            <h2 className="text-[15px] font-black text-[#0F172A]">
              سياسات التوصيل والاسترجاع والخدمة (SLA)
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              تؤثر هذه الإعدادات مباشرة على تقييم الثقة وترتيب ظهور متجرك في
              نتائج البحث.
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                توفير خدمة التوصيل المباشر للعملاء والورش
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                إتاحة خيار التوصيل داخل المدينة أو الشحن للمحافظات بجانب خيار
                الاستلام من المحل.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={deliveryOffered}
              onClick={() => setDeliveryOffered((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                deliveryOffered ? 'bg-[#2563EB]' : 'bg-slate-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  deliveryOffered ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                متوسط زمن الرد على التسعيرات والطلبات (بالدقائق)
              </label>
              <input
                type="number"
                min={5}
                max={240}
                value={avgResponseTime}
                onChange={(e) => setAvgResponseTime(Number(e.target.value))}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0F172A] focus:border-[#2563EB] outline-none"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                المتاجر التي ترد خلال 15 دقيقة تحصل على شارة «استجابة سريعة».
              </p>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                <span>مدة سياسة الاسترجاع والاستبدال (بالأيام)</span>
              </label>
              <select
                value={returnPolicyDays}
                onChange={(e) => setReturnPolicyDays(Number(e.target.value))}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-[#0F172A] focus:border-[#2563EB] outline-none"
              >
                <option value={0}>لا يوجد استرجاع (القطع الكهربائية فقط)</option>
                <option value={3}>3 أيام (المعيار القياسي)</option>
                <option value={7}>7 أيام (يزيد ثقة الأفراد والورش)</option>
                <option value={14}>14 يوماً (ضمان ممتد)</option>
              </select>
            </div>
          </div>
        </div>

        {/* شريط الحفظ السفلي */}
        <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>حفظ إعدادات التشغيل</span>
          </button>
        </div>
      </section>
    </form>
  );
};