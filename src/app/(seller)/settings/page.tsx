'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  SlidersHorizontal,
  Landmark,
  Users,
  Bell,
  ShieldCheck,
  ExternalLink,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';
import { useToast } from '../../../Hooks/UseContext/useToast';
import { useDialog } from '../../../Hooks/UseContext/useDialog';
import { SellerSettingsService } from '../../../features/seller/settings/services/sellerSettings.service';
import {
  LegalFinanceSettingsPayload,
  NotificationPreferences,
  OperationsSettingsPayload,
  SellerAccountEntity,
  SettingsTabId,
  StaffRoleType,
  StoreSettingsEntity,
  StoreStaffMember,
} from '../../../features/seller/settings/types';
import { OperationsSettingsPanel } from '../../../features/seller/settings/components/OperationsSettingsPanel';
import { LegalFinanceSettingsPanel } from '../../../features/seller/settings/components/LegalFinanceSettingsPanel';
import { StaffPermissionsPanel } from '../../../features/seller/settings/components/StaffPermissionsPanel';
import { NotificationsSettingsPanel } from '../../../features/seller/settings/components/NotificationsSettingsPanel';
import { AccountSecurityPanel } from '../../../features/seller/settings/components/AccountSecurityPanel';

const SETTINGS_NAV: Array<{
  id: SettingsTabId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'operations',
    label: 'التشغيل وساعات العمل',
    subtitle: 'وضع الإجازة، الدوام، التوصيل والاسترجاع',
    icon: SlidersHorizontal,
  },
  {
    id: 'legal_finance',
    label: 'التوثيق والمالية والضرائب',
    subtitle: 'السجل التجاري، الضريبة، والآيبان',
    icon: Landmark,
  },
  {
    id: 'team',
    label: 'فريق العمل والصلاحيات',
    subtitle: 'الموظفون وأدوار RBAC للمتجر',
    icon: Users,
  },
  {
    id: 'notifications',
    label: 'الإشعارات والتنبيهات',
    subtitle: 'قنوات التنبيه وساعات الهدوء',
    icon: Bell,
  },
  {
    id: 'security',
    label: 'الحساب الشخصي والأمان',
    subtitle: 'كلمة المرور، 2FA، والجلسات النشطة',
    icon: ShieldCheck,
  },
];

