'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Printer,
  Check,
  CheckCircle2,
  XCircle,
  Truck,
  Store,
  Car,
  Phone,
  MapPin,
  Paperclip,
  Clock,
  ShieldCheck,
  RefreshCw,
  Maximize2,
  X,
  User,
} from 'lucide-react';
import {
  CONDITION_LABELS,
  DELIVERY_DRIVERS,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_META,
  formatYER,
  isOrderFitmentVerified,
  type OrderRecord,
  type OrderStatus,
} from '../ordersMockData';

interface OrderDetailsWorkspaceProps {
  initialOrder: OrderRecord;
  autoPrint?: boolean;
}

const PROGRESS_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'pending', label: 'معلق' },
  { key: 'confirmed', label: 'مؤكد' },
  { key: 'processing', label: 'قيد التجهيز' },
  { key: 'ready_to_ship', label: 'جاهز للشحن' },
  { key: 'shipped', label: 'مشحون' },
  { key: 'delivered', label: 'تم التسليم' },
];

export const OrderDetailsWorkspace = ({
  initialOrder,
  autoPrint = false,
}: OrderDetailsWorkspaceProps) => {
  const [order, setOrder] = useState<OrderRecord>(initialOrder);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<OrderStatus>(initialOrder.orderStatus);
  const [statusNote, setStatusNote] = useState('');
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    if (autoPrint && typeof window !== 'undefined') {
      const timer = setTimeout(() => window.print(), 350);
      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  const showNotice = (msg: string) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 3200);
  };

  const currentStepIndex = PROGRESS_STEPS.findIndex(
    (s) => s.key === order.orderStatus
  );
  const statusMeta = ORDER_STATUS_META[order.orderStatus];
  const payMeta = PAYMENT_STATUS_META[order.paymentStatus];
  const allFitmentVerified = isOrderFitmentVerified(order);
  const selectedDriver = DELIVERY_DRIVERS.find(
    (d) => d.id === order.assignedDriverId
  );

  // تأكيد/إلغاء تأكيد التوافق لقطعة داخل الطلب
  const toggleItemFitment = (itemId: string) => {
    setOrder((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              isFitmentVerified: !item.isFitmentVerified,
              fitmentNotes: !item.isFitmentVerified
                ? item.fitmentNotes || 'تمت المطابقة مع بيانات سيارة العميل.'
                : item.fitmentNotes,
            }
          : item
      ),
    }));
    showNotice('تم تحديث حالة فحص التوافق للقطعة');
  };

  const updateItemFitmentNote = (itemId: string, note: string) => {
    setOrder((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId ? { ...item, fitmentNotes: note } : item
      ),
    }));
  };

  // تحديث حالة الطلب وتوثيقها في order_status_logs
  const applyStatusUpdate = (targetStatus: OrderStatus, noteText: string) => {
    const prevStatus = order.orderStatus;
    const nowLabel = 'الآن';
    setOrder((prev) => ({
      ...prev,
      orderStatus: targetStatus,
      statusLogs: [
        ...prev.statusLogs,
        {
          id: `log-${Date.now()}`,
          previousStatus: prevStatus,
          newStatus: targetStatus,
          changedByName: 'سياف محمد',
          notes: noteText || `تم تغيير الحالة إلى ${ORDER_STATUS_META[targetStatus].label}`,
          createdAt: nowLabel,
        },
      ],
    }));
    setStatusModalOpen(false);
    setStatusNote('');
    showNotice(`تم تحديث حالة الطلب إلى «${ORDER_STATUS_META[targetStatus].label}»`);
  };

  // اعتماد / رفض الدفع وإيصال التحويل
  const handleVerifyPayment = (approve: boolean) => {
    setOrder((prev) => ({
      ...prev,
      paymentStatus: approve ? 'paid' : 'failed',
      payment: {
        ...prev.payment,
        paymentStatus: approve ? 'verified' : 'failed',
        verifiedByName: 'سياف محمد',
        verifiedAt: 'الآن',
      },
      statusLogs: [
        ...prev.statusLogs,
        {
          id: `log-pay-${Date.now()}`,
          previousStatus: prev.orderStatus,
          newStatus: prev.orderStatus,
          changedByName: 'سياف محمد',
          notes: approve
            ? `تم اعتماد إيصال التحويل المرجعي (${prev.payment.paymentReference}).`
            : `تم رفض إيصال التحويل المرجعي (${prev.payment.paymentReference}).`,
          createdAt: 'الآن',
        },
      ],
    }));
    setReceiptModalOpen(false);
    showNotice(approve ? 'تم اعتماد الدفع بنجاح' : 'تم رفض إيصال التحويل');
  };

  // تعيين مندوب التوصيل
  const handleAssignDriver = (driverId: string) => {
    const driver = DELIVERY_DRIVERS.find((d) => d.id === driverId);
    setOrder((prev) => ({
      ...prev,
      assignedDriverId: driverId || null,
      statusLogs: [
        ...prev.statusLogs,
        {
          id: `log-drv-${Date.now()}`,
          previousStatus: prev.orderStatus,
          newStatus: prev.orderStatus,
          changedByName: 'سياف محمد',
          notes: driver
            ? `تم إسناد التوصيل إلى المندوب: ${driver.name}.`
            : 'تم إلغاء تعيين مندوب التوصيل.',
          createdAt: 'الآن',
        },
      ],
    }));
    showNotice(
      driver ? `تم إسناد الطلب للمندوب ${driver.name}` : 'تم إلغاء إسناد المندوب'
    );
  };

  return (
    <div className="space-y-5">
      {/* رسالة إشعار عائمة */}
      {feedbackMessage && (
        <div className="print:hidden fixed top-5 left-1/2 -translate-x-1/2 z-[100] px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-[12.5px] font-bold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* 1. رأس الطلب وأزرار الإجراءات */}
      <header className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-4 sm:p-5 print:border-none print:shadow-none print:p-0">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3">
            <Link
              href="/dashboard/orders"
              className="print:hidden w-10 h-10 rounded-xl bg-[#F4F8F6] border border-[#DCEAE3] text-[#0F6D56] hover:bg-[#E6F5EE] flex items-center justify-center shrink-0 transition-colors"
              aria-label="العودة للطلبات"
            >
              <ArrowRight className="w-5 h-5" />
            </Link>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[20px] sm:text-[22px] font-black text-[#0F172A]">
                  تفاصيل الطلب {order.orderNumber}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`}
                  />
                  {statusMeta.label}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${payMeta.badgeClass}`}
                >
                  {payMeta.label}
                </span>
              </div>
              <p className="text-[12px] text-slate-400 font-medium mt-1">
                تاريخ الإنشاء: {order.placedAt} • القناة:{' '}
                {order.source === 'storefront'
                  ? 'المتجر الإلكتروني'
                  : order.source === 'pos'
                  ? 'نقطة البيع بالمحل'
                  : order.source === 'phone_whatsapp'
                  ? 'طلب هاتف / واتساب'
                  : 'طلب خارجي'}
              </p>
            </div>
          </div>

          <div className="print:hidden flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-[12px] font-bold transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الفاتورة</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setNextStatus(order.orderStatus);
                setStatusModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F4F8F6] border border-[#C7E4D8] text-[#0F6D56] hover:bg-[#E6F5EE] text-[12px] font-bold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>تحديث الحالة</span>
            </button>

            <button
              type="button"
              disabled={order.orderStatus === 'ready_to_ship' || order.orderStatus === 'delivered'}
              onClick={() =>
                applyStatusUpdate(
                  'ready_to_ship',
                  allFitmentVerified
                    ? 'تم اعتماد التوافق والطلب جاهز للشحن والتسليم.'
                    : 'تم تحويل الطلب إلى جاهز للشحن.'
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-l from-[#127A60] to-[#0C5A47] hover:from-[#148A6D] hover:to-[#0E6852] disabled:opacity-50 text-white text-[12px] font-bold shadow-md shadow-[#0F6D56]/20 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>اعتماد وجاهز للشحن</span>
            </button>
          </div>
        </div>

        {/* 2. شريط التتبع المرئي (Progress Stepper) */}
        <div className="print:hidden mt-5 pt-5 border-t border-slate-100 overflow-x-auto pb-1">
          <div className="flex items-center min-w-[580px] justify-between relative">
            {PROGRESS_STEPS.map((step, idx) => {
              const isCompleted = currentStepIndex >= idx && currentStepIndex !== -1;
              const isCurrent = order.orderStatus === step.key;

              return (
                <div
                  key={step.key}
                  className="flex-1 flex flex-col items-center relative"
                >
                  {idx < PROGRESS_STEPS.length - 1 && (
                    <div
                      className={`absolute top-4 right-1/2 w-full h-[3px] -z-0 ${
                        currentStepIndex > idx ? 'bg-[#0F6D56]' : 'bg-slate-200'
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-black transition-all ${
                      isCompleted
                        ? 'bg-[#0F6D56] text-white ring-4 ring-[#E6F5EE]'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4" strokeWidth={3} />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span
                    className={`mt-2 text-[11px] font-bold whitespace-nowrap ${
                      isCurrent
                        ? 'text-[#0F6D56]'
                        : isCompleted
                        ? 'text-[#0F172A]'
                        : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </header>

      {/* 3. التقسيم الرئيسي: عمود أيمن (65% -> 8 أعمدة) + عمود أيسر (35% -> 4 أعمدة) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 print:block print:space-y-5">
        {/* العمود الأيمن: القطع المطلوبة والتوافق + سجل الحالات */}
        <div className="xl:col-span-8 space-y-5">
          {/* بطاقة القطع وفحص التوافق */}
          <section className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden print:border-slate-300 print:shadow-none">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0F6D56]" />
                <h2 className="text-[15.5px] font-black text-[#0F172A]">
                  القطع المطلوبة وفحص التوافق مع السيارة
                </h2>
              </div>

              {allFitmentVerified ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6F5EE] text-[#0D6B54] border border-[#C7E4D8]">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  جميع القطع متوافقة ومؤكدة
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80">
                  <RefreshCw className="w-3 h-3" />
                  توجد قطع بانتظار تأكيد التوافق
                </span>
              )}
            </div>

            <div className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <div key={item.id} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#F4F8F6] border border-[#DCEAE3] text-[#0F6D56] flex items-center justify-center shrink-0 text-[11px] font-black">
                        OEM
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[14px] font-bold text-[#0F172A]">
                          {item.productNameSnapshot}
                        </p>
                        <p className="text-[11.5px] text-slate-500 font-semibold">
                          OEM: <span className="text-slate-700">{item.partNumberSnapshot}</span>{' '}
                          • SKU: {item.skuSnapshot} • {item.shelfLocation}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10.5px] font-bold">
                            {CONDITION_LABELS[item.conditionSnapshot]}
                          </span>
                          {item.warrantyDaysSnapshot > 0 && (
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10.5px] font-bold">
                              ضمان {item.warrantyDaysSnapshot} يوم
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                      <p className="text-[14px] font-black text-[#0F172A]">
                        {formatYER(item.lineTotalYer)}
                      </p>
                      <p className="text-[11.5px] text-slate-500 font-semibold">
                        {item.quantity} × {formatYER(item.unitPriceYer)}
                      </p>
                    </div>
                  </div>

                  {/* شريط تأكيد التوافق والملاحظات */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 bg-[#F8FAFB] rounded-xl p-3 border border-slate-200/60">
                    <button
                      type="button"
                      onClick={() => toggleItemFitment(item.id)}
                      className={`print:hidden inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
                        item.isFitmentVerified
                          ? 'bg-[#E6F5EE] text-[#0D6B54] border-[#C7E4D8]'
                          : 'bg-white text-amber-700 border-amber-300 hover:bg-amber-50'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      <span>
                        {item.isFitmentVerified
                          ? 'تم التحقق من التوافق'
                          : 'تأكيد التوافق الآن'}
                      </span>
                    </button>

                    <input
                      type="text"
                      value={item.fitmentNotes}
                      onChange={(e) =>
                        updateItemFitmentNote(item.id, e.target.value)
                      }
                      placeholder="ملاحظة فنية حول التوافق (مثال: متطابق مع رقم الشاصي / المحرك)..."
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[12px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#127A60]"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* ملخص المبالغ */}
            <div className="bg-[#FCFEFD] border-t border-slate-100 p-5 space-y-2 text-[13px]">
              <div className="flex items-center justify-between text-slate-600 font-semibold">
                <span>المجموع الفرعي للقطع</span>
                <span>{formatYER(order.subtotalYer)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600 font-semibold">
                <span>رسوم التوصيل</span>
                <span>
                  {order.deliveryFeeYer > 0
                    ? formatYER(order.deliveryFeeYer)
                    : 'مجاني (استلام من المحل)'}
                </span>
              </div>
              {order.discountAmountYer > 0 && (
                <div className="flex items-center justify-between text-rose-600 font-semibold">
                  <span>الخصم</span>
                  <span>- {formatYER(order.discountAmountYer)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-200 text-[16px] font-black text-[#0F172A]">
                <span>الإجمالي النهائي</span>
                <span className="text-[#0F6D56]">
                  {formatYER(order.grandTotalYer)}
                </span>
              </div>
            </div>
          </section>

          {/* سجل الحالات والملاحظات (Timeline) */}
          <section className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 print:hidden">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-[#0F6D56]" />
              <h2 className="text-[15.5px] font-black text-[#0F172A]">
                سجل الحالات والملاحظات (order_status_logs)
              </h2>
            </div>

            <div className="relative pr-6 space-y-4 before:content-[''] before:absolute before:right-[9px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
              {order.statusLogs.map((log) => (
                <div key={log.id} className="relative">
                  <span className="absolute -right-6 top-1.5 w-5 h-5 rounded-full bg-[#E6F5EE] border-2 border-[#0F6D56]" />
                  <div className="bg-[#F8FAFB] rounded-xl p-3.5 border border-slate-100 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                          ORDER_STATUS_META[log.newStatus].badgeClass
                        }`}
                      >
                        {ORDER_STATUS_META[log.newStatus].label}
                      </span>
                      <span className="text-[11px] text-slate-400 font-semibold">
                        {log.createdAt} • بواسطة {log.changedByName}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-slate-700 font-medium">
                      {log.notes}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* العمود الأيسر: العميل والمركبة + الدفع والإيصال + التوصيل والمندوب */}
        <div className="xl:col-span-4 space-y-5">
          {/* العميل والمركبة */}
          <section className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 space-y-4">
            <h2 className="text-[15px] font-black text-[#0F172A] flex items-center gap-2">
              <User className="w-4 h-4 text-[#0F6D56]" />
              بيانات العميل والمركبة
            </h2>

            <div className="space-y-2.5 text-[12.5px]">
              <p className="font-bold text-[#0F172A] text-[14px]">
                {order.customerName}
              </p>
              <p className="flex items-center gap-2 text-slate-600 font-semibold">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span dir="ltr">{order.customerPhone}</span>
              </p>
              <p className="flex items-start gap-2 text-slate-600 font-medium leading-relaxed">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  {order.shippingCity} - {order.shippingDistrict}
                  {order.shippingAddressLine && ` • ${order.shippingAddressLine}`}
                </span>
              </p>
            </div>

            {/* بطاقة السيارة البارزة */}
            <div className="rounded-xl bg-[#F4F8F6] border border-[#DCEAE3] p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-[#0F6D56] font-black text-[13px]">
                <Car className="w-4 h-4" />
                <span>{order.vehicleLabel}</span>
              </div>
              {order.vehicleEngine && (
                <p className="text-[11.5px] text-slate-600 font-semibold">
                  المحرك: {order.vehicleEngine}
                </p>
              )}
              {order.vehicleVin && (
                <p className="text-[11px] text-slate-500 font-bold tracking-wider">
                  VIN: <span dir="ltr">{order.vehicleVin}</span>
                </p>
              )}
            </div>

            {order.customerNotes && (
              <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-3 text-[12px] text-amber-800 font-medium">
                <span className="font-bold">ملاحظة العميل: </span>
                {order.customerNotes}
              </div>
            )}
          </section>

          {/* الدفع وإيصال التحويل */}
          <section className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-black text-[#0F172A]">
                الدفع وإيصال التحويل
              </h2>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${payMeta.badgeClass}`}
              >
                {payMeta.label}
              </span>
            </div>

            <div className="space-y-1.5 text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">الطريقة:</span>
                <span className="font-bold text-[#0F172A]">
                  {PAYMENT_METHOD_LABELS[order.payment.paymentMethod]}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">الجهة / المزوّد:</span>
                <span className="font-bold text-slate-700">
                  {order.payment.paymentProvider}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">المرجع:</span>
                <span className="font-extrabold text-[#0F172A]" dir="ltr">
                  {order.payment.paymentReference}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">المبلغ:</span>
                <span className="font-black text-[#0F6D56]">
                  {formatYER(order.payment.amountYer)}
                </span>
              </div>
            </div>

            {/* معاينة إيصال التحويل إن وجد */}
            {order.payment.hasReceiptImage && (
              <div className="print:hidden space-y-2.5">
                <button
                  type="button"
                  onClick={() => setReceiptModalOpen(true)}
                  className="w-full rounded-xl border border-dashed border-[#A7D8C5] bg-[#F5FAF7] hover:bg-[#E6F5EE] p-3.5 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-white border border-[#C7E4D8] text-[#0F6D56] flex items-center justify-center">
                      <Paperclip className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <p className="text-[12.5px] font-bold text-[#0F172A]">
                        عرض إيصال التحويل البنكي
                      </p>
                      <p className="text-[10.5px] text-slate-500">
                        أُرسل في {order.payment.submittedAt}
                      </p>
                    </div>
                  </div>
                  <Maximize2 className="w-4 h-4 text-[#0F6D56]" />
                </button>

                {order.payment.paymentStatus === 'submitted' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerifyPayment(true)}
                      className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#0F6D56] hover:bg-[#0B5341] text-white text-[12px] font-bold transition-colors cursor-pointer"
                    >
                      <Check className="w-4 h-4" strokeWidth={2.5} />
                      <span>اعتماد الدفع</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerifyPayment(false)}
                      className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-[12px] font-bold transition-colors cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>رفض</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* التوصيل وتعيين المندوب */}
          <section className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 space-y-3.5 print:hidden">
            <h2 className="text-[15px] font-black text-[#0F172A] flex items-center gap-2">
              {order.deliveryMethod === 'pickup' ? (
                <Store className="w-4 h-4 text-[#0F6D56]" />
              ) : (
                <Truck className="w-4 h-4 text-blue-600" />
              )}
              التوصيل وتعيين المندوب
            </h2>

            {order.deliveryMethod === 'pickup' ? (
              <div className="rounded-xl bg-[#F4F8F6] border border-[#DCEAE3] p-3 text-[12.5px] font-bold text-[#0F6D56]">
                استلام مباشر من المحل (الفرع الرئيسي - شارع تعز)
              </div>
            ) : (
              <div className="space-y-3">
                <select
                  value={order.assignedDriverId ?? ''}
                  onChange={(e) => handleAssignDriver(e.target.value)}
                  aria-label="تعيين مندوب التوصيل"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[12.5px] font-bold text-slate-700 focus:outline-none focus:border-[#127A60] focus:bg-white"
                >
                  <option value="">-- اختر مندوب التوصيل --</option>
                  {DELIVERY_DRIVERS.map((drv) => (
                    <option key={drv.id} value={drv.id}>
                      {drv.name} ({drv.area})
                    </option>
                  ))}
                </select>

                {selectedDriver && (
                  <div className="rounded-xl bg-[#F8FAFB] border border-slate-200/70 p-3 text-[12px] space-y-1">
                    <p className="font-bold text-[#0F172A]">
                      {selectedDriver.name}
                    </p>
                    <p className="text-slate-500 font-semibold" dir="ltr">
                      {selectedDriver.phone}
                    </p>
                    <p className="text-slate-500">
                      نطاق التغطية: {selectedDriver.area}
                    </p>
                  </div>
                )}

                <div className="flex justify-between text-[12px] pt-1">
                  <span className="text-slate-500 font-medium">تكلفة التوصيل</span>
                  <span className="font-black text-[#0F172A]">
                    {formatYER(order.deliveryFeeYer)}
                  </span>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* شريط إجراءات ثابت أسفل الجوال */}
      <div className="print:hidden md:hidden fixed bottom-16 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2.5 flex items-center gap-2 shadow-[0_-4px_16px_rgba(15,23,42,0.08)]">
        <button
          type="button"
          onClick={() => window.print()}
          className="px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold flex items-center gap-1"
        >
          <Printer className="w-4 h-4" />
          طباعة
        </button>
        <button
          type="button"
          onClick={() => {
            setNextStatus(order.orderStatus);
            setStatusModalOpen(true);
          }}
          className="flex-1 py-2 rounded-xl bg-[#0F6D56] text-white text-[12px] font-bold"
        >
          تحديث الحالة
        </button>
        {order.payment.hasReceiptImage && (
          <button
            type="button"
            onClick={() => setReceiptModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-[#E6F5EE] text-[#0D6B54] text-[12px] font-bold"
          >
            الإيصال
          </button>
        )}
      </div>

      {/* نافذة تحديث حالة الطلب */}
      {statusModalOpen && (
        <div
          className="fixed inset-0 z-[95] bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setStatusModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-black text-[#0F172A]">
                تحديث حالة الطلب {order.orderNumber}
              </h3>
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[12px] font-bold text-slate-600 mb-1.5">
                  الحالة الجديدة
                </label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[13px] font-bold text-slate-800 focus:outline-none focus:border-[#127A60]"
                >
                  {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {ORDER_STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-600 mb-1.5">
                  ملاحظة التغيير (تُسجّل في السجل)
                </label>
                <textarea
                  rows={3}
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="أدخل سبب أو تفاصيل تغيير الحالة..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[12.5px] text-slate-700 focus:outline-none focus:border-[#127A60]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-[12.5px] font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => applyStatusUpdate(nextStatus, statusNote)}
                className="px-4 py-2 rounded-xl bg-[#0F6D56] hover:bg-[#0B5341] text-white text-[12.5px] font-bold cursor-pointer"
              >
                حفظ الحالة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة معاينة إيصال التحويل بملء الشاشة */}
      {receiptModalOpen && (
        <div
          className="fixed inset-0 z-[95] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReceiptModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                معاينة إيصال التحويل البنكي
              </h3>
              <button
                type="button"
                onClick={() => setReceiptModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* تمثيل نظيف للإيصال حتى ربطه برابط الصورة من Django */}
            <div className="p-5 bg-[#F5F7F8]">
              <div className="rounded-xl bg-white border-2 border-dashed border-[#C7E4D8] p-6 space-y-3 text-center">
                <p className="text-[11px] font-bold text-[#0F6D56] uppercase tracking-wider">
                  إشعار تحويل بنكي (معاينة افتراضية)
                </p>
                <h4 className="text-[18px] font-black text-[#0F172A]">
                  {order.payment.paymentProvider}
                </h4>
                <p className="text-[28px] font-black text-[#0F6D56]">
                  {formatYER(order.payment.amountYer)}
                </p>
                <div className="text-[12px] text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <p>
                    <span className="font-bold">رقم المرجع:</span>{' '}
                    <span dir="ltr">{order.payment.paymentReference}</span>
                  </p>
                  <p>
                    <span className="font-bold">المحول:</span> {order.customerName}
                  </p>
                  <p>
                    <span className="font-bold">وقت الإرسال:</span>{' '}
                    {order.payment.submittedAt}
                  </p>
                  {order.payment.receiptNote && (
                    <p className="text-slate-500 pt-1">
                      {order.payment.receiptNote}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {order.payment.paymentStatus === 'submitted' && (
              <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleVerifyPayment(false)}
                  className="px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-[12.5px] font-bold cursor-pointer"
                >
                  رفض الإيصال
                </button>
                <button
                  type="button"
                  onClick={() => handleVerifyPayment(true)}
                  className="px-4 py-2 rounded-xl bg-[#0F6D56] text-white text-[12.5px] font-bold cursor-pointer"
                >
                  اعتماد الدفع
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};