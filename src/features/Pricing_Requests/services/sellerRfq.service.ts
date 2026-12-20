import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import {
  EnrichedSellerQuote,
  EnrichedSellerQuoteItem,
  PartRequestImageRecord,
  PartRequestItemRecord,
  PartRequestRecord,
  QuotePartCondition,
  QuoteQualityGrade,
  SellerIncomingRfq,
  SellerInventorySuggestion,
  SellerQuoteImageRecord,
  SellerQuoteItemRecord,
  SellerQuoteRecord,
  SubmitSellerQuoteInput,
} from '../types';

const EP = API_ENDPOINTS as Record<string, string>;
const ROUTES = {
  partRequests: EP.partRequests || '/part_requests',
  partRequestItems: EP.partRequestItems || '/part_request_items',
  partRequestImages: EP.partRequestImages || '/part_request_images',
  sellerQuotes: EP.sellerQuotes || '/seller_quotes',
  sellerQuoteItems: EP.sellerQuoteItems || '/seller_quote_items',
  sellerQuoteImages: EP.sellerQuoteImages || '/seller_quote_images',
  inventory: EP.inventory || '/inventories',
};

/** ضغط صور القطع الفعلية إلى WebP قبل حفظها في seller_quote_images */
export async function compressSellerPhotoToWebP(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 800;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.72));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('فشل قراءة ملف الصورة'));
    reader.readAsDataURL(file);
  });
}

