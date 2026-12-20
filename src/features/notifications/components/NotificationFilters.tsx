'use client';

import React from 'react';
import { Search } from 'lucide-react';

export const TABS = [
  { id: 'all', label: 'الكل (12)' },
  { id: 'rfq', label: 'عروض الموردين (5)' }, // حسب الصورة
  { id: 'order', label: 'تجهيز الطلبات (3)' },
  { id: 'inventory', label: 'نواقص المستودع (2)' },
  { id: 'financial', label: 'المالية (2)' }
];

interface NotificationFiltersProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const NotificationFilters = ({ activeTab, setActiveTab, searchQuery, setSearchQuery }: NotificationFiltersProps) => {
  return (
    <div className="px-6 py-4 border-b border-slate-100 bg-white flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full md:w-auto pb-2 md:pb-0">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer ${
              activeTab === tab.id 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative w-full md:w-[320px] shrink-0">
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
        <input 
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="بحث برقم الطلب (#ORD / #REQ)..."
          className="w-full pl-4 pr-9 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow"
        />
      </div>
    </div>
  );
};