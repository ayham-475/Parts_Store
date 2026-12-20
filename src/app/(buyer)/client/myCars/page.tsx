'use client';

import React, { useMemo, useState } from 'react';
import { Car, Plus } from 'lucide-react';
import StorefrontHeader from '../../../../Components/shared/StorefrontHeader';
// import { Footer } from '/Components/layout/Footer';
import { INITIAL_SAVED_VEHICLES } from '../../../../features/buyer/buyer-home/client/MyCars/data/mockGarageCatalog';
import {
  SavedCustomerVehicle,
  VehicleUpsertPayload,
} from '../../../../features/buyer/buyer-home/client/MyCars/garage.types';
import GarageHeaderStats from '../../../../features/buyer/buyer-home/client/MyCars/components/GarageHeaderStats';
import ActiveVehicleBanner from '../../../../features/buyer/buyer-home/client/MyCars/components/ActiveVehicleBanner';
import SavedVehicleCard from '../../../../features/buyer/buyer-home/client/MyCars/components/SavedVehicleCard';
import AddEditVehicleModal from '../../../../features/buyer/buyer-home/client/MyCars/components/AddEditVehicleModal';
import DeleteVehicleConfirmModal from '../../../../features/buyer/buyer-home/client/MyCars/components/DeleteVehicleConfirmModal';

export default function CustomerGaragePage() {
  const [vehicles, setVehicles] = useState<SavedCustomerVehicle[]>(
    INITIAL_SAVED_VEHICLES
  );
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] =
    useState<SavedCustomerVehicle | null>(null);
  const [vehicleToDelete, setVehicleToDelete] =
    useState<SavedCustomerVehicle | null>(null);

  const activeVehicle = useMemo(
    () => vehicles.find((v) => v.isDefault) ?? vehicles[0],
    [vehicles]
  );

  const vinVerifiedCount = useMemo(
    () => vehicles.filter((v) => v.verificationSource === 'vin_decoded').length,
    [vehicles]
  );

  const handleSetDefault = (vehicleId: string) => {
    setVehicles((prev) =>
      prev.map((item) => ({
        ...item,
        isDefault: item.id === vehicleId,
      }))
    );
  };

  const handleOpenAdd = () => {
    setEditingVehicle(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (vehicle: SavedCustomerVehicle) => {
    setEditingVehicle(vehicle);
    setIsFormModalOpen(true);
  };

  const handleSaveVehicle = (
    payload: VehicleUpsertPayload,
    editingId?: string
  ) => {
    setVehicles((prev) => {
      const shouldMakeDefault = payload.isDefault || prev.length === 0;

      if (editingId) {
        const updated = prev.map((item) => {
          if (item.id === editingId) {
            return {
              ...item,
              ...payload,
              isDefault: shouldMakeDefault,
            };
          }
          return shouldMakeDefault ? { ...item, isDefault: false } : item;
        });
        return updated;
      }

      const newVehicle: SavedCustomerVehicle = {
        id: `veh-${Date.now()}`,
        userId: 'user-101',
        ...payload,
        isDefault: shouldMakeDefault,
        compatiblePartsCount: payload.verificationSource === 'vin_decoded' ? 1450 : 960,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      const normalizedPrev = shouldMakeDefault
        ? prev.map((item) => ({ ...item, isDefault: false }))
        : prev;

      return [newVehicle, ...normalizedPrev];
    });
  };

  const handleConfirmDelete = (vehicleId: string) => {
    setVehicles((prev) => {
      const remaining = prev.filter((item) => item.id !== vehicleId);
      if (remaining.length > 0 && !remaining.some((item) => item.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });
    setVehicleToDelete(null);
  };

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-slate-50">
      <StorefrontHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* 1. ترويسة المرآب والإحصائيات */}
        <GarageHeaderStats
          totalVehicles={vehicles.length}
          vinVerifiedCount={vinVerifiedCount}
          onOpenAddModal={handleOpenAdd}
        />

        {/* 2. شريط السيارة الافتراضية النشطة */}
        <ActiveVehicleBanner
          vehicle={activeVehicle}
          onOpenAddModal={handleOpenAdd}
        />

        {/* 3. شبكة بطاقات السيارات المحفوظة */}
        {vehicles.length > 0 ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-900">
                سياراتي المحفوظة ({vehicles.length})
              </h2>
              <button
                type="button"
                onClick={handleOpenAdd}
                className="inline-flex items-center gap-1.5 text-xs font-black text-[#041523] hover:text-amber-600 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة مركبة أخرى</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {vehicles.map((vehicle) => (
                <SavedVehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onSetDefault={handleSetDefault}
                  onEdit={handleOpenEdit}
                  onDeleteRequest={(v) => setVehicleToDelete(v)}
                />
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-3xl bg-white border border-slate-200 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <Car className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-slate-900">
              مرآبك فارغ حالياً
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              أضف سيارتك برقم الشاصي أو اختر الماركة والموديل للحصول على قطع غيار مضمونة التوافق
              100%.
            </p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#041523] hover:bg-slate-800 text-white text-sm font-black px-5 py-3 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#FBBF24]" />
              <span>إضافة أول سيارة</span>
            </button>
          </section>
        )}
      </main>

      {/* <Footer /> */}

      {/* النوافذ التفاعلية */}
      <AddEditVehicleModal
        isOpen={isFormModalOpen}
        editingVehicle={editingVehicle}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveVehicle}
      />

      <DeleteVehicleConfirmModal
        vehicle={vehicleToDelete}
        onCancel={() => setVehicleToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}