'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, AlertCircle } from 'lucide-react';
import { PaymentReceiptHub } from '../../../../features/checkout/components/PaymentReceiptHub';
import { PaymentCheckoutService } from '../../../../features/checkout/services/checkoutExecution.service';
import { CompletePaymentBundle } from '../../../../features/checkout/types';

export default function PaymentRequestTrackingPage() {
  const params = useParams();
  const requestId = String(params?.requestId ?? '');
  const [bundle, setBundle] = useState<CompletePaymentBundle | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!requestId) return;
    PaymentCheckoutService.getPaymentBundleByRequestId(requestId)
      .then(setBundle)
      .finally(() => setIsLoading(false));
  }, [requestId]);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#0057FF]" />
        <span className="text-sm font-black">
          جاري تحميل تفاصيل مطالبة الدفع والسندات...
        </span>
      </div>
    );
  }

  if (!bundle) {
    return (
      <div
        dir="rtl"
        className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-center px-4"
      >
        <AlertCircle className="w-12 h-12 text-rose-500" />
        <h1 className="text-lg font-black text-slate-900">
          لم يتم العثور على مطالبة الدفع المطلوبة
        </h1>
        <Link
          href="/orders"
          className="px-5 py-2.5 rounded-xl bg-[#0057FF] text-white text-xs font-black"
        >
          العودة إلى طلباتي
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] py-6 px-4">
      <PaymentReceiptHub initialBundle={bundle} />
    </main>
  );
}