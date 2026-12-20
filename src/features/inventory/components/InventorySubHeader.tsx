'use client';

import React from 'react';
import Link from 'next/link';
import {
  Plus,
  FileSpreadsheet,
  Download,
  FileText,
  ShieldCheck,
  UserCheck,
  Warehouse,
} from 'lucide-react';
import { InventoryTabType, UserRole } from '../types';

interface InventorySubHeaderProps {
  activeTab: InventoryTabType;
  onTabChange: (tab: InventoryTabType) => void;
  alertsCount: number;
  userRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onExportPO?: () => void;
  onQuickAdjustment?: () => void;
  onOpenLocations?: () => void;
}

export const InventorySubHeader = ({
  activeTab,
  onTabChange,
  alertsCount,
  userRole,
  onRoleChange,
  onExportPO,
  onQuickAdjustment,
  onOpenLocations,
}: InventorySubHeaderProps) => {
  return (
    <div className="space-y-3" dir="rtl">
      {/* شريط محاكاة الصلاحيات (store_staff) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-900 text-white px-3.5 sm:px-4 py-2.5 rounded-xl text-[11px] sm:text-[11.5px]">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-bold text-slate-300 hidden md:inline">
            الصلاحيات (store_staff):
          </span>
          <span className="font-black text-amber-400 truncate">
            {userRole === 'owner'
              ? 'مالك المتجر (رؤية كاملة للتكاليف والأرباح)'
              : 'أمين المستودع (التكاليف والأرباح مخفية)'}
          </span>
        </div>

        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => onRoleChange('owner')}
            className={`px-2.5 sm:px-3 py-1 rounded-md font-black transition-all cursor-pointer ${
              userRole === 'owner' ? 'bg-[#0057FF] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            مالك المتجر
          </button>
          <button
            type="button"
            onClick={() => onRoleChange('staff')}
            className={`flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-md font-black transition-all cursor-pointer ${
              userRole === 'staff' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>أمين المستودع</span>
          </button>
        </div>
      </div>

      {/* التبويبات والأزرار السريعة */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* التبويبات الكبسولية (قابلة للتمرير الأفقي في الهواتف الصغيرة) */}
        <div className="bg-[#EAEFF5] p-1 rounded-xl flex items-center gap-1 border border-slate-200/60 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => onTabChange('all')}
            className={`px-3.5 sm:px-4 py-2 rounded-lg text-[12px] sm:text-[13px] font-black whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-white text-[#0057FF] shadow-2xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            جرد المخزون الكلي
          </button>

          <button
            type="button"
            onClick={() => onTabChange('movements')}
            className={`px-3.5 sm:px-4 py-2 rounded-lg text-[12px] sm:text-[13px] font-black whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'movements'
                ? 'bg-white text-[#0057FF] shadow-2xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            سجل حركات المخزون
          </button>

          <button
            type="button"
            onClick={() => onTabChange('alerts')}
            className={`px-3.5 sm:px-4 py-2 rounded-lg text-[12px] sm:text-[13px] font-black whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'alerts'
                ? 'bg-white text-red-600 shadow-2xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            <span>تنبيهات النواقص</span>
            <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10.5px] font-black flex items-center justify-center">
              {alertsCount}
            </span>
          </button>
        </div>

        {/* أزرار الإجراءات السريعة */}
        <div className="flex flex-wrap items-center gap-2">
          {activeTab === 'all' && (
            <>
              <button
                type="button"
                onClick={onOpenLocations}
                className="flex items-center gap-1.5 h-10 px-3 sm:px-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[12px] font-black transition-colors cursor-pointer"
              >
                <Warehouse className="w-4 h-4 text-amber-400" />
                <span>المستودعات والرفوف</span>
              </button>

              <button
                type="button"
                onClick={() => alert('فتح نافذة رفع ملف Excel/CSV لتحديث آلاف القطع دفعة واحدة')}
                className="flex items-center gap-1.5 h-10 px-3 sm:px-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-[12px] font-black text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span className="hidden sm:inline">استيراد Excel</span>
                <span className="sm:hidden">Excel</span>
              </button>

              <button
                type="button"
                onClick={() => alert('جاري تصدير بيانات الجرد الكلي إلى ملف CSV...')}
                className="flex items-center gap-1.5 h-10 px-3 sm:px-3.5 bg-white border border-slate-200 rounded-xl text-[12px] font-black text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>تصدير</span>
              </button>

              <button
                type="button"
                onClick={onQuickAdjustment}
                className="h-10 px-3 sm:px-3.5 bg-white border border-slate-200 rounded-xl text-[12px] font-black text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                سجل الحركات
              </button>

              <Link
                href="/inventory/add_products"
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 h-10 px-4 sm:px-5 bg-[#0057FF] hover:bg-blue-700 text-white rounded-xl text-[12.5px] font-black transition-colors shadow-xs shadow-blue-500/20"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>إضافة صنف</span>
              </Link>
            </>
          )}

          {activeTab === 'movements' && (
            <>
              <button
                type="button"
                onClick={() => alert('فتح نموذج تسجيل حركة صرف مخزني (مع توثيق اسم الموظف المنفذ)')}
                className="h-10 px-4 bg-white border border-slate-200 rounded-xl text-[12.5px] font-black text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                - تسجيل حركة صرف / إتلاف
              </button>
              <button
                type="button"
                onClick={() => alert('فتح نموذج تسجيل توريد بضاعة جديدة للمستودع')}
                className="h-10 px-4 bg-[#0057FF] hover:bg-blue-700 text-white rounded-xl text-[12.5px] font-black transition-colors shadow-xs cursor-pointer"
              >
                + تسجيل حركة توريد
              </button>
            </>
          )}

          {activeTab === 'alerts' && (
            <>
              <button
                type="button"
                onClick={onExportPO}
                className="flex items-center gap-1.5 h-10 px-3.5 bg-white border-2 border-[#0F172A] text-[#0F172A] hover:bg-slate-50 rounded-xl text-[12px] sm:text-[12.5px] font-black transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#0057FF]" />
                <span>تصدير أمر شراء (PO PDF)</span>
              </button>
              <button
                type="button"
                onClick={() => alert('تم فتح معالج التغذية السريعة لجميع الأصناف الناقصة')}
                className="h-10 px-4 bg-[#0057FF] hover:bg-blue-700 text-white rounded-xl text-[12px] sm:text-[12.5px] font-black transition-colors shadow-xs cursor-pointer"
              >
                تغذية جميع النواقص
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};