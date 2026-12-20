'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Store } from 'lucide-react';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';
import { useToast } from '../../../Hooks/UseContext/useToast';
import { EditStoreProfileModal } from '../../../features/seller/profile/components/EditStoreProfileModal';
import { StoreProfileView } from '../../../features/seller/profile/components/StoreProfileView';
import { SellerProfileService } from '../../../features/seller/services/sellerProfile.service';
import {
  EditableProfilePayload,
  StoreOwnerData,
  StoreProfileData,
} from '../../../features/seller/profile/types';

export default function SellerProfilePage() {
  const {
    user,
    store,
    staffRole,
    permissions,
    isLoading: isAuthLoading,
    updateSessionStore,
  } = useAuthSession();
  const { toast } = useToast();

  const [profileStore, setProfileStore] = useState<StoreProfileData | null>(
    null
  );
  const [profileOwner, setProfileOwner] = useState<StoreOwnerData | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const showNotice = useCallback(
    (msg: string, isError = false) => {
      const t = toast as unknown as {
        success?: (m: string) => void;
        error?: (m: string) => void;
        showHideToast?: (m: string) => void;
      };
      if (isError && typeof t?.error === 'function') {
        t.error(msg);
      } else if (typeof t?.success === 'function') {
        t.success(msg);
      } else if (typeof t?.showHideToast === 'function') {
        t.showHideToast(msg);
      }
    },
    [toast]
  );

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    let mounted = true;
    setIsLoading(true);

    SellerProfileService.getProfile(user.id, store?.id ?? null)
      .then((res) => {
        if (!mounted || !res) return;
        setProfileStore(res.store);
        setProfileOwner(res.owner);
      })
      .catch(() => {
        if (mounted) showNotice('تعذر تحميل بيانات البروفايل', true);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [user?.id, store?.id, isAuthLoading, showNotice]);

  const handleSaveProfile = async (payload: EditableProfilePayload) => {
    if (!profileStore || !profileOwner) return;
    setIsSaving(true);
    try {
      const updated = await SellerProfileService.updateDisplayedProfile(
        profileStore.id,
        profileOwner.id,
        payload
      );
      setProfileStore((prev) =>
        prev ? { ...prev, ...updated.store } : updated.store
      );
      setProfileOwner((prev) =>
        prev ? { ...prev, ...updated.owner } : updated.owner
      );
      updateSessionStore({
        store_name: updated.store.store_name,
        slug: updated.store.slug,
      });
      setIsEditOpen(false);
      showNotice('تم تحديث الملف التعريفي للمتجر بنجاح');
    } catch {
      showNotice('تعذر حفظ التعديلات، تأكد من تشغيل السيرفر', true);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-2.5 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-slate-700" />
        <span className="text-xs font-bold">جاري تحميل البروفايل...</span>
      </div>
    );
  }

  if (!profileStore || !profileOwner) {
    return (
      <div
        dir="rtl"
        className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2"
      >
        <Store className="w-10 h-10 text-slate-400 mx-auto" />
        <h2 className="text-base font-black text-slate-900">
          لا يوجد ملف متجر مرتبط بهذا الحساب
        </h2>
      </div>
    );
  }

  const canEdit = permissions.canManageStoreSettings || staffRole === 'owner';

  return (
    <main className="min-h-screen bg-[#F8FAFC] py-6 px-4 sm:px-6">
      <StoreProfileView
        store={profileStore}
        owner={profileOwner}
        staffRole={staffRole}
        canEdit={canEdit}
        onEditClick={() => setIsEditOpen(true)}
      />

      {canEdit && (
        <EditStoreProfileModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          store={profileStore}
          owner={profileOwner}
          isSaving={isSaving}
          onSave={handleSaveProfile}
        />
      )}
    </main>
  );
}