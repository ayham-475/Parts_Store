'use client';

import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { SavedCustomerVehicle } from '../garage.types';

interface DeleteVehicleConfirmModalProps {
  vehicle: SavedCustomerVehicle | null;
  onCancel: () => void;
  onConfirm: (vehicleId: string) => void;
}

export default function DeleteVehicleConfirmModal({
  vehicle,
  onCancel,
  onConfirm,
}: DeleteVehicleConfirmModalProps) {
  if (!vehicle) return null;

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="text-base font-black">تأكيد حذف السيارة</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-sm text-slate-700 leading-relaxed">
            هل أنت متأكد من إزالة{' '}
            <strong className="text-slate-900">
              {vehicle.brandNameAr} {vehicle.modelNameAr} {vehicle.year} ({vehicle.nickname})
            </strong>{' '}
            من مرآبك؟
          </p>

          {vehicle.isDefault && (
            <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-semibold text-amber-800">
              هذه هي سيارتك الافتراضية الحالية؛ سيتم نقل صفة الافتراضية تلقائياً إلى سيارة أخرى
              في مرآبك إن وُجدت.
            </p>
          )}
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold px-4 py-2 transition cursor-pointer"
          >
            تراجع
          </button>
          <button
            type="button"
            onClick={() => onConfirm(vehicle.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black px-4 py-2 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>نعم، احذف السيارة</span>
          </button>
        </div>
      </div>
    </div>
  );
}