export const SellerRfqService = {
  /** 1. جلب جميع الطلبات المخصصة + بنودها + صورها + عروض هذا المتجر فقط (سرية العروض العمياء) */
  async getSellerRfqInbox(
    storeId: string | number
  ): Promise<SellerIncomingRfq[]> {
    const [
      requests,
      reqItems,
      reqImages,
      allQuotes,
      allQuoteItems,
      allQuoteImages,
    ] = await Promise.all([
      apiRequest<PartRequestRecord[]>(ROUTES.partRequests).catch(() => []),
      apiRequest<PartRequestItemRecord[]>(ROUTES.partRequestItems).catch(() => []),
      apiRequest<PartRequestImageRecord[]>(ROUTES.partRequestImages).catch(() => []),
      apiRequest<SellerQuoteRecord[]>(ROUTES.sellerQuotes).catch(() => []),
      apiRequest<SellerQuoteItemRecord[]>(ROUTES.sellerQuoteItems).catch(() => []),
      apiRequest<SellerQuoteImageRecord[]>(ROUTES.sellerQuoteImages).catch(() => []),
    ]);

    const safeRequests = Array.isArray(requests) ? requests : [];
    const safeItems = Array.isArray(reqItems) ? reqItems : [];
    const safeImages = Array.isArray(reqImages) ? reqImages : [];
    const safeQuotes = Array.isArray(allQuotes) ? allQuotes : [];
    const safeQuoteItems = Array.isArray(allQuoteItems) ? allQuoteItems : [];
    const safeQuoteImages = Array.isArray(allQuoteImages) ? allQuoteImages : [];

    // فهرسة O(1) لكل الجداول المرتبطة
    const itemsByReq = new Map<string, PartRequestItemRecord[]>();
    for (const it of safeItems) {
      const k = String(it.request_id);
      const list = itemsByReq.get(k);
      if (list) list.push(it);
      else itemsByReq.set(k, [it]);
    }

    const imagesByReq = new Map<string, PartRequestImageRecord[]>();
    for (const img of safeImages) {
      const k = String(img.request_id);
      const list = imagesByReq.get(k);
      if (list) list.push(img);
      else imagesByReq.set(k, [img]);
    }

    const quoteImagesByItem = new Map<string, SellerQuoteImageRecord[]>();
    for (const qImg of safeQuoteImages) {
      const k = String(qImg.quote_item_id);
      const list = quoteImagesByItem.get(k);
      if (list) list.push(qImg);
      else quoteImagesByItem.set(k, [qImg]);
    }

    const quoteItemsByQuote = new Map<string, EnrichedSellerQuoteItem[]>();
    for (const qi of safeQuoteItems) {
      const k = String(qi.quote_id);
      const enriched: EnrichedSellerQuoteItem = {
        ...qi,
        images: quoteImagesByItem.get(String(qi.id)) ?? [],
      };
      const list = quoteItemsByQuote.get(k);
      if (list) list.push(enriched);
      else quoteItemsByQuote.set(k, [enriched]);
    }

    // تطبيق العروض العمياء: نعدّ إجمالي العروض فقط، ونُرجع تفاصيل عرض هذا المتجر وحده
    const quotesCountByReq = new Map<string, number>();
    const myQuoteByReq = new Map<string, EnrichedSellerQuote>();

    for (const q of safeQuotes) {
      const rk = String(q.request_id);
      quotesCountByReq.set(rk, (quotesCountByReq.get(rk) ?? 0) + 1);

      if (String(q.store_id) === String(storeId)) {
        myQuoteByReq.set(rk, {
          ...q,
          items: quoteItemsByQuote.get(String(q.id)) ?? [],
        });
      }
    }

    const nowMs = Date.now();

    return safeRequests
      .map((req) => {
        const expMs = new Date(req.expires_at).getTime();
        const isExpired =
          req.status === 'expired' ||
          (!Number.isNaN(expMs) && expMs < nowMs && req.status !== 'awarded');

        return {
          request: req,
          items: itemsByReq.get(String(req.id)) ?? [],
          images: imagesByReq.get(String(req.id)) ?? [],
          myQuote: myQuoteByReq.get(String(req.id)) ?? null,
          totalQuotesCount: quotesCountByReq.get(String(req.id)) ?? 0,
          isExpired,
          isWorkshopRequest: req.workshop_id != null,
        };
      })
      .sort((a, b) => {
        // أولوية العرض: المستعجل المفتوح أولاً، ثم الأحدث
        const aOpen = !a.myQuote && !a.isExpired && a.request.status !== 'cancelled';
        const bOpen = !b.myQuote && !b.isExpired && b.request.status !== 'cancelled';
        if (aOpen && !bOpen) return -1;
        if (!aOpen && bOpen) return 1;
        if (aOpen && bOpen) {
          if (a.request.urgency_level === 'urgent' && b.request.urgency_level !== 'urgent') return -1;
          if (b.request.urgency_level === 'urgent' && a.request.urgency_level !== 'urgent') return 1;
        }
        return (
          new Date(b.request.created_at).getTime() -
          new Date(a.request.created_at).getTime()
        );
      });
  },

  /** 2. جلب أصناف مخزون التاجر للسحب السريع أثناء التسعير */
  async getStoreInventorySuggestions(): Promise<SellerInventorySuggestion[]> {
    const raw = await apiRequest<any[]>(ROUTES.inventory).catch(() => []);
    if (!Array.isArray(raw)) return [];

    return raw
      .filter((r) => r?.inventory && Number(r.inventory.available_qty ?? 0) > 0)
      .map((r) => ({
        id: r.id,
        nameAr:
          r.catalog?.name_ar ||
          r.inventory?.manufacturer_name ||
          `صنف #${r.id}`,
        oemNumber:
          r.inventory?.displayed_part_number || r.inventory?.merchant_sku || '',
        sellingPriceYer: Number(r.inventory?.selling_price_yer ?? 0),
        b2bPriceYer:
          r.inventory?.b2b_price_yer != null
            ? Number(r.inventory.b2b_price_yer)
            : null,
        availableQty: Number(r.inventory?.available_qty ?? 0),
        condition: (r.inventory?.part_condition as QuotePartCondition) || 'new',
        qualityGrade:
          (r.inventory?.quality_grade as QuoteQualityGrade) || 'OES_Genuine',
        warrantyDays: Number(r.inventory?.warranty_days ?? 90),
        prepHours: Number(r.inventory?.preparation_time_hours ?? 2),
      }));
  },

  /** 3. تقديم عرض سعر جديد من التاجر (seller_quotes + seller_quote_items + seller_quote_images) */
  async submitSellerQuote(
    input: SubmitSellerQuoteInput
  ): Promise<SellerQuoteRecord> {
    // حماية UNIQUE(request_id, store_id): التحقق من عدم وجود عرض مسبق لنفس المتجر
    const existing = await apiRequest<SellerQuoteRecord[]>(
      `${ROUTES.sellerQuotes}?request_id=${encodeURIComponent(
        String(input.requestId)
      )}&store_id=${encodeURIComponent(String(input.storeId))}`
    ).catch(() => []);

    if (Array.isArray(existing) && existing.length > 0) {
      throw new Error('لقد قمت بتقديم عرض سعر مسبقاً على هذا الطلب');
    }

    const now = new Date().toISOString();
    const expiresAt = new Date(
      Date.now() + Math.max(6, input.validityHours) * 3600 * 1000
    ).toISOString();

    const quoteNumber = `QT-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const totalOfferedPrice = input.items.reduce(
      (sum, it) => sum + it.unitPriceYer * it.offeredQty,
      0
    );

    const isCompleteQuote =
      input.items.length >= input.totalRequestedItemsCount;

    const createdQuote = await apiRequest<SellerQuoteRecord>(
      ROUTES.sellerQuotes,
      {
        method: 'POST',
        body: JSON.stringify({
          quote_number: quoteNumber,
          request_id: input.requestId,
          store_id: input.storeId,
          is_complete_quote: isCompleteQuote,
          allow_partial_acceptance:
            input.items.length > 1 ? input.allowPartialAcceptance : false,
          total_offered_price_yer: totalOfferedPrice,
          delivery_method: input.deliveryMethod,
          delivery_fee_yer:
            input.deliveryMethod === 'store_pickup' ? 0 : input.deliveryFeeYer,
          delivery_time_hours: input.deliveryTimeHours,
          store_notes: input.storeNotes.trim() || null,
          status: 'submitted',
          expires_at: expiresAt,
          created_at: now,
          updated_at: now,
        }),
      }
    );

    await Promise.all(
      input.items.map(async (it) => {
        const createdQuoteItem = await apiRequest<SellerQuoteItemRecord>(
          ROUTES.sellerQuoteItems,
          {
            method: 'POST',
            body: JSON.stringify({
              quote_id: createdQuote.id,
              request_item_id: it.requestItemId,
              inventory_id: it.inventoryId,
              master_part_id: it.masterPartId,
              part_manufacturer_id: null,
              offered_part_name: it.offeredPartName.trim(),
              oem_number: it.oemNumber?.trim() || null,
              offered_qty: Math.max(1, it.offeredQty),
              unit_price_yer: it.unitPriceYer,
              quality_grade: it.qualityGrade,
              part_condition: it.partCondition,
              warranty_days: it.warrantyDays,
              preparation_time_hours: it.prepHours,
              seller_notes: it.sellerNotes?.trim() || null,
              status: 'offered',
            }),
          }
        );

        if (it.photos.length > 0) {
          await Promise.all(
            it.photos.map((photo) =>
              apiRequest(ROUTES.sellerQuoteImages, {
                method: 'POST',
                body: JSON.stringify({
                  quote_item_id: createdQuoteItem.id,
                  image_type: photo.imageType,
                  image_url: photo.dataUrl,
                  created_at: now,
                }),
              })
            )
          );
        }
      })
    );

    // تحديث حالة الطلب الرئيسي إلى quotes_received إن كان ما يزال في routing
    await apiRequest(`${ROUTES.partRequests}/${input.requestId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        status: 'quotes_received',
        updated_at: now,
      }),
    }).catch(() => null);

    return createdQuote;
  },
