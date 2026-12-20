'use client';

import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StoreDataContext } from '../../../Hooks/UseContext/useMerchantStore';
import { useToast } from '../../../Hooks/UseContext/useToast';
import {
  QuoteDeliveryMethod,
  QuoteItemDraft,
  QuotePartCondition,
  SellerIncomingRfq,
  SellerInventorySuggestion,
} from '../types';
import {
  compressSellerPhotoToWebP,
  SellerRfqService,
} from '../services/sellerRfq.service';

export type SellerRfqTabFilter =
  | 'open'
  | 'quoted'
  | 'awarded'
  | 'closed'
  | 'all';

const PLATFORM_COMMISSION_RATE = 0.05;

function mapRequestedCondition(reqCond: string): QuotePartCondition {
  if (reqCond === 'used_salvage') return 'used_salvage';
  return 'new';
}

function buildInitialDrafts(rfq: SellerIncomingRfq): QuoteItemDraft[] {
  return rfq.items.map((it) => ({
    requestItemId: it.id,
    included: !it.is_fulfilled,
    inventoryId: null,
    masterPartId: it.master_part_id ?? null,
    offeredPartName: it.requested_part_name,
    oemNumber: it.requested_part_number || '',
    offeredQty: it.requested_qty || 1,
    unitPriceYer: '',
    qualityGrade:
      it.requested_condition === 'new_aftermarket'
        ? 'Premium_Aftermarket'
        : 'OES_Genuine',
    partCondition: mapRequestedCondition(it.requested_condition),
    warrantyDays: it.requested_condition === 'used_salvage' ? 30 : 90,
    prepHours: rfq.request.urgency_level === 'urgent' ? 1 : 2,
    sellerNotes: '',
    photos: [],
  }));
}

