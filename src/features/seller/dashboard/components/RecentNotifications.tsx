'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ShoppingCart,
  AlertTriangle,
  BellOff,
} from 'lucide-react';

export interface DashboardNotificationItem {
  id: string;
  type: 'new_order' | 'delivered_order' | 'low_stock';
  title: string;
  timeText: string;
  isUnread?: boolean;
  href: string;
}

interface RecentNotificationsProps {
  notifications: DashboardNotificationItem[];
}

export const RecentNotifications = ({
  notifications,
}: RecentNotificationsProps) => {
  return (
    <div
      className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-2xs xl:h-[360px] flex flex-col"
      dir="rtl"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-[14px] sm:text-[15px] font-black text-[#0F172A]">
          أحدث الإشعارات والتنبيهات
        </h3>
        <Link
          href="/orders"
          className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1"
        >
          <span>عرض الكل</span>
          <ArrowLeft className="w-3 h-3" />
        </Link>
      </div>

      {notifications.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 p-4">
          <BellOff className="w-7 h-7 mb-2 text-slate-300" />
          <p className="text-xs font-black text-slate-600">
            لا توجد إشعارات جديدة حالياً
          </p>
          <p className="text-[11px] font-bold mt-1">
            ستظهر هنا تنبيهات الطلبات الجديدة ونواقص المخزون
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 no-scrollbar">
          {notifications.map((item) => {
            const isNewOrder = item.type === 'new_order';
            const isLowStock = item.type === 'low_stock';

            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-start gap-3 relative p-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors group"
              >
                {item.isUnread && (
                  <span
                    className={`absolute right-1.5 top-3.5 w-1.5 h-1.5 rounded-full ${
                      isLowStock ? 'bg-red-500' : 'bg-blue-600'
                    }`}
                  />
                )}

                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mr-2.5 ${
                    isNewOrder
                      ? 'bg-orange-100 text-orange-600'
                      : isLowStock
                      ? 'bg-red-100 text-red-600'
                      : 'bg-emerald-100 text-emerald-600'
                  }`}
                >
                  {isNewOrder ? (
                    <ShoppingCart className="w-4 h-4" />
                  ) : isLowStock ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                </div>

                <div className="pt-0.5 min-w-0 flex-1">
                  <p className="text-[12px] font-black text-slate-800 group-hover:text-[#0057FF] transition-colors leading-snug mb-1 line-clamp-2">
                    {item.title}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400">
                    {item.timeText}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};