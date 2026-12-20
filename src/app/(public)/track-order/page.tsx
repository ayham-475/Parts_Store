'use client';

import React, { useState } from 'react';
import {
  Search,
  Truck,
  CheckCircle2,
  Clock,
  Package,
  MapPin,
  AlertCircle,
  Store,
} from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';
import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import { sanitizeText } from '../../../lib/security/sanitize';

interface CustomerOrderRow {
  id: string | number;
  order_number: string;
  grand_total_yer: number;
  payment_method: string;
  delivery_method: string;
  recipient_name: string;
  primary_phone: string;
  governorate: string;
  district: string;
  nearest_landmark?: string;
  created_at: string;
}

interface VendorSubOrderRow {
  id: string | number;
  customer_order_id: string | number;
  store_name: string;
  sub_total_yer: number;
  shipping_fee_yer: number;
  vendor_status: string;
  tracking_number?: string;
}

const STATUS_LABELS: Record<string, { label: string; step: number }> = {
  awaiting_payment: { label: 'بانتظار تأكيد السداد', step: 1 },
  pending: { label: 'تم استلام الطلب ومراجعته', step: 1 },
  preparing: { label: 'قيد التجهيز والتغليف في المعرض', step: 2 },
  ready_for_pickup: { label: 'جاهز للتحميل والتركيب', step: 2 },
  shipped: { label: 'في الطريق مع فريق التوصيل والتركيب', step: 3 },
  delivered: { label: 'تم التوصيل والتركيب بنجاح', step: 4 },
  completed: { label: 'مكتمل ومعتمد', step: 4 },
  cancelled: { label: 'ملغى', step: 0 },
};

export default function TrackOrderPage() {
  const [orderQuery, setOrderQuery] = useState('RWQ-2026-100701');
  const [order, setOrder] = useState<CustomerOrderRow | null>(null);
  const [subOrders, setSubOrders] = useState<VendorSubOrderRow[]>([]);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeText(orderQuery).toUpperCase();
    if (!clean) return;

    setSearching(true);
    setNotFound(false);
    setOrder(null);
    setSubOrders([]);

    try {
      const orders = await apiRequest<CustomerOrderRow[]>(
        API_ENDPOINTS.customerOrders,
        { method: 'GET' }
      );
      const matched = (Array.isArray(orders) ? orders : []).find(
        (o) =>
          String(o.order_number).toUpperCase() === clean ||
          String(o.primary_phone || '').replace(/\D/g, '') === clean.replace(/\D/g, '')
      );

      if (!matched) {
        setNotFound(true);
        return;
      }

      setOrder(matched);
      const subs = await apiRequest<VendorSubOrderRow[]>(
        `${API_ENDPOINTS.vendorSubOrders}?customer_order_id=${encodeURIComponent(String(matched.id))}`,
        { method: 'GET' }
      );
      setSubOrders(Array.isArray(subs) ? subs : []);
    } catch {
      setNotFound(true);
    } finally {
      setSearching(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="rounded-3xl bg-[#141B29] text-white p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#FDE68A] text-xs font-extrabold">
            <Truck className="w-4 h-4" />
            <span>متابعة حالة الطلبات والشحن والتركيب</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">تتبع طلبك لحظة بلحظة</h1>
          <p className="text-xs sm:text-sm text-slate-300">
            أدخل رقم الطلب (مثال: RWQ-2026-100701) أو رقم الجوال المسجل في الفاتورة.
          </p>

          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                dir="ltr"
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
                placeholder="RWQ-2026-100701"
                className="w-full bg-white text-[#141B29] rounded-xl pr-10 pl-4 py-3 text-sm font-bold text-right focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-6 py-3 rounded-xl bg-[#C8922D] hover:bg-[#B07E22] text-[#141B29] font-black text-sm transition-colors cursor-pointer"
            >
              {searching ? 'جاري البحث...' : 'تتبع الآن'}
            </button>
          </form>
        </div>

        {notFound && (
          <div className="bg-white rounded-3xl border border-rose-200 p-8 text-center space-y-2">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h2 className="text-lg font-black text-[#141B29]">
              لم يتم العثور على طلب بهذا الرقم
            </h2>
            <p className="text-xs text-[#64748B]">
              تأكد من كتابة رقم الطلب بصيغته الصحيحة (مثل RWQ-2026-100701) أو تواصل مع خدمة العملاء.
            </p>
          </div>
        )}

        {order && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-[#E5DDD0] p-6 space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold text-[#64748B]">رقم الطلب</span>
                  <h2 className="text-xl font-black text-[#141B29] font-mono">
                    {order.order_number}
                  </h2>
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-[#64748B]">الإجمالي</span>
                  <p className="text-lg font-black text-[#0F766E]">
                    {Number(order.grand_total_yer || 0).toLocaleString('en-US')} ر.ي
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#4A5568]">
                <div className="p-3 rounded-2xl bg-[#FAF8F5] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#C8922D] shrink-0" />
                  <span>
                    العنوان: {order.governorate} - {order.district}
                    {order.nearest_landmark ? ` (${order.nearest_landmark})` : ''}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#FAF8F5] flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span>المستلم: {order.recipient_name}</span>
                </div>
              </div>
            </div>

            {subOrders.map((sub) => {
              const st = STATUS_LABELS[sub.vendor_status] || {
                label: sub.vendor_status,
                step: 1,
              };
              const milestones = [
                'استلام الطلب',
                'التجهيز والتغليف',
                'التوصيل والتركيب',
                'تم التسليم',
              ];
              return (
                <div
                  key={sub.id}
                  className="bg-white rounded-3xl border border-[#E5DDD0] p-6 space-y-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-[#C8922D]" />
                      <h3 className="font-black text-base text-[#141B29]">
                        {sub.store_name}
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#EEF6F4] text-[#0F766E] text-xs font-extrabold">
                      {st.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {milestones.map((m, idx) => {
                      const reached = st.step >= idx + 1;
                      return (
                        <div
                          key={m}
                          className={`p-3 rounded-2xl border text-center text-xs font-bold ${
                            reached
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}
                        >
                          <div className="flex justify-center mb-1">
                            {reached ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Clock className="w-4 h-4 text-slate-400" />
                            )}
                          </div>
                          <span>{m}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
