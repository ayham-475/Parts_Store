'use client';

import React from 'react';
import { ChevronDown, AlertCircle, Lock, TrendingUp, AlertTriangle } from 'lucide-react';
import { AddProductFormData } from '../types';

interface InventoryPricingSectionProps {
  formData: AddProductFormData;
  onChange: (patch: Partial<AddProductFormData>) => void;
  userRole: 'owner' | 'staff';
}

export const InventoryPricingSection = ({
  formData,
  onChange,
  userRole,
}: InventoryPricingSectionProps) => {
  const netProfit = formData.sellingPriceYer - formData.costPriceYer;
  const profitMargin =
    formData.sellingPriceYer > 0
      ? Math.round((netProfit / formData.sellingPriceYer) * 100)
      : 0;
  const isLoss = formData.sellingPriceYer > 0 && netProfit < 0;

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 w-full lg:w-[400px] shrink-0 shadow-2xs flex flex-col justify-between"
      dir="rtl"
    >
      <div>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-1.5 h-6 bg-[#10B981] rounded-full" />
          <h2 className="text-[15px] sm:text-[16px] font-black text-[#0F172A]">
            موقع التخزين والكميات والتسعير
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-3.5 mb-5">
          {/* المستودع */}
          <div className="relative">
            <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
              المستودع <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.warehouseName}
              onChange={(e) => onChange({ warehouseName: e.target.value })}
              className="w-full h-11 appearance-none bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 pl-8 text-[12px] font-extrabold text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
            >
              <option value="المستودع الرئيسي">المستودع الرئيسي</option>
              <option value="مستودع الفرع">مستودع الفرع</option>
              <option value="مستودع السائلة">مستودع السائلة</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute left-2.5 top-9 pointer-events-none" />
          </div>

          {/* رمز الرف */}
          <div>
            <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
              رمز الرف (Shelf) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              dir="ltr"
              value={formData.shelfCode}
              onChange={(e) =>
                onChange({ shelfCode: e.target.value.toUpperCase() })
              }
              placeholder="B-ING-70"
              className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[13px] font-black text-[#0057FF] text-center uppercase"
            />
          </div>

          {/* الكمية المتوفرة */}
          <div className="col-span-2">
            <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
              الكمية المتاحة للبيع (Available Qty) <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="number"
                min={0}
                required
                dir="ltr"
                value={formData.availableQty}
                onChange={(e) =>
                  onChange({ availableQty: Math.max(0, Number(e.target.value)) })
                }
                className="w-full h-11 pl-4 pr-14 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-[14px] font-black text-[#0F172A] text-left"
              />
              <span className="absolute right-3.5 text-[11px] font-bold text-slate-400">
                قطعة
              </span>
            </div>
            <p className="flex items-center gap-1 text-[10px] font-bold text-slate-400 mt-1">
              <AlertCircle className="w-3 h-3 text-amber-500 shrink-0" />
              <span>تُفصل تلقائياً عن الكميات المحجوزة للطلبات قيد التجهيز.</span>
            </p>
          </div>

          {/* الحد الأدنى وكمية إعادة الطلب */}
          <div>
            <label className="block text-[11px] font-extrabold text-[#0F172A] mb-1.5">
              حد تنبيه النواقص
            </label>
            <input
              type="number"
              min={0}
              dir="ltr"
              value={formData.lowStockAlert}
              onChange={(e) =>
                onChange({ lowStockAlert: Math.max(0, Number(e.target.value)) })
              }
              className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[13.5px] font-black text-[#D97706] text-center"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-[#0F172A] mb-1.5">
              كمية إعادة الطلب (PO)
            </label>
            <input
              type="number"
              min={1}
              dir="ltr"
              value={formData.reorderQty}
              onChange={(e) =>
                onChange({ reorderQty: Math.max(1, Number(e.target.value)) })
              }
              className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[13.5px] font-black text-slate-700 text-center"
            />
          </div>

          {/* قسم الأسعار: يظهر للمالك، ويُقفل عن أمين المستودع */}
          {userRole === 'owner' ? (
            <>
              <div className="col-span-2 pt-2 border-t border-slate-100">
                <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
                  سعر الشراء / التكلفة (سري للمالك) <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min={0}
                    required
                    dir="ltr"
                    value={formData.costPriceYer}
                    onChange={(e) =>
                      onChange({ costPriceYer: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full h-11 pl-4 pr-16 rounded-xl border border-amber-200 bg-amber-50/40 focus:bg-white focus:border-amber-500 outline-none text-[14px] font-black text-slate-700 text-left"
                  />
                  <span className="absolute right-3.5 text-[11px] font-bold text-amber-700">
                    ريال (YER)
                  </span>
                </div>
              </div>

              <div className="col-span-2">
                <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
                  سعر البيع للأفراد (B2C) <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min={0}
                    required
                    dir="ltr"
                    value={formData.sellingPriceYer}
                    onChange={(e) =>
                      onChange({ sellingPriceYer: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full h-11 pl-4 pr-16 rounded-xl border-2 border-[#0057FF] bg-white focus:ring-2 focus:ring-blue-500/20 outline-none text-[15px] font-black text-[#0F172A] text-left"
                  />
                  <span className="absolute right-3.5 text-[11px] font-extrabold text-[#0057FF]">
                    ريال (YER)
                  </span>
                </div>
              </div>

              <div className="col-span-2">
                <label className="block text-[11.5px] font-extrabold text-indigo-900 mb-1.5">
                  سعر الورش المعتمدة (B2B - اختياري)
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    value={formData.b2bPriceYer || ''}
                    placeholder="اتركه فارغاً لاستخدام السعر الأساسي"
                    onChange={(e) =>
                      onChange({ b2bPriceYer: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full h-11 pl-4 pr-16 rounded-xl border border-indigo-200 bg-indigo-50/30 focus:bg-white focus:border-indigo-500 outline-none text-[13.5px] font-black text-indigo-900 text-left placeholder:text-right placeholder:font-bold placeholder:text-[11px] placeholder:text-slate-400"
                  />
                  <span className="absolute right-3.5 text-[11px] font-bold text-indigo-600">
                    سعر ورش
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center mt-1">
              <div className="w-10 h-10 rounded-xl bg-slate-200/70 text-slate-600 flex items-center justify-center mx-auto mb-2">
                <Lock className="w-5 h-5" />
              </div>
              <p className="text-[12.5px] font-black text-[#0F172A]">
                البيانات المالية محمية (صلاحية أمين مستودع)
              </p>
              <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                يمكنك إدخال موقع الرف والكميات فقط؛ سيقوم مالك المتجر باعتماد التكلفة والأسعار.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ملخص الربحية الحية لمالك المتجر */}
      {userRole === 'owner' && (
        <div
          className={`rounded-2xl p-4 border ${
            isLoss
              ? 'bg-red-50 border-red-200'
              : 'bg-gradient-to-l from-slate-900 to-[#0A1128] text-white border-slate-800'
          }`}
        >
          {isLoss ? (
            <div className="flex items-center gap-2 text-red-700 text-xs font-black">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>تنبيه: سعر البيع أقل من سعر التكلفة!</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-[11.5px] mb-2 pb-2 border-b border-white/10">
                <span className="text-slate-300 font-bold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  صافي ربح القطعة الواحدة:
                </span>
                <span className="font-black text-emerald-400" dir="ltr">
                  +{netProfit.toLocaleString()} ر.ي ({profitMargin}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] font-bold text-slate-300">
                  السعر النهائي للعميل:
                </span>
                <span className="text-[16px] font-black text-[#FDE047]" dir="ltr">
                  {formData.sellingPriceYer.toLocaleString()} ريال
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};