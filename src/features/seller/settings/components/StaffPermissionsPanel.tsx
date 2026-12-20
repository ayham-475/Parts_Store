'use client';

import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Shield,
  Check,
  X,
  Loader2,
  Power,
} from 'lucide-react';
import { StaffRoleType, StoreStaffMember } from '../types';

interface Props {
  staff: StoreStaffMember[];
  isOwner: boolean;
  onInvite: (payload: {
    full_name: string;
    phone: string;
    role: StaffRoleType;
  }) => Promise<void>;
  onUpdateMember: (
    memberId: string | number,
    patch: Partial<Pick<StoreStaffMember, 'role' | 'is_active'>>
  ) => Promise<void>;
}

const ROLE_META: Record<
  StaffRoleType,
  { label: string; description: string; badgeClass: string }
> = {
  owner: {
    label: 'مالك المتجر',
    description: 'تحكم كامل بالمتجر، المالية، الموظفين، والأمان.',
    badgeClass: 'bg-slate-900 text-white border-slate-900',
  },
  accountant: {
    label: 'محاسب مالي',
    description: 'الاطلاع على أسعار التكلفة، الأرباح، الفواتير، وطلبات السحب.',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  warehouse_manager: {
    label: 'أمين مستودع',
    description: 'إدارة المخزون، الرفوف، الجرد، والمناقلات بدون أرقام الأرباح.',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  picker: {
    label: 'مُجهّز طلبات',
    description: 'تجهيز الطلبات والتغليف فقط (سعر التكلفة والمالية مخفيان).',
    badgeClass: 'bg-slate-50 text-slate-600 border-slate-200',
  },
};

const PERMISSION_MATRIX = [
  {
    capability: 'تجهيز الطلبات وطباعة البوليصة',
    owner: true,
    accountant: false,
    warehouse_manager: true,
    picker: true,
  },
  {
    capability: 'تعديل الكميات والرفوف في المخزون',
    owner: true,
    accountant: false,
    warehouse_manager: true,
    picker: false,
  },
  {
    capability: 'رؤية سعر التكلفة (cost_price_yer)',
    owner: true,
    accountant: true,
    warehouse_manager: false,
    picker: false,
  },
  {
    capability: 'المحفظة المالية وطلبات السحب البنكي',
    owner: true,
    accountant: true,
    warehouse_manager: false,
    picker: false,
  },
  {
    capability: 'إضافة وتجميد الموظفين وإعدادات الأمان',
    owner: true,
    accountant: false,
    warehouse_manager: false,
    picker: false,
  },
];

export const StaffPermissionsPanel = ({
  staff,
  isOwner,
  onInvite,
  onUpdateMember,
}: Props) => {
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<StaffRoleType>('warehouse_manager');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setIsSubmitting(true);
    try {
      await onInvite({ full_name: fullName, phone, role });
      setFullName('');
      setPhone('');
      setRole('warehouse_manager');
      setShowInviteForm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. قائمة أعضاء الفريق */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-[#2563EB]" />
            <div>
              <h2 className="text-[15px] font-black text-[#0F172A]">
                فريق عمل المتجر ({staff.length})
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                وزّع المهام بأمان واحمِ أسعار التكلفة وحساباتك البنكية عبر
                صلاحيات دقيقة لكل موظف.
              </p>
            </div>
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={() => setShowInviteForm((prev) => !prev)}
              className="h-9 px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{showInviteForm ? 'إغلاق النموذج' : 'إضافة موظف جديد'}</span>
            </button>
          )}
        </div>

        {/* نموذج إضافة موظف سريع */}
        {showInviteForm && isOwner && (
          <form
            onSubmit={handleInviteSubmit}
            className="p-5 bg-slate-50/80 border-b border-slate-200/80 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end"
          >
            <div className="md:col-span-4">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                اسم الموظف الكامل
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثال: خالد أحمد اليافعي"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                رقم الجوال (للدخول)
              </label>
              <input
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="77xxxxxxx"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#0F172A] text-right outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                الدور الوظيفي
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRoleType)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
              >
                <option value="accountant">محاسب مالي</option>
                <option value="warehouse_manager">أمين مستودع</option>
                <option value="picker">مُجهّز طلبات</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>حفظ وإضافة</span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* جدول الموظفين */}
        <div className="divide-y divide-slate-100">
          {staff.map((member) => {
            const meta = ROLE_META[member.role] || ROLE_META.picker;
            const isMemberOwner = member.role === 'owner';

            return (
              <div
                key={member.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#0F172A] font-black text-sm flex items-center justify-center shrink-0 border border-slate-200/80">
                    {member.full_name.trim().charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[#0F172A] truncate">
                        {member.full_name}
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      {!member.is_active && (
                        <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          موقوف مؤقتاً
                        </span>
                      )}
                    </div>
                    <p
                      dir="ltr"
                      className="text-xs font-medium text-slate-500 text-right mt-0.5"
                    >
                      {member.phone}
                    </p>
                  </div>
                </div>

                {isOwner && !isMemberOwner && (
                  <div className="flex items-center gap-2.5 shrink-0">
                    <select
                      aria-label="تعديل الدور الوظيفي"
                      value={member.role}
                      onChange={(e) =>
                        onUpdateMember(member.id, {
                          role: e.target.value as StaffRoleType,
                        })
                      }
                      className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-[#2563EB]"
                    >
                      <option value="accountant">محاسب مالي</option>
                      <option value="warehouse_manager">أمين مستودع</option>
                      <option value="picker">مُجهّز طلبات</option>
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateMember(member.id, {
                          is_active: !member.is_active,
                        })
                      }
                      className={`h-9 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        member.is_active
                          ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                          : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{member.is_active ? 'إيقاف' : 'تفعيل'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. مصفوفة الصلاحيات الشفافة */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#2563EB]" />
          <h3 className="text-sm font-black text-[#0F172A]">
            مصفوفة الصلاحيات حسب الدور الوظيفي
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-3 px-6 font-bold">الصلاحية التشغيلية</th>
                <th className="py-3 px-3 text-center font-bold">المالك</th>
                <th className="py-3 px-3 text-center font-bold">المحاسب</th>
                <th className="py-3 px-3 text-center font-bold">أمين المستودع</th>
                <th className="py-3 px-3 text-center font-bold">المُجهّز</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PERMISSION_MATRIX.map((row) => (
                <tr key={row.capability}>
                  <td className="py-3 px-6 font-bold text-slate-700">
                    {row.capability}
                  </td>
                  {(
                    ['owner', 'accountant', 'warehouse_manager', 'picker'] as const
                  ).map((col) => (
                    <td key={col} className="py-3 px-3 text-center">
                      {row[col] ? (
                        <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-slate-300 mx-auto" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};