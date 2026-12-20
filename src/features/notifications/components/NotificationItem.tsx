'use client';

import React from 'react';
import { MerchantNotification } from '../types';
import { FileText, Package, AlertTriangle, RefreshCcw, CircleDollarSign, BellRing, ArrowLeft } from 'lucide-react';

interface NotificationItemProps {
  notification: MerchantNotification;
}

export const NotificationItem = ({ notification: notif }: NotificationItemProps) => {
  
  // دالة تحديد الثيم البصري حسب نوع الإشعار
  const getConfig = () => {
    switch (notif.type) {
      case 'rfq': 
        return { color: 'border-orange-500', bgBadge: 'bg-orange-500', textBadge: 'text-white', btnHover: 'hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200', btnBg: 'bg-orange-500', icon: <FileText className="w-5 h-5 text-orange-500" /> };
      case 'order': 
        return { color: 'border-blue-600', bgBadge: 'bg-blue-600', textBadge: 'text-white', btnHover: 'hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200', btnBg: 'bg-blue-600', icon: <Package className="w-5 h-5 text-blue-600" /> };
      case 'inventory': 
        return { color: 'border-red-500', bgBadge: 'bg-red-500', textBadge: 'text-white', btnHover: 'hover:bg-red-50 hover:text-red-600 hover:border-red-200', btnBg: 'bg-white text-slate-700', icon: <AlertTriangle className="w-5 h-5 text-red-500" /> };
      case 'return': 
        return { color: 'border-purple-500', bgBadge: 'bg-purple-100', textBadge: 'text-purple-700', btnHover: 'hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200', btnBg: 'bg-white text-slate-700', icon: <RefreshCcw className="w-5 h-5 text-purple-600" /> };
      case 'financial': 
        return { color: 'border-emerald-500', bgBadge: 'bg-emerald-100', textBadge: 'text-emerald-700', btnHover: 'hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200', btnBg: 'bg-white text-slate-700', icon: <CircleDollarSign className="w-5 h-5 text-emerald-600" /> };
      default: 
        return { color: 'border-slate-400', bgBadge: 'bg-slate-100', textBadge: 'text-slate-700', btnHover: 'hover:bg-slate-50', btnBg: 'bg-white text-slate-700', icon: <BellRing className="w-5 h-5 text-slate-500" /> };
    }
  };

  const config = getConfig();

  return (
    <div 
      className={`group relative flex flex-col md:flex-row items-stretch bg-white rounded-xl border transition-all hover:shadow-md ${
        notif.isRead ? 'border-slate-200 opacity-80 hover:opacity-100' : 'border-slate-300 shadow-sm'
      }`}
    >
      {/* الشريط الجانبي الملون (يظهر فقط إذا كان غير مقروء) */}
      <div className={`absolute right-0 top-0 bottom-0 w-1.5 rounded-r-xl ${!notif.isRead ? config.color : 'bg-slate-200'}`} />

      {/* المحتوى الأيمن والأوسط */}
      <div className="flex-1 p-5 pr-8 flex items-start gap-4">
        <div className="mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100 shrink-0">
          {config.icon}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${config.bgBadge} ${config.textBadge}`}>
              {notif.statusText}
            </span>
            <h3 className={`text-sm ${!notif.isRead ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
              {notif.title}
            </h3>
          </div>
          
          <p className="text-[13px] font-medium text-slate-600 leading-relaxed mb-3">
            {notif.body}
          </p>
          
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            {/* أيقونة حالة زمنية اختيارية */}
            <span dir="ltr">{notif.time}</span>
          </div>
        </div>
      </div>

      {/* منطقة الزر الأيسر (Call to Action) */}
      <div className="w-full md:w-56 shrink-0 border-t md:border-t-0 md:border-r border-slate-100 bg-slate-50/30 flex items-center justify-center p-4 rounded-b-xl md:rounded-l-xl md:rounded-br-none">
        <button 
          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-all cursor-pointer ${
            notif.type === 'rfq' || notif.type === 'order' 
              ? `${config.btnBg} text-white hover:opacity-90` 
              : `bg-white border border-slate-200 ${config.btnHover}`
          }`}
        >
          {notif.actionText}
          <ArrowLeft className="w-4 h-4 opacity-70" />
        </button>
      </div>
    </div>
  );
};