/** 5. إهمال وحذف الطلب نهائياً من قاعدة البيانات (الصور + البنود + الطلب الرئيسي) */
  async deletePartRequestPermanently(rfq: SellerIncomingRfq): Promise<void> {
    await Promise.all([
      ...rfq.images.map((img) =>
        apiRequest(`${ROUTES.partRequestImages}/${img.id}`, {
          method: 'DELETE',
        }).catch(() => null)
      ),
      ...rfq.items.map((item) =>
        apiRequest(`${ROUTES.partRequestItems}/${item.id}`, {
          method: 'DELETE',
        }).catch(() => null)
      ),
    ]);

    await apiRequest(`${ROUTES.partRequests}/${rfq.request.id}`, {
      method: 'DELETE',
    });
  },
  /** 4. سحب عرض سعر مقدم قبل الترسية */
  async withdrawSellerQuote(quote: EnrichedSellerQuote): Promise<void> {
    if (quote.status === 'awarded' || quote.status === 'partially_awarded') {
      throw new Error('لا يمكن سحب عرض تمت ترسيته بالفعل');
    }

    await Promise.all(
      quote.items.map(async (qi) => {
        await Promise.all(
          qi.images.map((img) =>
            apiRequest(`${ROUTES.sellerQuoteImages}/${img.id}`, {
              method: 'DELETE',
            }).catch(() => null)
          )
        );
        await apiRequest(`${ROUTES.sellerQuoteItems}/${qi.id}`, {
          method: 'DELETE',
        }).catch(() => null);
      })
    );

    await apiRequest(`${ROUTES.sellerQuotes}/${quote.id}`, {
      method: 'DELETE',
    });
  },
};