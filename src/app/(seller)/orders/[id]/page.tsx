    'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { ORDERS_MOCK_DATA } from '../../../../features/orders/ordersMockData';
import { OrderDetailsWorkspace } from '../../../../features/orders/components/OrderDetailsWorkspace';

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const rawId = decodeURIComponent(params?.id ?? '').replace('#', '').toUpperCase();
  const autoPrint = searchParams.get('print') === '1';

  const order = ORDERS_MOCK_DATA.find((o) => o.id.toUpperCase() === rawId);

  return (
    <div
      dir="rtl"
      className="min-h-full flex-1 bg-[#F5F7F8] flex flex-col pb-32 lg:pb-8 print:bg-white print:pb-0"
    >
      <main className="p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto print:p-4">
        {!order ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-4">
            <h1 className="text-[18px] font-black text-[#0F172A]">
              لم يتم العثور على الطلب المطلوب
            </h1>
            <p className="text-[13px] text-slate-500">
              قد يكون رقم الطلب غير صحيح أو غير موجود في البيانات الحالية.
            </p>
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F6D56] text-white text-[12.5px] font-bold"
            >
              <ArrowRight className="w-4 h-4" />
              العودة إلى قائمة الطلبات
            </Link>
          </div>
        ) : (
          <OrderDetailsWorkspace initialOrder={order} autoPrint={autoPrint} />
        )}
      </main>
    </div>
  );
}   