export function useSellerRfqConsole() {
  const { store } = useContext(StoreDataContext);
  const { toast } = useToast();
// حالات النوافذ المنبثقة الجديدة (الإهمال + التسعير)
  const [isIgnoreModalOpen, setIsIgnoreModalOpen] = useState(false);
  const [isDeletingRequest, setIsDeletingRequest] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [inbox, setInbox] = useState<SellerIncomingRfq[]>([]);
  const [inventoryList, setInventoryList] = useState<
    SellerInventorySuggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // الفلاتر والبحث
  const [activeTab, setActiveTab] = useState<SellerRfqTabFilter>('open');
  const [searchQuery, setSearchQuery] = useState('');
  const [buyerTypeFilter, setBuyerTypeFilter] = useState<'all' | 'b2b' | 'b2c'>(
    'all'
  );
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [urgentOnly, setUrgentOnly] = useState(false);

  // الطلب المحدد في لوحة التفاصيل
  const [selectedRfqId, setSelectedRfqId] = useState<string | number | null>(
    null
  );

  // حالة نموذج التسعير للطلب المحدد
  const [itemDrafts, setItemDrafts] = useState<QuoteItemDraft[]>([]);
  const [deliveryMethod, setDeliveryMethod] =
    useState<QuoteDeliveryMethod>('city_courier');
  const [deliveryFeeYer, setDeliveryFeeYer] = useState<string>('1500');
  const [deliveryTimeHours, setDeliveryTimeHours] = useState<string>('2');
  const [validityHours, setValidityHours] = useState<number>(24);
  const [allowPartialAcceptance, setAllowPartialAcceptance] =
    useState<boolean>(true);
  const [storeNotes, setStoreNotes] = useState<string>('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const loadData = useCallback(
    async (silent = false) => {
      if (!store?.id) return;
      try {
        if (silent) setIsRefreshing(true);
        else setIsLoading(true);

        const [rfqs, inv] = await Promise.all([
          SellerRfqService.getSellerRfqInbox(store.id),
          SellerRfqService.getStoreInventorySuggestions(),
        ]);

        setInbox(rfqs);
        setInventoryList(inv);

        setSelectedRfqId((prev) =>
          prev && rfqs.some((r) => String(r.request.id) === String(prev))
            ? prev
            : rfqs[0]?.request.id ?? null
        );
      } catch {
        toast.error('تعذر تحميل الطلبات المخصصة، تأكد من تشغيل الخادم');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [store?.id, toast]
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  // الإحصائيات اللحظية لبطاقات الـ KPI
  const kpiStats = useMemo(() => {
    const open = inbox.filter(
      (r) =>
        !r.myQuote &&
        !r.isExpired &&
        r.request.status !== 'cancelled' &&
        r.request.status !== 'awarded'
    );
    const urgentOpen = open.filter(
      (r) => r.request.urgency_level === 'urgent'
    );
    const quoted = inbox.filter(
      (r) => r.myQuote && r.myQuote.status === 'submitted'
    );
    const awarded = inbox.filter(
      (r) =>
        r.myQuote &&
        (r.myQuote.status === 'awarded' ||
          r.myQuote.status === 'partially_awarded')
    );
    const activeQuotedValueYer = quoted.reduce(
      (sum, r) => sum + Number(r.myQuote?.total_offered_price_yer ?? 0),
      0
    );

    return {
      totalCount: inbox.length,
      openCount: open.length,
      urgentOpenCount: urgentOpen.length,
      quotedCount: quoted.length,
      awardedCount: awarded.length,
      activeQuotedValueYer,
    };
  }, [inbox]);

  // القائمة المفلترة
  const filteredInbox = useMemo(() => {
    return inbox.filter((entry) => {
      const st = entry.request.status;
      const isClosed =
        entry.isExpired || st === 'cancelled' || (st === 'awarded' && !entry.myQuote);

      if (activeTab === 'open') {
        if (entry.myQuote || isClosed) return false;
      } else if (activeTab === 'quoted') {
        if (!entry.myQuote || entry.myQuote.status !== 'submitted') return false;
      } else if (activeTab === 'awarded') {
        if (
          !entry.myQuote ||
          (entry.myQuote.status !== 'awarded' &&
            entry.myQuote.status !== 'partially_awarded')
        ) {
          return false;
        }
      } else if (activeTab === 'closed') {
        if (!isClosed && entry.myQuote?.status !== 'rejected') return false;
      }

      if (buyerTypeFilter === 'b2b' && !entry.isWorkshopRequest) return false;
      if (buyerTypeFilter === 'b2c' && entry.isWorkshopRequest) return false;
      if (cityFilter !== 'all' && String(entry.request.city_id) !== cityFilter) {
        return false;
      }
      if (urgentOnly && entry.request.urgency_level !== 'urgent') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const codeMatch = entry.request.request_code.toLowerCase().includes(q);
        const vinMatch = (entry.request.vin_number || '')
          .toLowerCase()
          .includes(q);
        const vehMatch = (entry.request.vehicle_summary_text || '')
          .toLowerCase()
          .includes(q);
        const partMatch = entry.items.some(
          (it) =>
            it.requested_part_name.toLowerCase().includes(q) ||
            (it.requested_part_number || '').toLowerCase().includes(q)
        );
        if (!codeMatch && !vinMatch && !vehMatch && !partMatch) return false;
      }

      return true;
    });
  }, [inbox, activeTab, buyerTypeFilter, cityFilter, urgentOnly, searchQuery]);

  // الطلب المحدد حالياً
  const selectedRfq = useMemo(() => {
    const inFiltered = filteredInbox.find(
      (r) => String(r.request.id) === String(selectedRfqId)
    );
    return inFiltered ?? filteredInbox[0] ?? null;
  }, [filteredInbox, selectedRfqId]);

  // تهيئة مسودات التسعير تلقائياً عند تغيير الطلب المحدد
  useEffect(() => {
    if (!selectedRfq) {
      setItemDrafts([]);
      return;
    }
    setItemDrafts(buildInitialDrafts(selectedRfq));
    setDeliveryMethod('city_courier');
    setDeliveryFeeYer(
      selectedRfq.request.city_id &&
        store?.city_id &&
        Number(selectedRfq.request.city_id) !== Number(store.city_id)
        ? '3500'
        : '1500'
    );
    setDeliveryTimeHours(
      selectedRfq.request.urgency_level === 'urgent' ? '1' : '2'
    );
    setValidityHours(24);
    setAllowPartialAcceptance(selectedRfq.request.allow_partial_quotes);
    setStoreNotes('');
    setFormErrors({});
    setIsIgnoreModalOpen(false);
    setIsPricingModalOpen(false);
    setIsConfirmModalOpen(false);
  }, [selectedRfq?.request.id, store?.city_id]);

  // حسابات التسوية والربحية اللحظية
  const pricingSummary = useMemo(() => {
    const activeItems = itemDrafts.filter((d) => d.included);
    const itemsSubtotal = activeItems.reduce((sum, d) => {
      const price = Number(d.unitPriceYer || 0);
      return sum + (Number.isFinite(price) && price > 0 ? price * d.offeredQty : 0);
    }, 0);
    const shipping =
      deliveryMethod === 'store_pickup'
        ? 0
        : Math.max(0, Number(deliveryFeeYer || 0));
    const commission = Math.round(itemsSubtotal * PLATFORM_COMMISSION_RATE);
    const buyerGrandTotal = itemsSubtotal + shipping;
    const netSellerPayout = Math.max(0, itemsSubtotal + shipping - commission);

    return {
      includedCount: activeItems.length,
      itemsSubtotal,
      shipping,
      commission,
      buyerGrandTotal,
      netSellerPayout,
    };
  }, [itemDrafts, deliveryMethod, deliveryFeeYer]);

  // دوال تعديل بنود التسعير
  const updateItemDraft = (
    requestItemId: string | number,
    patch: Partial<QuoteItemDraft>
  ) => {
    setItemDrafts((prev) =>
      prev.map((d) =>
        String(d.requestItemId) === String(requestItemId)
          ? { ...d, ...patch }
          : d
      )
    );
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next[`price_${requestItemId}`];
      delete next[`photos_${requestItemId}`];
      delete next[`name_${requestItemId}`];
      return next;
    });
  };

  /** سحب تلقائي ذكي من مخزون التاجر */
  const applyInventoryToDraft = (
    requestItemId: string | number,
    inv: SellerInventorySuggestion
  ) => {
    const isB2B = selectedRfq?.isWorkshopRequest ?? false;
    const suggestedPrice =
      isB2B && inv.b2bPriceYer ? inv.b2bPriceYer : inv.sellingPriceYer;

    updateItemDraft(requestItemId, {
      included: true,
      inventoryId: inv.id,
      offeredPartName: inv.nameAr,
      oemNumber: inv.oemNumber,
      unitPriceYer: String(suggestedPrice),
      partCondition: inv.condition,
      qualityGrade: inv.qualityGrade,
      warrantyDays: inv.warrantyDays,
      prepHours: inv.prepHours,
    });

    toast.success(`تم سحب "${inv.nameAr}" من مخزونك بنجاح`);
  };

  /** إضافة صور فعلية لبند العرض (مضغوطة WebP) */
  const addPhotosToItemDraft = async (
    requestItemId: string | number,
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    const target = itemDrafts.find(
      (d) => String(d.requestItemId) === String(requestItemId)
    );
    if (!target) return;

    const slots = Math.max(0, 4 - target.photos.length);
    if (slots === 0) {
      toast.error('الحد الأقصى هو 4 صور لكل قطعة');
      return;
    }

    const compressed = await Promise.all(
      Array.from(files)
        .slice(0, slots)
        .map(async (file, i) => ({
          id: `qimg-${Date.now()}-${i}`,
          name: file.name,
          imageType: 'actual_part' as const,
          dataUrl: await compressSellerPhotoToWebP(file),
        }))
    );

    updateItemDraft(requestItemId, {
      photos: [...target.photos, ...compressed],
    });
  };

  const removePhotoFromItemDraft = (
    requestItemId: string | number,
    photoId: string
  ) => {
    const target = itemDrafts.find(
      (d) => String(d.requestItemId) === String(requestItemId)
    );
    if (!target) return;
    updateItemDraft(requestItemId, {
      photos: target.photos.filter((p) => p.id !== photoId),
    });
  };

  /** التحقق الصارم قبل فتح نافذة التأكيد */
  const handleValidateAndOpenConfirm = () => {
    if (!selectedRfq) return;
    const errs: Record<string, string> = {};
    const included = itemDrafts.filter((d) => d.included);

    if (included.length === 0) {
      errs.global = 'يجب تفعيل وتسعير قطعة واحدة على الأقل';
    }

    if (
      !selectedRfq.request.allow_partial_quotes &&
      included.length < selectedRfq.items.length
    ) {
      errs.global = 'هذا الطلب يشترط تسعير جميع القطع المطلوبة معاً';
    }

    for (const d of included) {
      if (!d.offeredPartName.trim()) {
        errs[`name_${d.requestItemId}`] = 'اسم القطعة المعروضة مطلوب';
      }
      const price = Number(d.unitPriceYer);
      if (!Number.isFinite(price) || price <= 0) {
        errs[`price_${d.requestItemId}`] = 'أدخل سعراً صحيحاً أكبر من 0 ر.ي';
      }
      if (
        (d.partCondition === 'used_salvage' ||
          d.partCondition === 'remanufactured') &&
        d.photos.length < 2
      ) {
        errs[`photos_${d.requestItemId}`] =
          'القطع التشليح والمجددة تتطلب إرفاق صورتين فعليتين على الأقل من المستودع';
      }
    }

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.error(errs.global || 'يرجى استكمال الحقول الناقصة في التسعيرة');
      return;
    }

    setIsConfirmModalOpen(true);
  };

  /** الإرسال الفعلي للعرض إلى الخادم *دم */
  const handleConfirmSubmitQuote = async () => {
    if (!store?.id || !selectedRfq) return;
    const included = itemDrafts.filter((d) => d.included);

    try {
      setIsSubmittingQuote(true);
      const created = await SellerRfqService.submitSellerQuote({
        requestId: selectedRfq.request.id,
        storeId: store.id,
        totalRequestedItemsCount: selectedRfq.items.length,
        allowPartialAcceptance,
        deliveryMethod,
        deliveryFeeYer:
          deliveryMethod === 'store_pickup'
            ? 0
            : Math.max(0, Number(deliveryFeeYer || 0)),
        deliveryTimeHours: Math.max(1, Number(deliveryTimeHours || 2)),
        validityHours,
        storeNotes,
        items: included.map((d) => ({
          requestItemId: d.requestItemId,
          inventoryId: d.inventoryId,
          masterPartId: d.masterPartId,
          offeredPartName: d.offeredPartName,
          oemNumber: d.oemNumber || null,
          offeredQty: d.offeredQty,
          unitPriceYer: Number(d.unitPriceYer),
          qualityGrade: d.qualityGrade,
          partCondition: d.partCondition,
          warrantyDays: d.warrantyDays,
          prepHours: d.prepHours,
          sellerNotes: d.sellerNotes || null,
          photos: d.photos,
        })),
      });

      // تحديث إغلاق نافذة التسعير ونافذة التأكيد هنا
      setIsConfirmModalOpen(false);
      setIsPricingModalOpen(false);
      toast.success(
        `تم إرسال عرض السعر ${created.quote_number} للمشتري بنجاح`
      );
      setActiveTab('quoted');
      await loadData(true);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'فشل إرسال عرض السعر للخادم'
      );
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  /** تأكيد إهمال الطلب وحذفه نهائياً من قاعدة البيانات */
  const handleConfirmIgnoreAndDelete = async () => {
    if (!selectedRfq) return;
    const targetId = selectedRfq.request.id;
    const targetCode = selectedRfq.request.request_code;

    try {
      setIsDeletingRequest(true);
      await SellerRfqService.deletePartRequestPermanently(selectedRfq);

      setInbox((prev) =>
        prev.filter((entry) => String(entry.request.id) !== String(targetId))
      );
      setIsIgnoreModalOpen(false);
      toast.success(
        `تم حذف الطلب ${targetCode} نهائياً من قاعدة البيانات ولن يظهر لك مرة أخرى`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'تعذر حذف الطلب من قاعدة البيانات'
      );
    } finally {
      setIsDeletingRequest(false);
    }
  };

  
  /** سحب عرض مقدم قبل الترسية */
  const handleWithdrawMyQuote = async () => {
    if (!selectedRfq?.myQuote) return;
    try {
      setIsWithdrawing(true);
      await SellerRfqService.withdrawSellerQuote(selectedRfq.myQuote);
      toast.success('تم سحب عرض السعر بنجاح، يمكنك الآن إعادة التسعير');
      setActiveTab('open');
      await loadData(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر سحب العرض');
    } finally {
      setIsWithdrawing(false);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setBuyerTypeFilter('all');
    setCityFilter('all');
    setUrgentOnly(false);
  };

  return {
    store,
    isLoading,
    isRefreshing,
    loadData,
    kpiStats,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    buyerTypeFilter,
    setBuyerTypeFilter,
    cityFilter,
    setCityFilter,
    urgentOnly,
    setUrgentOnly,
    resetFilters,
    filteredInbox,
    selectedRfq,
    setSelectedRfqId,
    inventoryList,
    itemDrafts,
    updateItemDraft,
    applyInventoryToDraft,
    addPhotosToItemDraft,
    removePhotoFromItemDraft,
    deliveryMethod,
    setDeliveryMethod,
    deliveryFeeYer,
    setDeliveryFeeYer,
    deliveryTimeHours,
    setDeliveryTimeHours,
    validityHours,
    setValidityHours,
    allowPartialAcceptance,
    setAllowPartialAcceptance,
    storeNotes,
    setStoreNotes,
    pricingSummary,
    formErrors,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    isSubmittingQuote,
    isWithdrawing,
    handleValidateAndOpenConfirm,
    handleConfirmSubmitQuote,
    handleWithdrawMyQuote,
    isIgnoreModalOpen,
    setIsIgnoreModalOpen,
    isDeletingRequest,
    handleConfirmIgnoreAndDelete,
    isPricingModalOpen,
    setIsPricingModalOpen,
  };
}