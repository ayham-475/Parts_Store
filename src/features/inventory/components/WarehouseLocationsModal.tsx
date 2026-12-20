'use client';

import React, { useState } from 'react';
import { Warehouse, Plus, X, Lock, Unlock, MapPin } from 'lucide-react';

export interface StoreLocationItem {
  id: string;
  warehouseName: string;
  zoneOrAisle: string;
  shelfCode: string;
  isActive: boolean;
  itemsCount: number;
}

interface WarehouseLocationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  locations: StoreLocationItem[];
  onAddLocation: (loc: Omit<StoreLocationItem, 'id' | 'itemsCount'>) => void;
  onToggleLocationActive: (id: string) => void;
}

export const WarehouseLocationsModal = ({
  isOpen,
  onClose,
  locations,
  onAddLocation,
  onToggleLocationActive,
}: WarehouseLocationsModalProps) => {
  const [warehouseName, setWarehouseName] = useState('');
  const [zoneOrAisle, setZoneOrAisle] = useState('');
  const [shelfCode, setShelfCode] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!warehouseName.trim() || !shelfCode.trim()) return;
    onAddLocation({
      warehouseName: warehouseName.trim(),
      zoneOrAisle: zoneOrAisle.trim() || 'عام',
      shelfCode: shelfCode.trim().toUpperCase(),
      isActive: true,
    });
    setWarehouseName('');
    setZoneOrAisle('');
    setShelfCode('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90dvh] flex flex-col p-5 shadow-2xl animate-in fade-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0057FF] flex items-center justify-center">
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[15px] sm:text-[16px] font-black text-[#0F172A]">
                إدارة المستودعات والممرات والرفوف
              </h3>
              <p className="text-[11px] font-bold text-slate-500">
                تنظيم مواقع التخزين وتجميد أي مستودع أثناء الجرد الفعلي
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 mb-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5 shrink-0"
        >
          <input
            type="text"
            required
            value={warehouseName}
            onChange={(e) => setWarehouseName(e.target.value)}
            placeholder="اسم المستودع (مثال: مستودع الفرع)"
            className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:border-[#0057FF]"
          />
          <input
            type="text"
            value={zoneOrAisle}
            onChange={(e) => setZoneOrAisle(e.target.value)}
            placeholder="الممر / القسم (مثال: الممر C)"
            className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:border-[#0057FF]"
          />
          <input
            type="text"
            required
            dir="ltr"
            value={shelfCode}
            onChange={(e) => setShelfCode(e.target.value)}
            placeholder="رمز الرف (C-FLT-12)"
            className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-black text-slate-800 outline-none focus:border-[#0057FF] text-right"
          />
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[#0057FF] hover:bg-blue-700 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>إضافة موقع</span>
          </button>
        </form>

        <div
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          className="flex-1 overflow-y-auto overscroll-contain space-y-2 pr-0.5 [&::-webkit-scrollbar]:hidden"
        >
          {locations.map((loc) => (
            <div
              key={loc.id}
              className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 transition-colors ${
                loc.isActive
                  ? 'bg-white border-slate-200'
                  : 'bg-amber-50/40 border-amber-200'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <MapPin
                  className={`w-4 h-4 shrink-0 ${
                    loc.isActive ? 'text-[#0057FF]' : 'text-amber-600'
                  }`}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-black text-[#0F172A]">
                      {loc.warehouseName}
                    </span>
                    <span
                      dir="ltr"
                      className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[11px] font-black text-slate-700"
                    >
                      {loc.shelfCode}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                    {loc.zoneOrAisle} • يضم {loc.itemsCount} صنف
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleLocationActive(loc.id)}
                className={`h-8 px-3 rounded-lg text-[11px] font-black flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  loc.isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
                    : 'bg-amber-100 text-amber-800 border-amber-300 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                {loc.isActive ? (
                  <>
                    <Unlock className="w-3.5 h-3.5" />
                    <span>نشط (تجميد للجرد)</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>مجمّد للجرد (تفعيل)</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};