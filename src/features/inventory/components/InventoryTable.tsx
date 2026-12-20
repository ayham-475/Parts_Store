'use client';

import React, { useState } from 'react';
import {useRouter} from 'next/navigation';
import {
  SquarePen,
  Flame,
  Hourglass,
  Printer,
  Lock,
  Disc,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import { StockStatus, UserRole } from '../types';
import type { EnrichedInventoryItem } from '../../../app/(seller)/inventory/page';
import {addProductService} from "../services/invontory.services"
interface InventoryTableProps {
  items: EnrichedInventoryItem[];
  totalCount: number;
  userRole: UserRole;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  onToggleVisibility?: (id: string) => void;
}
import { useDialog } from '../../../Hooks/UseContext/useDialog';
import { useToast } from '../../../Hooks/UseContext/useToast';
const STATUS_STYLES: Record<
  StockStatus,
  { badgeBg: string; badgeText: string; qtyBg: string }
> = {
  'متوفر (جيد)': { badgeBg: 'bg-[#D1FAE5]', badgeText: 'text-[#059669]', qtyBg: 'bg-[#10B981]' },
  'منخفض': { badgeBg: 'bg-[#FEF3C7]', badgeText: 'text-[#D97706]', qtyBg: 'bg-[#F59E0B]' },
  'نافد تماماً': { badgeBg: 'bg-[#FEE2E2]', badgeText: 'text-[#DC2626]', qtyBg: 'bg-[#EF4444]' },
};

const QUALITY_LABELS: Record<string, string> = {
  OES_Genuine: 'وكالة OES',
  OEM: 'أصلي OEM',
  Premium_Aftermarket: 'بديل ممتاز',
  Standard_Aftermarket: 'تجاري',
};

const CONDITION_LABELS: Record<string, string> = {
  used_salvage: 'تشليح',
  remanufactured: 'مجدد',
};

export const InventoryTable = ({
  items,
  totalCount,
  userRole,
  selectedIds: externalSelectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onToggleVisibility,
}: InventoryTableProps) => {
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>([]);
  const selectedIds = externalSelectedIds ?? internalSelectedIds;
  const isAllSelected = items.length > 0 && selectedIds.length === items.length;

  const handleToggleAll = () => {
    if (onToggleSelectAll) return onToggleSelectAll();
    setInternalSelectedIds(isAllSelected ? [] : items.map((i) => i.id));
  };

  const handleToggleRow = (id: string) => {
    if (onToggleSelect) return onToggleSelect(id);
    setInternalSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };
const router = useRouter();
  const dialog=useDialog();
  const toast=useToast();
 const handleDelete= async (item:EnrichedInventoryItem)=>{
const confirmed = await dialog.danger(
    `سيتم حذف (${item.name}) نهائياً من سجلات المخزون ولا يمكن التراجع عن هذه العملية.`,
    'حذف قطعة من المستودع',
    {
      badge: `SKU: ${item.sku}`,
      // يظهر مؤشر التحميل على زر الحذف أثناء الاتصال بالسيرفر
      onAsyncConfirm: async () => {
        await addProductService.deleteInventory(item.id);
      },  
    }
  );
  if(confirmed){
        toast.showHideToast('تم حذف الصنف بنجاح من المخزون.', 'success');
  }
 }
  return (
    <div className="space-y-3" dir="rtl">
      {/* ================================================================= */}
      {/* 1. عرض البطاقات للهواتف والتابلت (< 1024px)                       */}
      {/* ================================================================= */}
      <div
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        className="lg:hidden max-h-[68dvh] overflow-y-auto overscroll-contain scroll-smooth grid grid-cols-1 md:grid-cols-2 gap-3 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const style = STATUS_STYLES[item.status];
          const isSelected = selectedIds.includes(item.id);
          const isVisible = item.isActive ?? true;
          const profitMargin =
            item.unitPrice > 0
              ? Math.round(((item.unitPrice - item.costPrice) / item.unitPrice) * 100)
              : 0;

          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-3.5 shadow-2xs transition-all flex flex-col justify-between gap-3 ${
                !isVisible
                  ? 'bg-slate-50/90 border-slate-200 opacity-80'
                  : isSelected
                  ? 'bg-blue-50/30 border-[#0057FF]'
                  : 'bg-white border-slate-200/90'
              }`}
            >
              {/* رأس البطاقة: التحديد + الاسم + الدوران + الحالة */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleToggleRow(item.id)}
                    aria-label={`تحديد ${item.name}`}
                    className="w-4 h-4 mt-1 rounded border-slate-300 text-[#0057FF] shrink-0 cursor-pointer"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-[13.5px] font-black text-[#0F172A] truncate">
                        {item.name}
                      </h4>
                      {item.velocity === 'fast' && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-orange-50 text-orange-600 text-[10px] font-black border border-orange-200">
                          <Flame className="w-2.5 h-2.5 fill-orange-500" /> سريع
                        </span>
                      )}
                      {item.velocity === 'slow' && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-black border border-slate-200">
                          <Hourglass className="w-2.5 h-2.5" /> راكد
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-bold text-slate-400 mt-0.5 truncate" dir="ltr">
                      SKU: {item.sku} • OEM: {item.oemNumber}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black shrink-0 ${style.badgeBg} ${style.badgeText}`}
                >
                  {item.status}
                </span>
              </div>

              {/* الشارات التجارية: المصنّع + الدرجة + الحالة + الضمان */}
              <div className="flex flex-wrap items-center gap-1.5">
                {item.manufacturer && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10.5px] font-extrabold">
                    {item.manufacturer}
                  </span>
                )}
                {item.qualityGrade && (
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-[10.5px] font-extrabold">
                    {QUALITY_LABELS[item.qualityGrade] || item.qualityGrade}
                  </span>
                )}
                {item.partCondition && item.partCondition !== 'new' && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10.5px] font-extrabold">
                    {CONDITION_LABELS[item.partCondition]}
                  </span>
                )}
                {item.warrantyDays ? (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                    <ShieldCheck className="w-3 h-3" /> ضمان {item.warrantyDays} يوم
                  </span>
                ) : null}
              </div>

              {/* الموقع والكميات */}
              <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-xl p-2.5 border border-slate-100 text-xs">
                <div>
                  <span className="block text-[10px] font-bold text-slate-400">
                    المستودع والرف
                  </span>
                  <span className="font-extrabold text-slate-800 text-[11.5px]">
                    {item.warehouse} •{' '}
                    <strong dir="ltr" className="text-[#0057FF]">
                      {item.location}
                    </strong>
                  </span>
                </div>

                <div className="text-left">
                  <span className="block text-[10px] font-bold text-slate-400">
                    المتاح / المحجوز
                  </span>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-black text-white ${style.qtyBg}`}
                    >
                      {item.availableQty} متاح
                    </span>
                    {item.reservedQty > 0 && (
                      <span className="text-[10.5px] font-black text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                        {item.reservedQty} محجوز
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* الأسعار (أفراد + ورش + التكلفة السرية للمالك) */}
              <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block">
                    سعر البيع / الورش
                  </span>
                  <span className="font-black text-[#0F172A] text-[13px]">
                    {item.unitPrice.toLocaleString()} ر.ي
                  </span>
                  {item.b2bPrice && (
                    <span className="text-[10.5px] font-extrabold text-indigo-600 mr-1.5">
                      (ورش: {item.b2bPrice.toLocaleString()})
                    </span>
                  )}
                </div>

                {userRole === 'owner' && (
                  <div className="text-left bg-amber-50/70 px-2.5 py-1 rounded-lg border border-amber-100">
                    <span className="block text-[10px] font-bold text-slate-500">
                      التكلفة: {item.costPrice.toLocaleString()}
                    </span>
                    <span className="text-[10.5px] font-black text-emerald-600">
                      ربح +{profitMargin}%
                    </span>
                  </div>
                )}
              </div>

              {/* أزرار الإجراءات السريعة */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onToggleVisibility?.(item.id)}
                  className={`h-8 px-2.5 rounded-lg text-[11px] font-black flex items-center gap-1 border transition-colors cursor-pointer ${
                    isVisible
                      ? 'bg-emerald-50/70 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                >
                  {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{isVisible ? 'معروض بالمتجر' : 'مخفي'}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => alert(`طباعة ملصق باركود: ${item.sku} | ${item.location}`)}
                    aria-label="طباعة باركود"
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#0057FF] cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      userRole === 'owner'
                        ? alert(`تعديل بيانات وسعر الصنف: ${item.name}`)
                        : alert('صلاحية أمين المستودع تسمح بتعديل الرف فقط')
                    }
                    aria-label="تعديل الصنف"
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <SquarePen className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* 2. عرض الجدول الكامل للحاسوب (>= 1024px)                          */}
      {/* ================================================================= */}
      <div className="hidden lg:flex bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex-col">
        <div
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          className="overflow-x-auto overflow-y-auto max-h-[500px] overscroll-contain scroll-smooth [&::-webkit-scrollbar]:hidden"
        >
          <table className="w-full text-right border-collapse min-w-[1160px]">
            <thead className="bg-[#F8FAFC] sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleToggleAll}
                    aria-label="تحديد الكل"
                    className="w-4 h-4 rounded border-slate-300 text-[#0057FF] focus:ring-[#0057FF] cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600">
                  الصنف والترميز والجودة
                </th>
                <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                  المستودع والرف
                </th>
                <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                  الكمية (متاح / محجوز)
                </th>
                <th className="py-3.5 px-3 text-[12px] font-extrabold text-slate-600 text-center">
                  الحد الأدنى
                </th>
                {userRole === 'owner' && (
                  <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center bg-amber-50/40">
                    التكلفة والهامش (سري)
                  </th>
                )}
                <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                  سعر الأفراد / الورش
                </th>
                <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                  الحالة والظهور
                </th>
                <th className="py-3.5 px-5 text-[12px] font-extrabold text-slate-600 text-center">
                  إجراءات
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {items.map((item) => {
               const style = STATUS_STYLES[item.status];
                const isSelected = selectedIds.includes(item.id);
                const isVisible = item.isActive ?? true;
                const profitMargin =
                  item.unitPrice > 0
                    ? Math.round(((item.unitPrice - item.costPrice) / item.unitPrice) * 100)
                    : 0;

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      !isVisible
                        ? 'bg-slate-50/80 opacity-75'
                        : isSelected
                        ? 'bg-blue-50/40'
                        : 'hover:bg-slate-50/70 bg-white'
                    }`}
                  >
                    <td className="py-3.5 px-4 align-middle text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleRow(item.id)}
                        className="w-4 h-4 rounded border-slate-300 text-[#0057FF] focus:ring-[#0057FF] cursor-pointer"
                      />
                    </td>

                    {/* الصنف والترميز والمصنّع والجودة */}
                    <td className="py-3.5 px-4 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                          <Disc className="w-5 h-5 text-slate-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-[13.5px] font-black text-[#0F172A]">{item.name}</p>
                            {item.velocity === 'fast' && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-orange-50 text-orange-600 text-[10px] font-black border border-orange-200">
                                <Flame className="w-3 h-3 fill-orange-500" /> سريع
                              </span>
                            )}
                            {item.velocity === 'slow' && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-black border border-slate-200">
                                <Hourglass className="w-3 h-3" /> راكد
                              </span>
                            )}
                          </div>

                          <p className="text-[11px] font-bold text-slate-400 mt-0.5" dir="ltr">
                            SKU: {item.sku} <span className="mx-1">•</span> OEM: {item.oemNumber}
                          </p>

                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            {item.manufacturer && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-extrabold">
                                {item.manufacturer}
                              </span>
                            )}
                            {item.qualityGrade && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-extrabold">
                                {QUALITY_LABELS[item.qualityGrade] || item.qualityGrade}
                              </span>
                            )}
                            {item.partCondition && item.partCondition !== 'new' && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-extrabold">
                                {CONDITION_LABELS[item.partCondition]}
                              </span>
                            )}
                            {item.warrantyDays ? (
                              <span className="text-[10px] font-bold text-emerald-600">
                                • ضمان {item.warrantyDays} يوم
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* المستودع والرف */}
                    <td className="py-3.5 px-4 align-middle text-center">
                      <p className="text-[12px] font-bold text-slate-700">{item.warehouse}</p>
                      <span
                        className="inline-block mt-1 px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px] font-black text-[#0F172A]"
                        dir="ltr"
                      >
                        {item.location}
                      </span>
                    </td>

                    {/* الكمية المتاحة والمحجوزة */}
                    <td className="py-3.5 px-4 align-middle text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span
                          className={`inline-flex items-center justify-center min-w-[54px] py-0.5 px-3 rounded-lg text-[13px] font-black text-white ${style.qtyBg}`}
                        >
                          {item.availableQty} متاح
                        </span>
                        {item.reservedQty > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
                            <Lock className="w-2.5 h-2.5" /> {item.reservedQty} محجوز لطلب
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400">0 محجوز</span>
                        )}
                      </div>
                    </td>

                    {/* الحد الأدنى */}
                    <td className="py-3.5 px-3 align-middle text-center text-[13px] font-black text-slate-600">
                      {item.minQty}
                    </td>

                    {/* التكلفة والربح (للمالك فقط) */}
                    {userRole === 'owner' && (
                      <td className="py-3.5 px-4 align-middle text-center bg-amber-50/20">
                        <p className="text-[12.5px] font-black text-slate-600">
                          {item.costPrice.toLocaleString()} ريال
                        </p>
                        <span className="text-[10.5px] font-black text-emerald-600">
                          ربح +{profitMargin}%
                        </span>
                      </td>
                    )}

                    {/* سعر الأفراد وسعر الورش */}
                    <td className="py-3.5 px-4 align-middle text-center">
                      <span className="block text-[13.5px] font-black text-[#0F172A]">
                        {item.unitPrice.toLocaleString()} ريال
                      </span>
                      {item.b2bPrice && (
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10.5px] font-extrabold">
                          ورش: {item.b2bPrice.toLocaleString()} ريال
                        </span>
                      )}
                    </td>

                    {/* الحالة المنطقية + مفتاح الإظهار/الإخفاء */}
                    <td className="py-3.5 px-4 align-middle text-center">
                      <div className="flex flex-col items-center gap-1.5">
                        <span
                          className={`inline-flex items-center justify-center min-w-[84px] px-3 py-1 rounded-lg text-[11.5px] font-black ${style.badgeBg} ${style.badgeText}`}
                        >
                          {item.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleVisibility?.(item.id)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black cursor-pointer transition-colors ${
                            isVisible
                              ? 'text-emerald-700 hover:bg-emerald-50'
                              : 'text-slate-500 bg-slate-200/70'
                          }`}
                        >
                          {isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          <span>{isVisible ? 'ظاهر للعملاء' : 'مخفي'}</span>
                        </button>
                      </div>
                    </td>

                    {/* الإجراءات */}
                    <td className="py-3.5 px-5 align-middle text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={
                            (e)=>handleDelete(item)
                          }
                          title="طباعة ملصق الباركود والرف"
                          className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-[#0057FF] hover:border-blue-200 transition-colors cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>


{/* // داخل زر التعديل (SquarePen) في البطاقات والجدول: */}
                    <button
                      type="button"
                      onClick={() => router.push(`/inventory/${item.id}`)}
                      title={userRole === 'owner' ? 'تعديل الصنف والأسعار' : 'تعديل موقع الرف والكمية'}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-[#0057FF] hover:border-blue-200 transition-colors cursor-pointer"
                    >
                      <SquarePen className="w-4 h-4" />
                    </button>
               
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 3. شريط الترقيم السفلي المتجاوب                                   */}
      {/* ================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2.5 shadow-2xs">
        <p className="text-[11.5px] sm:text-[12px] font-bold text-slate-500">
          عرض <strong className="text-slate-800">{items.length}</strong> من أصل{' '}
          <strong className="text-slate-800">{totalCount.toLocaleString()}</strong> صنف مسجل
        </p>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((page) => (
            <button
              key={page}
              type="button"
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-[12px] font-black border transition-all cursor-pointer ${
                page === 1
                  ? 'bg-[#0057FF] text-white border-[#0057FF]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
