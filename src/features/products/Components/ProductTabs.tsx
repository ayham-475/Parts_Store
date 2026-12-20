'use client';

import React, { useState } from 'react';
import { ProductDetails } from '../types';

const TABS = ['الوصف', 'المواصفات', 'التوافق', 'التقييمات'];

export default function ProductTabs({ product }: { product: ProductDetails }) {
  const [activeTab, setActiveTab] = useState('الوصف');

  return (
    <div dir="rtl" className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mt-6">
      
      {/* شريط التبويبات */}
      <div className="flex items-center justify-around border-b border-slate-100 px-6">
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative py-5 px-4 text-[16px] font-bold transition-colors ${
                isActive ? 'text-[#0EA5E9]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#0EA5E9] rounded-t-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* محتوى التبويب النشط */}
      <div className="p-8 text-right">
        {activeTab === 'الوصف' && (
          <div className="space-y-4 text-slate-600 font-semibold leading-relaxed">
            <p>{product.description}</p>
            <div className="pt-4 flex items-center justify-end gap-3 text-[14px]">
               <span className="text-[#0F172A] font-black" dir="ltr">{product.compatibility}</span>
               <span className="font-bold text-slate-500">التوافق المحلي:</span>
            </div>
          </div>
        )}
        
        {/* يمكن إضافة محتوى باقي التبويبات هنا مستقبلاً */}
        {activeTab !== 'الوصف' && (
          <div className="text-center text-slate-400 py-10 font-bold">
            سيتم إضافة محتوى {activeTab} قريباً.
          </div>
        )}
      </div>

    </div>
  );
}