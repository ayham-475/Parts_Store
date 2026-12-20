'use client';

import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  Plus,
  Star,
  Trash2,
  ImagePlus,
  Car,
  AlertCircle,
} from 'lucide-react';
import { AddProductFormData } from '../types';

interface CompatibilityImagesSectionProps {
  formData: AddProductFormData;
  onChange: (patch: Partial<AddProductFormData>) => void;
}

export const CompatibilityImagesSection = ({
  formData,
  onChange,
}: CompatibilityImagesSectionProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [newModel, setNewModel] = useState('تويوتا كورولا');
  const [newYears, setNewYears] = useState('2020 - 2024');
  const [newEngine, setNewEngine] = useState('1.8L / 2.0L');

  const requiresRealPhotos =
    formData.partCondition === 'used_salvage' ||
    formData.partCondition === 'remanufactured';

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const added = files.map((file, idx) => ({
      id: `img-${Date.now()}-${idx}`,
      url: URL.createObjectURL(file),
      label: file.name,
      isPrimary: formData.images.length === 0 && idx === 0,
    }));

    onChange({ images: [...formData.images, ...added] });
    e.target.value = '';
  };

  const setPrimaryImage = (id: string) => {
    onChange({
      images: formData.images.map((img) => ({
        ...img,
        isPrimary: img.id === id,
      })),
    });
  };

  const removeImage = (id: string) => {
    const filtered = formData.images.filter((img) => img.id !== id);
    if (filtered.length > 0 && !filtered.some((i) => i.isPrimary)) {
      filtered[0].isPrimary = true;
    }
    onChange({ images: filtered });
  };

  const handleAddCompatibility = () => {
    onChange({
      compatibleVehicles: [
        ...formData.compatibleVehicles,
        {
          id: `veh-${Date.now()}`,
          model: newModel,
          years: newYears,
          engine: newEngine,
        },
      ],
    });
  };

  const removeCompatibility = (id: string) => {
    onChange({
      compatibleVehicles: formData.compatibleVehicles.filter((v) => v.id !== id),
    });
  };

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 shadow-2xs"
      dir="rtl"
    >
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-1.5 h-6 bg-[#F59E0B] rounded-full" />
        <h2 className="text-[15px] sm:text-[16px] font-black text-[#0F172A]">
          صور الصنف وتوافق المركبات
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. إدارة صور الصنف (seller_inventory_images) */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-[12px] font-extrabold text-[#0F172A]">
              صور القطعة ({formData.images.length} / 5)
            </label>
            <span className="text-[10.5px] font-bold text-slate-400">
              اضغط النجمة لتعيين الصورة الرئيسية
            </span>
          </div>

          {requiresRealPhotos && formData.images.length < 2 && (
            <div className="mb-3 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] font-extrabold text-amber-800">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                يُشترط رفع صورتين واقعيتين على الأقل لقطع التشليح والمجدد لحماية حقوقك من المرتجعات.
              </span>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelected}
            className="hidden"
          />

          <div className="flex flex-wrap gap-3 p-3.5 border-2 border-slate-200 border-dashed bg-[#F8FAFC] rounded-2xl min-h-[124px] items-center">
            {formData.images.map((img) => (
              <div
                key={img.id}
                className={`w-[88px] h-[88px] rounded-xl bg-white relative overflow-hidden border-2 shadow-2xs group shrink-0 ${
                  img.isPrimary ? 'border-[#0057FF]' : 'border-slate-200'
                }`}
              >
                <img
                  src={img.url}
                  alt={img.label}
                  className="w-full h-full object-cover"
                />

                {/* شارة الصورة الرئيسية */}
                <button
                  type="button"
                  onClick={() => setPrimaryImage(img.id)}
                  title="تعيين كصورة رئيسية"
                  className={`absolute top-1 right-1 w-6 h-6 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    img.isPrimary
                      ? 'bg-[#0057FF] text-white'
                      : 'bg-white/90 text-slate-500 hover:text-amber-500'
                  }`}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${img.isPrimary ? 'fill-white' : ''}`}
                  />
                </button>

                {/* زر حذف الصورة */}
                <button
                  type="button"
                  onClick={() => removeImage(img.id)}
                  title="حذف الصورة"
                  className="absolute top-1 left-1 w-6 h-6 rounded-lg bg-red-500/90 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {/* زر رفع صورة جديدة */}
            {formData.images.length < 5 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-[88px] h-[88px] rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 hover:bg-blue-50 text-[#0057FF] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer shrink-0"
              >
                <ImagePlus className="w-5 h-5" />
                <span className="text-[10.5px] font-black">إضافة صورة</span>
              </button>
            )}
          </div>
        </div>

        {/* 2. بلد المنشأ والمركبات المتوافقة */}
        <div className="space-y-3.5">
          <div className="relative">
            <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
              بلد الصنع الفعلي (Country of Manufacture)
            </label>
            <select
              value={formData.countryOfManufacture}
              onChange={(e) =>
                onChange({ countryOfManufacture: e.target.value })
              }
              className="w-full h-10 appearance-none bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 pl-9 text-[12.5px] font-extrabold text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
            >
              <option value="اليابان (Japan)">اليابان (Japan)</option>
              <option value="ألمانيا (Germany)">ألمانيا (Germany)</option>
              <option value="كوريا الجنوبية (Korea)">كوريا الجنوبية (Korea)</option>
              <option value="تايلاند (Thailand)">تايلاند (Thailand)</option>
              <option value="تايوان (Taiwan)">تايوان (Taiwan)</option>
              <option value="الصين - درجة أولى (China)">الصين - درجة أولى (China)</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-8 pointer-events-none" />
          </div>

          {/* شريط إضافة توافق مركبة */}
          <div>
            <label className="block text-[11.5px] font-extrabold text-[#0F172A] mb-1.5">
              المركبات المتوافقة مع هذه القطعة
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select
                aria-label="الموديل"
                value={newModel}
                onChange={(e) => setNewModel(e.target.value)}
                className="sm:col-span-5 h-9 bg-[#F8FAFC] border border-slate-200 rounded-lg px-2.5 text-[11.5px] font-bold text-slate-700 outline-none"
              >
                <option value="تويوتا كورولا">تويوتا كورولا</option>
                <option value="تويوتا كامري">تويوتا كامري</option>
                <option value="تويوتا هايلكس">تويوتا هايلكس</option>
                <option value="هيونداي إلنترا">هيونداي إلنترا</option>
                <option value="كيا سبورتاج">كيا سبورتاج</option>
              </select>

              <input
                type="text"
                dir="ltr"
                value={newYears}
                onChange={(e) => setNewYears(e.target.value)}
                placeholder="2018 - 2023"
                className="sm:col-span-3 h-9 bg-[#F8FAFC] border border-slate-200 rounded-lg px-2 text-[11.5px] font-bold text-center text-slate-700 outline-none"
              />

              <input
                type="text"
                dir="ltr"
                value={newEngine}
                onChange={(e) => setNewEngine(e.target.value)}
                placeholder="1.8L / 2.0L"
                className="sm:col-span-2 h-9 bg-[#F8FAFC] border border-slate-200 rounded-lg px-2 text-[11.5px] font-bold text-center text-slate-700 outline-none"
              />

              <button
                type="button"
                onClick={handleAddCompatibility}
                className="sm:col-span-2 h-9 bg-blue-50 hover:bg-[#0057FF] text-[#0057FF] hover:text-white border border-blue-200 rounded-lg text-[11.5px] font-black flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>إضافة</span>
              </button>
            </div>
          </div>

          {/* قائمة السيارات المضافة */}
          <div className="flex flex-wrap gap-2 pt-1">
            {formData.compatibleVehicles.map((v) => (
              <span
                key={v.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-50/80 border border-blue-200/80 text-[11px] font-extrabold text-[#0F172A]"
              >
                <Car className="w-3.5 h-3.5 text-[#0057FF]" />
                <span>{v.model}</span>
                <span dir="ltr" className="text-[#0057FF] font-black">
                  ({v.years} • {v.engine})
                </span>
                <button
                  type="button"
                  onClick={() => removeCompatibility(v.id)}
                  aria-label="حذف التوافق"
                  className="text-slate-400 hover:text-red-500 mr-1 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};