'use client';

import React, { useState } from 'react';
import { Bell, MoonStar, Save, Loader2, ShieldAlert } from 'lucide-react';
import {
  DEFAULT_NOTIFICATION_PREFS,
  NotificationPreferences,
} from '../types';

interface Props {
  initialPrefs?: NotificationPreferences;
  onSave: (prefs: NotificationPreferences) => Promise<void>;
}

const EVENT_ROWS: Array<{
  key: keyof Pick<
    NotificationPreferences,
    'new_orders' | 'rfq_requests' | 'low_stock' | 'payouts_finance'
  >;
  title: string;
  desc: string;
}> = [
  {
    key: 'new_orders',
    title: 'طلبات الشراء الجديدة وتحديثات الدفع',
    desc: 'تنبيه فوري عند وصول طلب جديد لمتجرك لتجهيزه ضمن المهلة.',
  },
  {
    key: 'rfq_requests',
    title: 'طلبات التسعير الواردة (RFQ)',
    desc: 'إشعار عند بحث ورشة أو عميل عن قطعة مطابقة لتخصص متجرك.',
  },
  {
    key: 'low_stock',
    title: 'تنبيهات انخفاض ونفاد المخزون',
    desc: 'تنبيه عندما تصل كمية صنف إلى حد التنبيه (low_stock_alert).',
  },
  {
    key: 'payouts_finance',
    title: 'الحركات المالية وطلبات السحب',
    desc: 'تأكيد إيداع الأرباح أو تحويل مبالغ السحب إلى حسابك البنكي.',
  },
];

export const NotificationsSettingsPanel = ({ initialPrefs, onSave }: Props) => {
  const [prefs, setPrefs] = useState<NotificationPreferences>(
    initialPrefs || DEFAULT_NOTIFICATION_PREFS
  );
  const [isSaving, setIsSaving] = useState(false);

  const toggleChannel = (
    eventKey: (typeof EVENT_ROWS)[number]['key'],
    channel: 'in_app' | 'whatsapp' | 'sms'
  ) => {
    setPrefs((prev) => ({
      ...prev,
      [eventKey]: {
        ...prev[eventKey],
        [channel]: !prev[eventKey][channel],
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(prefs);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <Bell className="w-4 h-4 text-[#2563EB]" />
          <div>
            <h2 className="text-[15px] font-black text-[#0F172A]">
              مصفوفة قنوات التنبيه
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              اختر القناة المناسبة لكل نوع من أحداث متجرك لتقليل الإزعاج وضمان
              عدم تفويت الطلبات.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-3 px-6 font-bold">نوع الإشعار</th>
                <th className="py-3 px-4 text-center font-bold">داخل النظام</th>
                <th className="py-3 px-4 text-center font-bold">واتساب</th>
                <th className="py-3 px-4 text-center font-bold">رسالة SMS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {EVENT_ROWS.map((row) => (
                <tr key={row.key}>
                  <td className="py-4 px-6">
                    <p className="font-bold text-[#0F172A]">{row.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {row.desc}
                    </p>
                  </td>
                  {(['in_app', 'whatsapp', 'sms'] as const).map((channel) => {
                    const checked = prefs[row.key][channel];
                    return (
                      <td key={channel} className="py-4 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChannel(row.key, channel)}
                          className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] cursor-pointer"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ساعات الهدوء وعدم الإزعاج */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <MoonStar className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-bold text-[#0F172A]">
                  جدولة ساعات الهدوء (عدم الإزعاج)
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  كتم تنبيهات الواتساب والـ SMS غير الطارئة خارج أوقات العمل
                  الليلية.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={prefs.quiet_hours_enabled}
              onClick={() =>
                setPrefs((prev) => ({
                  ...prev,
                  quiet_hours_enabled: !prev.quiet_hours_enabled,
                }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                prefs.quiet_hours_enabled ? 'bg-[#2563EB]' : 'bg-slate-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  prefs.quiet_hours_enabled ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {prefs.quiet_hours_enabled && (
            <div className="grid grid-cols-2 gap-4 max-w-sm pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  بدء الكتم
                </label>
                <input
                  type="time"
                  value={prefs.quiet_from}
                  onChange={(e) =>
                    setPrefs((prev) => ({ ...prev, quiet_from: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-bold text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  انتهاء الكتم
                </label>
                <input
                  type="time"
                  value={prefs.quiet_to}
                  onChange={(e) =>
                    setPrefs((prev) => ({ ...prev, quiet_to: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-bold text-[#0F172A]"
                />
              </div>
            </div>
          )}

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2 text-[11.5px] font-medium text-slate-600">
            <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              ملاحظة أمنية: التنبيهات الحرجة (مثل محاولات الدخول المشبوهة أو
              تغيير الحساب البنكي) تتجاوز وضع عدم الإزعاج تلقائياً لحماية حسابك.
            </span>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>حفظ تفضيلات الإشعارات</span>
          </button>
        </div>
      </section>
    </form>
  );
};