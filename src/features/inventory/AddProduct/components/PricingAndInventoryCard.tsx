'use client';

import React, { useMemo } from 'react';
import { Tag, AlertTriangle } from 'lucide-react';
import type {
  AddProductFormState,
  FormValidationErrors,
  InitialMovementType,
} from '../types';

interface PricingAndInventoryCardProps {
  form: AddProductFormState;
  errors: FormValidationErrors;
  onChange: <K extends keyof AddProductFormState>(
    field: K,
    value: AddProductFormState[K]
  ) => void;
}

export const PricingAndInventoryCard = ({
  form,
  errors,
  onChange,
}: PricingAndInventoryCardProps) => {
  const priceNum = Number(form.price_yer) || 0;
  const compareNum = Number(form.compare_at_price_yer) || 0;
  const qtyNum = Number(form.quantity_on_hand) || 0;
  const thresholdNum = Number(form.low_stock_threshold) || 0;

  const discountPercent = useMemo(() => {
    if (priceNum > 0 && compareNum > priceNum) {
      return Math.round(((compareNum - priceNum) / compareNum) * 100);
    }
    return 0;
  }, [priceNum, compareNum]);

  const isLowOnStart = qtyNum > 0 && thresholdNum > 0 && qtyNum <= thresholdNum;

  return (
    <section
      id="section-pricing-inventory"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h2 className="text-[15.5px] font-black text-[#0F172A]">
          3. التسعير والمخزون الافتتاحي
        </h2>

        {discountPercent > 0 && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF7F2] border border-[#C7E4D8] text-[#0D6B54] text-[11px] font-black">
            <Tag className="w-3 h-3" />
            <span>وفر {discountPercent}%</span>
          </span>
        )}
      </div>

      {/* الصف 1: سعر البيع + السعر قبل الخصم */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div className="space-y-1">
          <div
            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border transition-all ${
              errors.price_yer
                ? 'border-rose-300 bg-rose-50/30'
                : 'border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12'
            }`}
          >
            <label
              htmlFor="price_yer"
              className="text-[12px] font-bold text-slate-500 shrink-0"
            >
              سعر البيع (ر.ي) <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2 flex-1 justify-end">
              <input
                id="price_yer"
                type="number"
                min={0}
                step="any"
                value={form.price_yer}
                onChange={(e) => onChange('price_yer', e.target.value)}
                placeholder="48000"
                className="w-full max-w-[140px] bg-transparent text-[14px] font-black text-[#0F172A] text-left focus:outline-none"
              />
              <span className="text-[12px] font-bold text-slate-500">ر.ي</span>
            </div>
          </div>
          {errors.price_yer && (
            <p className="text-[11.5px] font-bold text-rose-600 pr-1">
              {errors.price_yer}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <div
            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border transition-all ${
              errors.compare_at_price_yer
                ? 'border-rose-300 bg-rose-50/30'
                : 'border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12'
            }`}
          >
            <label
              htmlFor="compare_at_price_yer"
              className="text-[12px] font-bold text-slate-500 shrink-0"
            >
              السعر قبل الخصم (ر.ي)
            </label>
            <div className="flex items-center gap-2 flex-1 justify-end">
              <input
                id="compare_at_price_yer"
                type="number"
                min={0}
                step="any"
                value={form.compare_at_price_yer}
                onChange={(e) => onChange('compare_at_price_yer', e.target.value)}
                placeholder="54000"
                className="w-full max-w-[140px] bg-transparent text-[14px] font-bold text-slate-600 text-left focus:outline-none"
              />
              <span className="text-[12px] font-bold text-slate-400">ر.ي</span>
            </div>
          </div>
          {errors.compare_at_price_yer && (
            <p className="text-[11.5px] font-bold text-rose-600 pr-1">
              {errors.compare_at_price_yer}
            </p>
          )}
        </div>
      </div>

      {/* الصف 2: الكمية الافتتاحية + حد التنبيه المنخفض */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div className="space-y-1">
          <div
            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border transition-all ${
              errors.quantity_on_hand
                ? 'border-rose-300 bg-rose-50/30'
                : 'border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12'
            }`}
          >
            <label
              htmlFor="quantity_on_hand"
              className="text-[12px] font-bold text-slate-500 shrink-0"
            >
              الكمية الافتتاحية بالمخزون
            </label>
            <div className="flex items-center gap-2 flex-1 justify-end">
              <input
                id="quantity_on_hand"
                type="number"
                min={0}
                value={form.quantity_on_hand}
                onChange={(e) => onChange('quantity_on_hand', e.target.value)}
                placeholder="45"
                className="w-24 bg-transparent text-[14px] font-black text-[#0F172A] text-left focus:outline-none"
              />
              <span className="text-[12px] font-bold text-slate-500">قطعة</span>
            </div>
          </div>
          {errors.quantity_on_hand && (
            <p className="text-[11.5px] font-bold text-rose-600 pr-1">
              {errors.quantity_on_hand}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12 transition-all">
            <label
              htmlFor="low_stock_threshold"
              className="text-[12px] font-bold text-slate-500 shrink-0"
            >
              حد التنبيه المنخفض
            </label>
            <div className="flex items-center gap-2 flex-1 justify-end">
              <input
                id="low_stock_threshold"
                type="number"
                min={0}
                value={form.low_stock_threshold}
                onChange={(e) => onChange('low_stock_threshold', e.target.value)}
                placeholder="5"
                className="w-24 bg-transparent text-[14px] font-black text-[#0F172A] text-left focus:outline-none"
              />
              <span className="text-[12px] font-bold text-slate-500">قطع</span>
            </div>
          </div>
        </div>
      </div>

      {isLowOnStart && (
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 text-[11.5px] font-bold">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            ملاحظة: الكمية الافتتاحية أقل من أو تساوي حد التنبيه، وسيظهر المنتج
            فوراً في قائمة تنبيهات النواقص.
          </span>
        </div>
      )}

      {/* الصف 3: موقع الرف في المستودع */}
      <div
        id="section-shelf-receipt"
        className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12 transition-all"
      >
        <label
          htmlFor="shelf_location"
          className="text-[12px] font-bold text-slate-500 sm:min-w-[165px] shrink-0"
        >
          موقع الرف في المستودع
        </label>
        <input
          id="shelf_location"
          type="text"
          value={form.shelf_location}
          onChange={(e) => onChange('shelf_location', e.target.value)}
          placeholder="مثال: رف A-12 / رف علوي"
          className="flex-1 bg-transparent text-[13px] font-bold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      {/* الصف 4: مستند التوريد وملاحظة الحركة الأولى (تُنشأ في inventory_movements عند qty > 0) */}
      {qtyNum > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-0.5">
          <div className="lg:col-span-4 flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-[#FAFCFB] focus-within:border-[#0F6D56]">
            <label
              htmlFor="initial_movement_type"
              className="text-[11.5px] font-bold text-slate-500 shrink-0"
            >
              نوع الحركة
            </label>
            <select
              id="initial_movement_type"
              value={form.initial_movement_type}
              onChange={(e) =>
                onChange(
                  'initial_movement_type',
                  e.target.value as InitialMovementType
                )
              }
              className="flex-1 bg-transparent text-[12px] font-bold text-[#0F6D56] focus:outline-none cursor-pointer"
            >
              <option value="purchase_receipt">توريد مشتريات</option>
              <option value="stock_adjustment">رصيد جرد افتتاحي</option>
            </select>
          </div>

          <div className="lg:col-span-8 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12 transition-all">
            <label
              htmlFor="initial_movement_note"
              className="text-[12px] font-bold text-slate-500 shrink-0"
            >
              رقم مستند التوريد / ملاحظة الحركة الأولى
            </label>
            <input
              id="initial_movement_note"
              type="text"
              value={form.initial_movement_note}
              onChange={(e) => onChange('initial_movement_note', e.target.value)}
              placeholder="توريد افتتاحية - شحنة ديسمبر / فاتورة #PUR-9042"
              className="flex-1 bg-transparent text-[12.5px] font-semibold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>
      )}
    </section>
  );
};