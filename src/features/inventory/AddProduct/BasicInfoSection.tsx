'use client';

import React, { useState, useMemo } from 'react';
import {
  ChevronDown,
  Search,
  Database,
  CheckCircle2,
  Sparkles,
  Unlink,
  Lock,
} from 'lucide-react';
import {
  AddProductFormData,
  MASTER_CATALOG_MOCK,
  MasterCatalogSuggestion,
  PartCondition,
  QualityGrade,
} from '../types';

interface BasicInfoSectionProps {
  formData: AddProductFormData;
  onChange: (patch: Partial<AddProductFormData>) => void;
  isCatalogLocked?: boolean;
}

export const BasicInfoSection = ({
  formData,
  onChange,
  isCatalogLocked = false,
}: BasicInfoSectionProps) => {
  const [catalogQuery, setCatalogQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const suggestions = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    if (!q) return MASTER_CATALOG_MOCK;
    return MASTER_CATALOG_MOCK.filter(
      (item) =>
        item.oemDisplay.toLowerCase().includes(q) ||
        item.nameAr.includes(q) ||
        item.nameEn.toLowerCase().includes(q)
    );
  }, [catalogQuery]);

  const handleSelectCatalogItem = (item: MasterCatalogSuggestion) => {
    const cleanOem = item.oemDisplay.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    onChange({
      masterPartId: item.id,
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      category: item.category,
      displayedPartNumber: item.oemDisplay,
      cleanPartNumber: cleanOem,
      manufacturerName: item.defaultManufacturer,
      countryOfManufacture: item.defaultCountry,
      compatibleVehicles: item.vehicles,
    });
    setCatalogQuery('');
    setShowDropdown(false);
  };

  const handleOemChange = (val: string) => {
    const clean = val.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    onChange({
      displayedPartNumber: val,
      cleanPartNumber: clean,
    });
  };

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 flex-1 min-w-0 shadow-2xs"
      dir="rtl"
    >
      {/* ترويسة القسم */}
      <div className="flex items-center justify-between gap-2 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-1.5 h-6 bg-[#0057FF] rounded-full" />
          <h2 className="text-[15px] sm:text-[16px] font-black text-[#0F172A]">
            الكتالوج المركزي والبيانات الأساسية
          </h2>
        </div>

        {isCatalogLocked ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10.5px] font-black">
            <Lock className="w-3 h-3" />
            <span>هوية الكتالوج مقفلة لحماية الفواتير</span>
          </span>
        ) : (
          formData.masterPartId && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200 text-[10.5px] font-black">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>مرتبط بالكتالوج</span>
            </span>
          )
        )}
      </div>

      {/* مربع البحث في الكتالوج (يظهر في وضع الإضافة أو غير المرتبط فقط) */}
      {!isCatalogLocked && (
        <div className="mb-5 bg-gradient-to-l from-blue-50/90 to-sky-50/50 border border-blue-200/80 p-3.5 sm:p-4 rounded-2xl relative">
          <div className="flex items-center justify-between gap-2 mb-2">
            <label className="flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-black text-[#0057FF]">
              <Database className="w-4 h-4 shrink-0" />
              <span>البحث الذكي في الكتالوج الموحد (master_parts)</span>
            </label>
            {formData.masterPartId && (
              <button
                type="button"
                onClick={() => onChange({ masterPartId: null })}
                className="text-[10.5px] font-extrabold text-slate-500 hover:text-red-600 flex items-center gap-1 cursor-pointer"
              >
                <Unlink className="w-3 h-3" />
                <span>فك الارتباط</span>
              </button>
            )}
          </div>

          <div className="relative">
            <input
              type="text"
              value={catalogQuery}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                setCatalogQuery(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="اكتب رقم القطعة (مثل 04465) أو اسمها لسحب البيانات والسيارات آلياً..."
              className="w-full h-11 pr-10 pl-4 rounded-xl border border-blue-200 bg-white focus:border-[#0057FF] focus:ring-2 focus:ring-blue-500/15 outline-none text-[12.5px] font-bold text-slate-800 shadow-2xs transition-all"
            />
            <Search className="w-4 h-4 text-blue-500 absolute right-3.5 top-3.5 pointer-events-none" />
          </div>

          {showDropdown && (
            <div className="mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden divide-y divide-slate-100">
              <div className="px-3 py-1.5 bg-slate-50 flex items-center justify-between text-[10.5px] font-extrabold text-slate-500">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" /> اختر من الكتالوج للتعبئة التلقائية:
                </span>
                <button
                  type="button"
                  onClick={() => setShowDropdown(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
              {suggestions.length === 0 ? (
                <p className="p-3 text-xs font-bold text-slate-400 text-center">
                  لا توجد قطعة مطابقة في الكتالوج، يمكنك إدخال البيانات يدوياً أدناه.
                </p>
              ) : (
                suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectCatalogItem(item)}
                    className="w-full text-right px-3.5 py-2.5 hover:bg-blue-50/70 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-black text-[#0F172A] truncate">
                        {item.nameAr}
                      </p>
                      <p className="text-[10.5px] font-bold text-slate-500">
                        {item.category} • {item.defaultManufacturer}
                      </p>
                    </div>
                    <span
                      dir="ltr"
                      className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0057FF] font-mono text-[11px] font-black shrink-0"
                    >
                      {item.oemDisplay}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* شبكة الحقول الأساسية */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        <div>
          <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
            اسم الصنف (عربي) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            disabled={isCatalogLocked}
            value={formData.nameAr}
            onChange={(e) => onChange({ nameAr: e.target.value })}
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[13px] font-bold text-slate-800 transition-colors disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
            الاسم التجاري (إنجليزي)
          </label>
          <input
            type="text"
            dir="ltr"
            disabled={isCatalogLocked}
            value={formData.nameEn}
            onChange={(e) => onChange({ nameEn: e.target.value })}
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[13px] font-bold text-slate-800 text-left transition-colors disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11.5px] font-extrabold text-[#0F172A]">
              الرقم المطبوع على الكرتون <span className="text-red-500">*</span>
            </label>
            <span dir="ltr" className="text-[10px] font-mono font-bold text-slate-400">
              Clean: {formData.cleanPartNumber || '—'}
            </span>
          </div>
          <input
            type="text"
            required
            dir="ltr"
            disabled={isCatalogLocked}
            value={formData.displayedPartNumber}
            onChange={(e) => handleOemChange(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[#0057FF] bg-white focus:ring-2 focus:ring-blue-500/20 outline-none text-[13px] font-black text-[#0057FF] text-left transition-all disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
            باركود التاجر الداخلي (Merchant SKU) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            dir="ltr"
            value={formData.merchantSku}
            onChange={(e) =>
              onChange({ merchantSku: e.target.value.toUpperCase() })
            }
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[13px] font-black text-slate-800 text-left transition-colors"
          />
        </div>

        <div className="relative">
          <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
            تصنيف القطعة <span className="text-red-500">*</span>
          </label>
          <select
            disabled={isCatalogLocked}
            value={formData.category}
            onChange={(e) => onChange({ category: e.target.value })}
            className="w-full h-11 appearance-none bg-white border border-slate-200 rounded-xl px-3.5 pl-9 text-[12.5px] font-extrabold text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
          >
            <option value="أنظمة الفرامل">أنظمة الفرامل</option>
            <option value="الفلاتر والزيوت">الفلاتر والزيوت</option>
            <option value="الكهرباء والإشعال">الكهرباء والإشعال</option>
            <option value="التعليق والمساعدات">التعليق والمساعدات</option>
            <option value="التبريد والمحرك">التبريد والمحرك</option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-9 pointer-events-none" />
        </div>

        <div className="relative">
          <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
            الشركة المصنعة للقطعة <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.manufacturerName}
            onChange={(e) => onChange({ manufacturerName: e.target.value })}
            className="w-full h-11 appearance-none bg-white border border-slate-200 rounded-xl px-3.5 pl-9 text-[12.5px] font-extrabold text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
          >
            <option value="Toyota Genuine">تويوتا وكالة (Toyota Genuine)</option>
            <option value="Denso">دينسو (Denso)</option>
            <option value="Bosch">بوش (Bosch)</option>
            <option value="NGK">إن جي كي (NGK)</option>
            <option value="KYB">كايابا (KYB)</option>
            <option value="Aisin">آيسين (Aisin)</option>
            <option value="CTR">سي تي آر الكورية (CTR)</option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-9 pointer-events-none" />
        </div>

        <div className="relative">
          <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
            الحالة الفيزيائية (Condition) <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.partCondition}
            onChange={(e) =>
              onChange({ partCondition: e.target.value as PartCondition })
            }
            className="w-full h-11 appearance-none bg-white border border-slate-200 rounded-xl px-3.5 pl-9 text-[12.5px] font-extrabold text-[#059669] outline-none focus:border-[#0057FF] cursor-pointer"
          >
            <option value="new">جديد (New)</option>
            <option value="used_salvage">مستعمل - تشليح (Used Salvage)</option>
            <option value="remanufactured">مجدد مصنعياً (Remanufactured)</option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-9 pointer-events-none" />
        </div>

        <div className="relative">
          <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
            درجة الجودة (Quality Grade) <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.qualityGrade}
            onChange={(e) =>
              onChange({ qualityGrade: e.target.value as QualityGrade })
            }
            className="w-full h-11 appearance-none bg-white border border-slate-200 rounded-xl px-3.5 pl-9 text-[12.5px] font-extrabold text-[#0057FF] outline-none focus:border-[#0057FF] cursor-pointer"
          >
            <option value="OES_Genuine">أصلي وكالة (OES Genuine)</option>
            <option value="OEM">أصلي مصنع مغذي (OEM)</option>
            <option value="Premium_Aftermarket">بديل تجاري ممتاز (Premium)</option>
            <option value="Standard_Aftermarket">بديل تجاري اقتصادي (Standard)</option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-9 pointer-events-none" />
        </div>

        <div className="relative">
          <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
            مدة الضمان للمشتري
          </label>
          <select
            value={formData.warrantyDays}
            onChange={(e) => onChange({ warrantyDays: Number(e.target.value) })}
            className="w-full h-11 appearance-none bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 pl-9 text-[12.5px] font-bold text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
          >
            <option value={0}>بدون ضمان (تشغيل فقط)</option>
            <option value={7}>ضمان 7 أيام</option>
            <option value={30}>ضمان شهر (30 يوم)</option>
            <option value={90}>ضمان 3 أشهر (90 يوم)</option>
            <option value={180}>ضمان 6 أشهر (180 يوم)</option>
            <option value={365}>ضمان سنة كاملة (365 يوم)</option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-9 pointer-events-none" />
        </div>

        <div className="relative">
          <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
            زمن تجهيز الطلب للشحن
          </label>
          <select
            value={formData.preparationTimeHours}
            onChange={(e) =>
              onChange({ preparationTimeHours: Number(e.target.value) })
            }
            className="w-full h-11 appearance-none bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 pl-9 text-[12.5px] font-bold text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
          >
            <option value={1}>تجهيز فوري (خلال ساعة)</option>
            <option value={3}>خلال 3 ساعات</option>
            <option value={24}>خلال 24 ساعة (طلبية فرع)</option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-9 pointer-events-none" />
        </div>
      </div>

      {/* الملاحظات الفنية والوصف */}
      <div className="mt-4">
        <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
          ملاحظات فنية ووصف القطعة
        </label>
        <textarea
          rows={3}
          value={formData.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="أضف تفاصيل إضافية مثل: طقم كامل (4 قطع)، يركب للوارد الخليجي والأمريكي..."
          className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[12px] font-bold text-slate-600 resize-none transition-colors"
        />
      </div>
    </div>
  );
};