export default function SellerSettingsPage() {
  const { user, store: sessionStore, staffRole, updateSessionStore } =
    useAuthSession();
  const { toast } = useToast();
  const dialog = useDialog();

  const [activeTab, setActiveTab] = useState<SettingsTabId>('operations');
  const [isLoading, setIsLoading] = useState(true);
  const [storeData, setStoreData] = useState<StoreSettingsEntity | null>(null);
  const [accountData, setAccountData] = useState<SellerAccountEntity | null>(
    null
  );
  const [staffList, setStaffList] = useState<StoreStaffMember[]>([]);

  const isOwner = !staffRole || staffRole === 'owner';
  const canEditFinance = isOwner || staffRole === 'accountant';

  useEffect(() => {
    if (!user?.id) return;
    let isMounted = true;

    async function loadData() {
      try {
        setIsLoading(true);
        const result = await SellerSettingsService.loadWorkspaceSettings(
          user!.id,
          sessionStore?.id
        );
        if (!isMounted) return;
        if (result) {
          setStoreData(result.store);
          setAccountData(result.account);
          setStaffList(result.staff);
        }
      } catch {
        if (isMounted) {
          toast.error('تعذر تحميل إعدادات المتجر، يرجى المحاولة مجدداً.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, [user?.id, sessionStore?.id]);

  const handleSaveOperations = async (payload: OperationsSettingsPayload) => {
    if (!storeData) return;
    const updated = await SellerSettingsService.updateOperations(
      storeData.id,
      payload
    );
    setStoreData((prev) => (prev ? { ...prev, ...updated } : updated));
    updateSessionStore(updated as never);
    toast.success('تم حفظ إعدادات التشغيل وساعات العمل بنجاح.');
  };

  const handleSaveLegalFinance = async (
    payload: LegalFinanceSettingsPayload
  ) => {
    if (!storeData) return;
    const updated = await SellerSettingsService.updateLegalAndFinance(
      storeData.id,
      payload
    );
    setStoreData((prev) => (prev ? { ...prev, ...updated } : updated));
    updateSessionStore(updated as never);
    toast.success('تم تحديث البيانات القانونية والمالية بنجاح.');
  };

  const handleSaveNotifications = async (prefs: NotificationPreferences) => {
    if (!storeData) return;
    const updated = await SellerSettingsService.updateNotifications(
      storeData.id,
      prefs
    );
    setStoreData((prev) => (prev ? { ...prev, ...updated } : updated));
    toast.success('تم حفظ تفضيلات الإشعارات بنجاح.');
  };

  const handleInviteStaff = async (payload: {
    full_name: string;
    phone: string;
    role: StaffRoleType;
  }) => {
    if (!storeData) return;
    const created = await SellerSettingsService.inviteStaffMember(
      storeData.id,
      payload
    );
    setStaffList((prev) => [...prev, created]);
    toast.success(`تمت إضافة ${created.full_name} إلى فريق المتجر.`);
  };

  const handleUpdateStaff = async (
    memberId: string | number,
    patch: Partial<Pick<StoreStaffMember, 'role' | 'is_active'>>
  ) => {
    if (!storeData) return;
    await SellerSettingsService.updateStaffMember(storeData.id, memberId, patch);
    setStaffList((prev) =>
      prev.map((m) =>
        String(m.id) === String(memberId) ? { ...m, ...patch } : m
      )
    );
    toast.info('تم تحديث صلاحيات عضو الفريق.');
  };

  const handleUpdateAccount = async (
    payload: Partial<
      Pick<
        SellerAccountEntity,
        'full_name' | 'email' | 'two_factor_enabled' | 'login_alerts_enabled'
      >
    >
  ) => {
    if (!accountData) return;
    const updated = await SellerSettingsService.updateAccountProfile(
      accountData.id,
      payload
    );
    setAccountData((prev) => (prev ? { ...prev, ...updated } : updated));
    toast.success('تم حفظ إعدادات الحساب والأمان بنجاح.');
  };

  const handleChangePassword = async (
    currentPassword: string,
    newPassword: string
  ) => {
    if (!accountData) return;
    await SellerSettingsService.changePassword(
      accountData.id,
      currentPassword,
      newPassword
    );
    toast.success('تم تحديث كلمة المرور بنجاح.');
  };

  const handleExportStoreData = () => {
    if (!storeData || !accountData) return;
    const backup = {
      exported_at: new Date().toISOString(),
      store_settings: storeData,
      staff_count: staffList.length,
      staff: staffList,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ghyar-store-settings-${storeData.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.info('تم تنزيل نسخة احتياطية من إعدادات متجرك.');
  };

  const handleRevokeOtherSessions = async () => {
    const confirmed = await dialog.confirm({
      title: 'إنهاء جميع الجلسات الأخرى',
      message:
        'سيتم تسجيل الخروج من جميع الهواتف والمتصفحات الأخرى المرتبطة بحسابك مع الإبقاء على هذا الجهاز متصلاً.',
      variant: 'danger',
      confirmText: 'نعم، إنهاء الجلسات',
      cancelText: 'إلغاء',
    });
    if (!confirmed) return;
    toast.success('تم إنهاء جميع الجلسات الأخرى بنجاح.');
  };

  if (isLoading) {
    return (
      <div
        dir="rtl"
        className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500"
      >
        <Loader2 className="w-7 h-7 animate-spin text-[#2563EB]" />
        <p className="text-xs font-bold">جاري تحميل مركز إعدادات المتجر...</p>
      </div>
    );
  }

  if (!storeData || !accountData) {
    return (
      <div
        dir="rtl"
        className="max-w-xl mx-auto mt-16 p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-3"
      >
        <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
        <h2 className="text-base font-black text-[#0F172A]">
          تعذر العثور على بيانات المتجر
        </h2>
        <p className="text-xs text-slate-500">
          تأكد من تسجيل الدخول بحساب تاجر نشط ومن تشغيل خادم البيانات.
        </p>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12"
    >
      {/* ترويسة الصفحة المؤسسية الهادئة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">
            الإعدادات والحساب والأمان
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
            تحكّم في قواعد تشغيل متجر «{storeData.store_name}»، والامتثال
            المالي، وصلاحيات الفريق، وأمان الحساب.
          </p>
        </div>

        <Link
          href="/profile"
          className="self-start sm:self-auto h-10 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-2 transition-colors shadow-2xs"
        >
          <span>الانتقال إلى بروفايل المتجر العام</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
        </Link>
      </div>

      {/* الهيكل الرئيسي: قائمة جانبية ثابتة (3 أعمدة) + لوحة المحتوى (9 أعمدة) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* القائمة الجانبية */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <nav
            aria-label="أقسام الإعدادات"
            className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 no-scrollbar"
          >
            {SETTINGS_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-start gap-3 px-3.5 py-3 rounded-xl text-right transition-all shrink-0 lg:shrink cursor-pointer border ${
                    isActive
                      ? 'bg-white border-slate-200/90 shadow-2xs text-[#0F172A]'
                      : 'bg-transparent border-transparent text-slate-600 hover:bg-white/70 hover:text-[#0F172A]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      isActive
                        ? 'bg-[#2563EB]/10 text-[#2563EB]'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`block text-xs sm:text-[13px] leading-snug ${
                        isActive ? 'font-black' : 'font-bold'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="hidden lg:block text-[11px] font-medium text-slate-400 mt-0.5 truncate">
                      {item.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* لوحة الإعدادات النشطة */}
        <main className="lg:col-span-9 min-w-0">
          {activeTab === 'operations' && (
            <OperationsSettingsPanel
              store={storeData}
              onSave={handleSaveOperations}
            />
          )}

          {activeTab === 'legal_finance' && (
            <LegalFinanceSettingsPanel
              store={storeData}
              canEditFinance={canEditFinance}
              onSave={handleSaveLegalFinance}
            />
          )}

          {activeTab === 'team' && (
            <StaffPermissionsPanel
              staff={staffList}
              isOwner={isOwner}
              onInvite={handleInviteStaff}
              onUpdateMember={handleUpdateStaff}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsSettingsPanel
              initialPrefs={storeData.notification_preferences}
              onSave={handleSaveNotifications}
            />
          )}

          {activeTab === 'security' && (
            <AccountSecurityPanel
              account={accountData}
              storeName={storeData.store_name}
              onUpdateAccount={handleUpdateAccount}
              onChangePassword={handleChangePassword}
              onExportStoreData={handleExportStoreData}
              onLogoutAllOtherSessions={handleRevokeOtherSessions}
            />
          )}
        </main>
      </div>
    </div>
  );
}