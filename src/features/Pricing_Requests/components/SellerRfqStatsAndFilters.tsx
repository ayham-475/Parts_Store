'use client';

import React from 'react';
import {
  AlertTriangle,
  Award,
  Clock,
  Flame,
  Inbox,
  Search,
  Send,
  Wallet,
  X,
} from 'lucide-react';
import { CITY_NAMES_MAP } from '../types';
import type {
  SellerRfqTabFilter,
  useSellerRfqConsole,
} from '../hooks/useSellerRfqConsole';

type ConsoleState = ReturnType<typeof useSellerRfqConsole>;

export const SellerRfqStatsAndFilters = ({ c }: { c: ConsoleState }) => {
  const { kpiStats, activeTab, setActiveTab } = c;

  const hasFilters =
    c.searchQuery.trim() !== '' ||
    c.buyerTypeFilter !== 'all' ||
    c.cityFilter !== 'all' ||
    c.urgentOnly;

  const cards: Array<{
    id: SellerRfqTabFilter;
    title: string;
    value: string | number;
    sub: string;
    icon: React.ReactNode;
    accent: string;
    activeBorder: string;
  }> = [
     {
      id: 'all',
      title: 'منتهية / مغلقة',
      value: kpiStats.totalCount ,
      sub: 'أرشيف الطلبات السابقة',
      icon: <Clock className="w-4 h-4" />,
      accent: 'bg-slate-100 text-slate-600',
      activeBorder: 'border-slate-500 ring-1 ring-slate-400/30',
    },
    {
      id: 'open',
      title: 'بانتظار تسعيرك',
      value: kpiStats.openCount,
      sub:
        kpiStats.urgentOpenCount > 0
          ? `منها ${kpiStats.urgentOpenCount} مستعجل`
          : 'جاهزة للمنافسة الآن',
      icon: <Inbox className="w-4 h-4" />,
      accent: 'bg-blue-50 text-[#0057FF]',
      activeBorder: 'border-[#0057FF] ring-1 ring-[#0057FF]/30',
    },
    {
      id: 'quoted',
      title: 'عروضي المقدّمة',
      value: kpiStats.quotedCount,
      sub: 'بانتظار قرار المشتري',
      icon: <Send className="w-4 h-4" />,
      accent: 'bg-amber-50 text-amber-600',
      activeBorder: 'border-amber-500 ring-1 ring-amber-400/30',
    },
    {
      id: 'awarded',
      title: 'عروض فائزة (مُرساة)',
      value: kpiStats.awardedCount,
      sub: 'تحوّلت لطلبات مؤكدة',
      icon: <Award className="w-4 h-4" />,
      accent: 'bg-emerald-50 text-emerald-600',
      activeBorder: 'border-emerald-500 ring-1 ring-emerald-400/30',
    },
    {
      id: 'closed',
      title: 'منتهية / مغلقة',
      value: Math.max(
        0,
        kpiStats.totalCount -
          kpiStats.openCount -
          kpiStats.quotedCount -
          kpiStats.awardedCount
      ),
      sub: 'أرشيف الطلبات السابقة',
      icon: <Clock className="w-4 h-4" />,
      accent: 'bg-slate-100 text-slate-600',
      activeBorder: 'border-slate-500 ring-1 ring-slate-400/30',
    },
   
  ];

  return (
    <div className="space-y-3.5" dir="rtl">
      {/* 1. بطاقات المؤشرات التفاعلية */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {cards.map((card) => {
          const isActive = activeTab === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveTab(card.id)}
              className={`bg-white rounded-2xl border p-3.5 text-right transition-all cursor-pointer flex flex-col justify-between gap-2 shadow-2xs hover:shadow-xs ${
                isActive ? card.activeBorder : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-600">
                  {card.title}
                </span>
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}
                >
                  {card.icon}
                </span>
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 leading-none">
                  {card.value}
                </p>
                <p className="text-[11px] font-bold text-slate-500 mt-1.5 truncate">
                  {card.sub}
                </p>
              </div>
            </button>
          );
        })}

       
      </div>

      {/* 2. شريط البحث والفلترة الفورية */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={c.searchQuery}
            onChange={(e) => c.setSearchQuery(e.target.value)}
            placeholder="ابحث برقم الطلب، VIN، السيارة، اسم القطعة أو OEM..."
            className="w-full h-10 pr-9 pl-8 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0057FF] outline-none transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
          {c.searchQuery && (
            <button
              type="button"
              onClick={() => c.setSearchQuery('')}
              className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center absolute left-2.5 top-2.5 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="نوع المشتري"
            value={c.buyerTypeFilter}
            onChange={(e) =>
              c.setBuyerTypeFilter(e.target.value as 'all' | 'b2b' | 'b2c')
            }
            className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-slate-800 outline-none focus:border-[#0057FF] cursor-pointer"
          >
            <option value="all">كل العملاء (أفراد وورش)</option>
            <option value="b2b">طلبات الورش (B2B)</option>
            <option value="b2c">طلبات الأفراد (B2C)</option>
          </select>

          <select
            aria-label="المحافظة"
            value={c.cityFilter}
            onChange={(e) => c.setCityFilter(e.target.value)}
            className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-slate-800 outline-none focus:border-[#0057FF] cursor-pointer"
          >
            <option value="all">كل المحافظات</option>
            {Object.entries(CITY_NAMES_MAP).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => c.setUrgentOnly((v) => !v)}
            className={`h-10 px-3.5 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              c.urgentOnly
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-rose-50 hover:text-rose-700'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>مستعجل فقط</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`h-10 px-3 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            الكل ({kpiStats.totalCount})
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={c.resetFilters}
              className="h-10 px-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>مسح</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};