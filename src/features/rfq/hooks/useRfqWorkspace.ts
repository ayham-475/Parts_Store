'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';
import { useToast } from '../../../Hooks/UseContext/useToast';
import {
  BroadcastRfqResult,
  RequestedPartCondition,
  RfqImageType,
  RfqPartDraftItem,
  RfqPhotoDraft,
  RfqUrgencyLevel,
  REGION_SPEC_LABELS,
  SavedVehicleItem,
  TRANSMISSION_LABELS,
  VEHICLE_BRANDS_MODELS,
  VehicleRegionSpec,
  VehicleTransmission,
  YEMEN_RFQ_CITIES,
} from '../types';
import { compressPhotoToWebP, RfqService } from '../services/rfq.service';

const DEFAULT_BRAND = Object.keys(VEHICLE_BRANDS_MODELS)[0];

const createEmptyPart = (
  defaultCondition: RequestedPartCondition = 'new_original'
): RfqPartDraftItem => ({
  id: `part-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  partName: '',
  categoryId: 1,
  partNumber: '',
  quantity: 1,
  condition: defaultCondition,
  notes: '',
});

export function useCustomPartRequest() {
  const { user, workshop, role } = useAuthSession();
  const { toast } = useToast();
  const isWorkshop = role === 'workshop';

  // سيارات الكراج المحفوظة (تُجلب ديناميكياً من db.json)
  const [savedVehicles, setSavedVehicles] = useState<SavedVehicleItem[]>([]);
  const [vehicleMode, setVehicleMode] = useState<'manual' | 'garage'>('manual');
  const [selectedSavedId, setSelectedSavedId] = useState<string | number | null>(null);

  // بيانات المركبة اليدوية
  const [brand, setBrand] = useState<string>(DEFAULT_BRAND);
  const [model, setModel] = useState<string>(VEHICLE_BRANDS_MODELS[DEFAULT_BRAND][0]);
  const [year, setYear] = useState<string>('2020');
  const [engine, setEngine] = useState<string>('');
  const [regionSpec, setRegionSpec] = useState<VehicleRegionSpec>('gcc');
  const [transmission, setTransmission] = useState<VehicleTransmission>('automatic');
  const [vinNumber, setVinNumber] = useState<string>('');

  // بيانات القطع والصور والموقع
  const [defaultCondition, setDefaultCondition] =
    useState<RequestedPartCondition>('new_original');
  const [items, setItems] = useState<RfqPartDraftItem[]>(() => [
    createEmptyPart('new_original'),
  ]);
  const [photos, setPhotos] = useState<RfqPhotoDraft[]>([]);
  const [cityId, setCityId] = useState<number>(YEMEN_RFQ_CITIES[0].id);
  const [deliveryDistrict, setDeliveryDistrict] = useState<string>(
    YEMEN_RFQ_CITIES[0].districts[0]
  );
  const [urgencyLevel, setUrgencyLevel] = useState<RfqUrgencyLevel>('normal');
  const [allowPartialQuotes, setAllowPartialQuotes] = useState<boolean>(true);
  const [generalNotes, setGeneralNotes] = useState<string>('');

  // حالة التحقق والنافذة المنبثقة والبث
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);
  const [broadcastError, setBroadcastError] = useState<string | null>(null);
  const [broadcastResult, setBroadcastResult] = useState<BroadcastRfqResult | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    RfqService.getUserSavedVehicles(user.id).then((list) => {
      if (list.length > 0) {
        setSavedVehicles(list);
        setSelectedSavedId(list[0].id);
      }
    });
  }, [user?.id]);

  const activeCity = useMemo(
    () => YEMEN_RFQ_CITIES.find((c) => c.id === cityId) ?? YEMEN_RFQ_CITIES[0],
    [cityId]
  );

  const selectedSavedVehicle = useMemo(
    () =>
      savedVehicles.find((v) => String(v.id) === String(selectedSavedId)) ??
      null,
    [savedVehicles, selectedSavedId]
  );

  const vehicleSummaryText = useMemo(() => {
    if (vehicleMode === 'garage' && selectedSavedVehicle) {
      return selectedSavedVehicle.title;
    }
    const parts = [
      brand,
      model,
      year,
      engine.trim() || null,
      REGION_SPEC_LABELS[regionSpec],
      TRANSMISSION_LABELS[transmission],
    ].filter(Boolean);
    return parts.join(' • ');
  }, [vehicleMode, selectedSavedVehicle, brand, model, year, engine, regionSpec, transmission]);

  const totalUnitsCount = useMemo(
    () => items.reduce((sum, it) => sum + Number(it.quantity || 1), 0),
    [items]
  );

  const handleSelectSavedVehicle = (veh: SavedVehicleItem) => {
    setSelectedSavedId(veh.id);
    if (veh.vin_number) setVinNumber(veh.vin_number);
    setErrors((e) => ({ ...e, vinNumber: '' }));
  };

  const handleGlobalConditionChange = (cond: RequestedPartCondition) => {
    setDefaultCondition(cond);
    setItems((prev) => prev.map((it) => ({ ...it, condition: cond })));
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyPart(defaultCondition)]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((x) => x.id !== id) : prev));
  };

  const handleUpdateItem = (id: string, patch: Partial<RfqPartDraftItem>) => {
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, ...patch } : x))
    );
    if (patch.partName !== undefined) {
      setErrors((e) => {
        const next = { ...e };
        delete next[`part_${id}`];
        return next;
      });
    }
  };

  const handleAddPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const slots = Math.max(0, 5 - photos.length);
    if (slots === 0) {
      toast.error('الحد الأقصى هو 5 صور فقط');
      return;
    }

    try {
      const compressed = await Promise.all(
        Array.from(files)
          .slice(0, slots)
          .map(async (file, idx) => ({
            id: `img-${Date.now()}-${idx}`,
            name: file.name,
            imageType: 'damaged_part' as RfqImageType,
            dataUrl: await compressPhotoToWebP(file),
          }))
      );
      setPhotos((prev) => [...prev, ...compressed]);
    } catch {
      toast.error('تعذر معالجة بعض الصور المختارة');
    }
  };

  const handleUpdatePhotoType = (id: string, imageType: RfqImageType) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, imageType } : p))
    );
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  /** التحقق الشامل من المدخلات قبل فتح النافذة المنبثقة */
  const handleOpenBroadcastModal = () => {
    const nextErrors: Record<string, string> = {};

    if (isWorkshop && vinNumber.trim().length !== 17) {
      nextErrors.vinNumber = 'رقم الهيكل (17 خانة) إلزامي لطلبات الورش لضمان مطابقة القطعة';
    } else if (vinNumber.trim().length > 0 && vinNumber.trim().length < 17) {
      nextErrors.vinNumber = 'رقم الهيكل يجب أن يكون 17 خانة كاملة أو يُترك فارغاً';
    }

    if (!deliveryDistrict.trim()) {
      nextErrors.deliveryDistrict = 'يرجى تحديد المديرية أو الحي';
    }

    items.forEach((it) => {
      if (!it.partName.trim()) {
        nextErrors[`part_${it.id}`] = 'يرجى كتابة اسم القطعة المطلوبة';
      }
    });

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error('يرجى استكمال الحقول المطلوبة المحددة باللون الأحمر');
      return;
    }

    setBroadcastError(null);
    setBroadcastResult(null);
    setIsConfirmModalOpen(true);
  };

  /** تنفيذ البث الفعلي إلى جميع التجار في الباك إند */
  const handleConfirmBroadcast = async () => {
    try {
      setIsBroadcasting(true);
      setBroadcastError(null);

      const result = await RfqService.broadcastPartRequest({
        userId: user?.id ?? 1,
        workshopId: isWorkshop ? workshop?.id ?? null : null,
        vehicleConfigId:
          vehicleMode === 'garage'
            ? selectedSavedVehicle?.vehicle_config_id ?? null
            : null,
        vehicleSummaryText,
        vinNumber,
        cityId,
        deliveryDistrict,
        urgencyLevel,
        allowPartialQuotes: items.length > 1 ? allowPartialQuotes : false,
        notes: generalNotes,
        items,
        photos,
      });

      setBroadcastResult(result);
      toast.success(`تم اعتماد وبث طلبك ${result.request_code} لجميع التجار بنجاح`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'تعذر بث الطلب، تأكد من تشغيل json-server ووجود جداول part_requests';
      setBroadcastError(msg);
    } finally {
      setIsBroadcasting(false);
    }
  };

  const handleResetForm = () => {
    setItems([createEmptyPart(defaultCondition)]);
    setPhotos([]);
    setGeneralNotes('');
    setErrors({});
    setBroadcastError(null);
    setBroadcastResult(null);
    setIsConfirmModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return {
    isWorkshop,
    requesterName: isWorkshop
      ? workshop?.workshop_name || user?.full_name || 'ورشة معتمدة'
      : user?.full_name || 'عميل غيار',
    requesterPhone: user?.phone || '',
    savedVehicles,
    vehicleMode,
    setVehicleMode,
    selectedSavedId,
    handleSelectSavedVehicle,
    brand,
    setBrand,
    model,
    setModel,
    year,
    setYear,
    engine,
    setEngine,
    regionSpec,
    setRegionSpec,
    transmission,
    setTransmission,
    vinNumber,
    setVinNumber,
    vehicleSummaryText,
    defaultCondition,
    handleGlobalConditionChange,
    items,
    totalUnitsCount,
    handleAddItem,
    handleRemoveItem,
    handleUpdateItem,
    photos,
    handleAddPhotos,
    handleUpdatePhotoType,
    handleRemovePhoto,
    cityId,
    setCityId,
    activeCity,
    deliveryDistrict,
    setDeliveryDistrict,
    urgencyLevel,
    setUrgencyLevel,
    allowPartialQuotes,
    setAllowPartialQuotes,
    generalNotes,
    setGeneralNotes,
    errors,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    isBroadcasting,
    broadcastError,
    broadcastResult,
    handleOpenBroadcastModal,
    handleConfirmBroadcast,
    handleResetForm,
  };
}