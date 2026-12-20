'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Car,
  CheckCircle2,
  Hash,
  Layers,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  VEHICLE_BRANDS_TREE,
  VEHICLE_ENGINES_TREE,
  VEHICLE_GENERATIONS_TREE,
  VEHICLE_MODELS_TREE,
} from '../data/mockGarageCatalog';
import {
  SavedCustomerVehicle,
  VehicleUpsertPayload,
} from '../garage.types';

interface AddEditVehicleModalProps {
  isOpen: boolean;
  editingVehicle: SavedCustomerVehicle | null;
  onClose: () => void;
  onSave: (payload: VehicleUpsertPayload, editingId?: string) => void;
}

const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;

export default function AddEditVehicleModal({
  isOpen,
  editingVehicle,
  onClose,
  onSave,
}: AddEditVehicleModalProps) {
  const [entryMode, setEntryMode] = useState<'vin' | 'tree'>('vin');

  // حقول فك الشاصي VIN
  const [vinInput, setVinInput] = useState('');
  const [isDecodingVin, setIsDecodingVin] = useState(false);
  const [vinDecodedSuccess, setVinDecodedSuccess] = useState(false);
  const [vinError, setVinError] = useState('');

  // حقول الاختيار المتسلسل
  const [brandId, setBrandId] = useState<number>(1);
  const [modelId, setModelId] = useState<number>(101);
  const [generationId, setGenerationId] = useState<number>(1001);
  const [year, setYear] = useState<number>(2021);
  const [engineId, setEngineId] = useState<number>(5001);

  // الحقول التعريفية
  const [nickname, setNickname] = useState('');
  const [factoryColorCode, setFactoryColorCode] = useState('');
  const [isDefault, setIsDefault] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    if (editingVehicle) {
      setEntryMode('tree');
      setVinInput(editingVehicle.vinNumber ?? '');
      setBrandId(editingVehicle.brandId);
      setModelId(editingVehicle.modelId);
      const gen = VEHICLE_GENERATIONS_TREE.find(
        (g) => g.code === editingVehicle.generationCode && g.modelId === editingVehicle.modelId
      );
      if (gen) setGenerationId(gen.id);
      setYear(editingVehicle.year);
      const eng = VEHICLE_ENGINES_TREE.find(
        (e) => e.vehicleConfigId === editingVehicle.vehicleConfigId
      );
      if (eng) setEngineId(eng.id);
      setNickname(editingVehicle.nickname);
      setFactoryColorCode(editingVehicle.factoryColorCode ?? '');
      setIsDefault(editingVehicle.isDefault);
      setVinDecodedSuccess(Boolean(editingVehicle.vinNumber));
      setVinError('');
    } else {
      setEntryMode('vin');
      setVinInput('');
      setVinDecodedSuccess(false);
      setVinError('');
      setBrandId(1);
      setModelId(101);
      setGenerationId(1001);
      setYear(2021);
      setEngineId(5001);
      setNickname('');
      setFactoryColorCode('');
      setIsDefault(true);
    }
  }, [isOpen, editingVehicle]);

  const availableModels = useMemo(
    () => VEHICLE_MODELS_TREE.filter((m) => m.brandId === brandId),
    [brandId]
  );

  const availableGenerations = useMemo(
    () => VEHICLE_GENERATIONS_TREE.filter((g) => g.modelId === modelId),
    [modelId]
  );

  const availableYears = useMemo(() => {
    const gen = availableGenerations.find((g) => g.id === generationId);
    if (!gen) return [2022, 2021, 2020];
    const list: number[] = [];
    for (let y = gen.yearTo; y >= gen.yearFrom; y--) {
      list.push(y);
    }
    return list;
  }, [availableGenerations, generationId]);

  const availableEngines = useMemo(
    () => VEHICLE_ENGINES_TREE.filter((e) => e.generationId === generationId),
    [generationId]
  );

  const handleBrandChange = (nextBrandId: number) => {
    setBrandId(nextBrandId);
    const firstModel = VEHICLE_MODELS_TREE.find((m) => m.brandId === nextBrandId);
    if (firstModel) {
      setModelId(firstModel.id);
      const firstGen = VEHICLE_GENERATIONS_TREE.find((g) => g.modelId === firstModel.id);
      if (firstGen) {
        setGenerationId(firstGen.id);
        setYear(firstGen.yearTo);
        const firstEngine = VEHICLE_ENGINES_TREE.find((e) => e.generationId === firstGen.id);
        if (firstEngine) setEngineId(firstEngine.id);
      }
    }
  };

  const handleModelChange = (nextModelId: number) => {
    setModelId(nextModelId);
    const firstGen = VEHICLE_GENERATIONS_TREE.find((g) => g.modelId === nextModelId);
    if (firstGen) {
      setGenerationId(firstGen.id);
      setYear(firstGen.yearTo);
      const firstEngine = VEHICLE_ENGINES_TREE.find((e) => e.generationId === firstGen.id);
      if (firstEngine) setEngineId(firstEngine.id);
    }
  };

  const handleGenerationChange = (nextGenId: number) => {
    setGenerationId(nextGenId);
    const gen = VEHICLE_GENERATIONS_TREE.find((g) => g.id === nextGenId);
    if (gen) setYear(gen.yearTo);
    const firstEngine = VEHICLE_ENGINES_TREE.find((e) => e.generationId === nextGenId);
    if (firstEngine) setEngineId(firstEngine.id);
  };

  const handleDecodeVin = () => {
    const normalized = vinInput.trim().toUpperCase();
    setVinInput(normalized);
    setVinError('');

    if (!VIN_REGEX.test(normalized)) {
      setVinDecodedSuccess(false);
      setVinError(
        'رقم الشاصي يجب أن يتكون من 17 خانة إنجليزية وأرقام فقط (بدون الحروف I أو O أو Q).'
      );
      return;
    }

    setIsDecodingVin(true);
    setTimeout(() => {
      // محاكاة مطابقة VIN مع بصمة المركبة
      if (normalized.startsWith('KMH') || normalized.startsWith('5NP')) {
        handleBrandChange(2);
        setYear(2020);
        setFactoryColorCode('S3B رمادي معدني');
      } else if (normalized.startsWith('JN')) {
        handleBrandChange(3);
        setYear(2019);
        setFactoryColorCode('QAB أبيض لؤلؤي');
      } else {
        handleBrandChange(1);
        setYear(2021);
        setFactoryColorCode('040 أبيض ناصع');
      }

      setIsDecodingVin(false);
      setVinDecodedSuccess(true);
    }, 550);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedVin = vinInput.trim().toUpperCase();
    if (normalizedVin && !VIN_REGEX.test(normalizedVin)) {
      setVinError(
        'رقم الشاصي المدخل غير مكتمل (17 خانة)؛ صحّحه أو اتركه فارغاً للحفظ اليدوي.'
      );
      return;
    }

    const brand = VEHICLE_BRANDS_TREE.find((b) => b.id === brandId) ?? VEHICLE_BRANDS_TREE[0];
    const model = availableModels.find((m) => m.id === modelId) ?? VEHICLE_MODELS_TREE[0];
    const gen =
      availableGenerations.find((g) => g.id === generationId) ?? VEHICLE_GENERATIONS_TREE[0];
    const eng = availableEngines.find((en) => en.id === engineId) ?? VEHICLE_ENGINES_TREE[0];

    const finalNickname =
      nickname.trim() || `${brand.nameAr} ${model.nameAr} ${year}`;

    onSave(
      {
        vehicleConfigId: eng.vehicleConfigId,
        brandId: brand.id,
        brandNameAr: brand.nameAr,
        brandNameEn: brand.nameEn,
        modelId: model.id,
        modelNameAr: model.nameAr,
        modelNameEn: model.nameEn,
        generationCode: gen.code,
        year,
        engineLabel: `${eng.displacement} (${eng.engineCode})`,
        transmissionLabel: eng.transmission,
        driveTypeLabel: eng.driveType,
        vinNumber: normalizedVin || undefined,
        factoryColorCode: factoryColorCode.trim() || undefined,
        nickname: finalNickname,
        isDefault,
        verificationSource: normalizedVin ? 'vin_decoded' : 'manual_tree',
      },
      editingVehicle?.id
    );

    onClose();
  };

  if (!isOpen) return null;

  const selectedBrand = VEHICLE_BRANDS_TREE.find((b) => b.id === brandId);
  const selectedModel = availableModels.find((m) => m.id === modelId);
  const selectedEngine = availableEngines.find((e) => e.id === engineId);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto">
        {/* رأس النافذة */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#041523] text-white">
          <div className="flex items-center gap-2.5">
            <Car className="w-5 h-5 text-[#FBBF24]" />
            <h2 className="text-base md:text-lg font-black">
              {editingVehicle ? 'تعديل بيانات المركبة' : 'إضافة سيارة جديدة إلى مرآبك'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* تبديل طريقة الإدخال */}
        {!editingVehicle && (
          <div className="px-6 pt-5">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setEntryMode('vin')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs md:text-sm font-black transition cursor-pointer ${
                  entryMode === 'vin'
                    ? 'bg-white text-[#041523] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Hash className="w-4 h-4 text-emerald-600" />
                <span>فك رقم الشاصي (VIN) — الأدق</span>
              </button>

              <button
                type="button"
                onClick={() => setEntryMode('tree')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs md:text-sm font-black transition cursor-pointer ${
                  entryMode === 'tree'
                    ? 'bg-white text-[#041523] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-4 h-4 text-amber-600" />
                <span>الاختيار اليدوي المتسلسل</span>
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* قسم فك الشاصي VIN */}
          {(entryMode === 'vin' || editingVehicle) && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black text-slate-800">
                  رقم الشاصي / الهيكل (17 خانة VIN)
                </label>
                <span className="text-[11px] font-bold text-slate-500">
                  {vinInput.length} / 17
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  dir="ltr"
                  maxLength={17}
                  value={vinInput}
                  onChange={(e) => {
                    setVinInput(e.target.value.toUpperCase());
                    setVinError('');
                  }}
                  placeholder="مثال: 4T1B11HK5MU123456"
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono font-bold tracking-wider text-slate-900 focus:outline-none focus:border-emerald-600"
                />

                <button
                  type="button"
                  onClick={handleDecodeVin}
                  disabled={isDecodingVin || vinInput.trim().length < 17}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-black px-4 py-2.5 transition cursor-pointer disabled:cursor-not-allowed"
                >
                  {isDecodingVin ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جاري الفك...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>فك التشفير والمطابقة</span>
                    </>
                  )}
                </button>
              </div>

              {vinError && (
                <p className="text-xs font-bold text-rose-600">{vinError}</p>
              )}

              {vinDecodedSuccess && selectedBrand && selectedModel && selectedEngine && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-900 space-y-0.5">
                    <p className="font-black">
                      تم التعرف على المركبة: {selectedBrand.nameAr} {selectedModel.nameAr} {year}
                    </p>
                    <p className="text-emerald-700">
                      المحرك: {selectedEngine.displacement} ({selectedEngine.engineCode}) •{' '}
                      {selectedEngine.transmission}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* حقول شجرة المركبات */}
          {(entryMode === 'tree' || vinDecodedSuccess || editingVehicle) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  الشركة الصانعة (الماركة)
                </label>
                <select
                  value={brandId}
                  onChange={(e) => handleBrandChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#041523]"
                >
                  {VEHICLE_BRANDS_TREE.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.nameAr} ({brand.nameEn})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  الموديل
                </label>
                <select
                  value={modelId}
                  onChange={(e) => handleModelChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#041523]"
                >
                  {availableModels.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.nameAr} ({model.nameEn})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  الجيل / الفئة
                </label>
                <select
                  value={generationId}
                  onChange={(e) => handleGenerationChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#041523]"
                >
                  {availableGenerations.map((gen) => (
                    <option key={gen.id} value={gen.id}>
                      {gen.code} ({gen.yearFrom} - {gen.yearTo})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  سنة الصنع
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#041523]"
                >
                  {availableYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  المحرك وناقل الحركة
                </label>
                <select
                  value={engineId}
                  onChange={(e) => setEngineId(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#041523]"
                >
                  {availableEngines.map((eng) => (
                    <option key={eng.id} value={eng.id}>
                      {eng.displacement} ({eng.engineCode}) — {eng.transmission} — {eng.driveType}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* الاسم المستعار واللون */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اسم تعريفي للسيارة (اختياري)
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="مثال: سيارتي الأساسية / سيارة العائلة"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#041523]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                كود اللون الخارجي (اختياري لقطع البودي)
              </label>
              <input
                type="text"
                value={factoryColorCode}
                onChange={(e) => setFactoryColorCode(e.target.value)}
                placeholder="مثال: 040 أبيض لؤلؤي"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#041523]"
              />
            </div>
          </div>

          {/* خيار التعيين كافتراضية */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#041523] focus:ring-[#041523]"
            />
            <span className="text-xs md:text-sm font-bold text-slate-800">
              تعيين هذه السيارة كمركبة افتراضية نشطة في شريط البحث والمتجر
            </span>
          </label>

          {/* أزرار الحفظ والإلغاء */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs md:text-sm font-bold px-4 py-2.5 transition cursor-pointer"
            >
              إلغاء
            </button>

            <button
              type="submit"
              className="rounded-xl bg-[#041523] hover:bg-slate-800 text-white text-xs md:text-sm font-black px-6 py-2.5 transition shadow-sm cursor-pointer"
            >
              {editingVehicle ? 'حفظ التعديلات' : 'إضافة السيارة للمرآب'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}