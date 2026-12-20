'use client';

import React from 'react';
import { CheckCheck } from 'lucide-react';

interface NotificationHeaderProps {
  unreadCount: number;
  onMarkAllAsRead: () => void;
}

export const NotificationHeader = ({ unreadCount, onMarkAllAsRead }: NotificationHeaderProps) => {
  return (
    <div className="p-6 border-b border-slate-100 bg-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            الإشعارات والتنبيهات الفورية للمتجر
            {unreadCount > 0 && (
              <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                ({unreadCount} غير مقروءة)
              </span>
            )}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            تابع وصول طلبات التسعير، مراحل تجهيز طلباتك، ونواقص المستودع في مكان واحد.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-bold text-emerald-700">إشعارات رسائل SMS للعروض: مفعلة</span>
          </div>
          <button 
            onClick={onMarkAllAsRead}
            className="flex items-center gap-1.5 text-sm font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            تعيين الكل كمقروء
          </button>
        </div>
      </div>
    </div>
  );
};