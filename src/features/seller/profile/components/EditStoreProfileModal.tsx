'use client';

import React, { useState } from 'react';
import {
  Camera,
  Check,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  AVAILABLE_BRANDS,
  CITIES_MAP,
  EditableProfilePayload,
  StoreOwnerData,
  StoreProfileData,
} from '../types';

interface EditStoreProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreProfileData;
  owner: StoreOwnerData;
  isSaving: boolean;
  onSave: (payload: EditableProfilePayload) => Promise<void>;
}

export const EditStoreProfileModal = ({
  isOpen,
  onClose,
  store,
  owner,
  isSaving,
  onSave,
}: EditStoreProfileModalProps) => {
  const [storeName, setStoreName] = useState(store.store_name || '');
  const [slug, setSlug] = useState(store.slug || '');
  const [bio, setBio] = useState(store.bio || '');
  const [logoUrl, setLogoUrl] = useState(store.logo_url || '');
  const [coverUrl, setCoverUrl] = useState(store.cover_url || '');
  const [cityId, setCityId] = useState<number>(Number(store.city_id || 1));
  const [addressText, setAddressText] = useState(store.address_text || '');
  const [whatsappNumber, setWhatsappNumber] = useState(
    store.whatsapp_number || ''
  );
  const [email, setEmail] = useState(owner.email || '');
  const [brands, setBrands] = useState<string[]>(store.supported_brands ?? []);
  const [customBrand, setCustomBrand] = useState('');

  if (!isOpen) return null;

  const handleReadImage = (
    file: File | undefined,
    setter: (val: string) => void
  ) => {
    if (!file || file.size > 3 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => setter(String(reader.result));
    reader.readAsDataURL(file);
  };

  const toggleBrand = (b: string) => {
    setBrands((prev) =>
      prev.includes(b) ? prev.filter((item) => item !== b) : [...prev, b]
    );
  };

  const addCustomBrand = () => {
    const clean = customBrand.trim();
    if (!clean || brands.includes(clean)) return;
    setBrands((prev) => [...prev, clean]);
    setCustomBrand('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim()) return;
    await onSave({
      store_name: storeName.trim(),
      slug: slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-'),
      bio: bio.trim(),
      logo_url: logoUrl,
      cover_url: coverUrl,
      city_id: cityId,
      address_text: addressText.trim(),
      whatsapp_number: whatsappNumber.replace(/\D/g, ''),
      email: email.trim(),
      supported_brands: brands,
    });
  };

  return (
    <div
      dir="rtl"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* ترويسة النافذة */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              تعديل الملف التعريفي للمتجر
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              تحديث الصورة والبيانات المعروضة للعملاء في صفحة البروفايل
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* جسم النموذج */}
        <form
          id="edit-store-profile-form"
          onSubmit={handleSubmit}
          className="p-6 overflow-y-auto space-y-5 flex-1"
        >
          {/* 1. تعديل صورة الغلاف والشعار */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 block">
              صورة غلاف المتجر والشعار
            </label>

            <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-900 h-32">
              {coverUrl && (
                <img
                  src={coverUrl}
                  alt="غلاف المتجر"
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center gap-2">
                <label className="h-9 px-3 rounded-lg bg-white text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm">
                  <Camera className="w-4 h-4" />
                  <span>تغيير صورة الغلاف</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleReadImage(e.target.files?.[0], setCoverUrl)
                    }
                    className="hidden"
                  />
                </label>

                {coverUrl && (
                  <button
                    type="button"
                    onClick={() => setCoverUrl('')}
                    className="h-9 px-3 rounded-lg bg-white/90 text-rose-600 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>إزالة</span>
                  </button>
                )}
              </div>
            </div>

            {/* الشعار */}
            <div className="flex items-center gap-4 pt-1">
              <div className="w-16 h-16 rounded-xl bg-slate-900 text-white border border-slate-200 flex items-center justify-center text-xl font-black overflow-hidden shrink-0">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="الشعار"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  storeName.trim().charAt(0).toUpperCase() || 'G'
                )}
              </div>

              <div className="flex items-center gap-2">
                <label className="h-9 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <ImagePlus className="w-4 h-4 text-slate-500" />
                  <span>تغيير الشعار</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleReadImage(e.target.files?.[0], setLogoUrl)
                    }
                    className="hidden"
                  />
                </label>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl('')}
                    className="h-9 px-3 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    حذف
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 2. اسم المتجر والرابط المختصر */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                اسم المتجر *
              </label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-sm font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                المعرّف المختصر (Slug) *
              </label>
              <input
                type="text"
                dir="ltr"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-sm font-mono text-slate-900 text-right"
              />
            </div>
          </div>

          {/* 3. النبذة التعريفية */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              نبذة تعريفية عن المتجر
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="اكتب وصفاً مختصراً لتخصص متجرك ونوعية قطع الغيار المتوفرة..."
              className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-sm text-slate-800 resize-none"
            />
          </div>

          {/* 4. المدينة والعنوان */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-5">
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                المدينة
              </label>
              <select
                value={cityId}
                onChange={(e) => setCityId(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-xs font-bold text-slate-900 bg-white cursor-pointer"
              >
                {Object.entries(CITIES_MAP).map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-7">
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                العنوان المعروض
              </label>
              <input
                type="text"
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-sm text-slate-900"
              />
            </div>
          </div>

          {/* 5. الواتساب والبريد */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                رقم واتساب التواصل
              </label>
              <input
                type="tel"
                dir="ltr"
                maxLength={9}
                value={whatsappNumber}
                onChange={(e) =>
                  setWhatsappNumber(e.target.value.replace(/\D/g, ''))
                }
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-sm font-mono font-bold text-slate-900 text-right"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                البريد الإلكتروني المعروض
              </label>
              <input
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-sm text-slate-900 text-right"
              />
            </div>
          </div>

          {/* 6. العلامات التجارية المدعومة */}
          <div className="space-y-2.5 pt-1">
            <label className="text-xs font-bold text-slate-700 block">
              العلامات التجارية المدعومة ({brands.length})
            </label>

            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_BRANDS.map((b) => {
                const selected = brands.includes(b);
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => toggleBrand(b)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    <span>{b}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={customBrand}
                onChange={(e) => setCustomBrand(e.target.value)}
                placeholder="إضافة ماركة أخرى..."
                className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-xs outline-none focus:border-slate-900"
              />
              <button
                type="button"
                onClick={addCustomBrand}
                className="h-9 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة</span>
              </button>
            </div>
          </div>
        </form>

        {/* تذييل الأزرار */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
          >
            إلغاء
          </button>

          <button
            type="submit"
            form="edit-store-profile-form"
            disabled={isSaving}
            className="h-10 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>حفظ التعديلات</span>
          </button>
        </div>
      </div>
    </div>
  );
};