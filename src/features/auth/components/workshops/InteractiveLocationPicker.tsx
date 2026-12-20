'use client';

import React, { useState } from 'react';
import {
  MapPin,
  LocateFixed,
  CheckCircle2,
  Navigation,
  Crosshair,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface InteractiveLocationPickerProps {
  latitude: number | null;
  longitude: number | null;
  isConfirmed: boolean;
  onConfirmLocation: (lat: number, lng: number, addressHint?: string) => void;
  error?: string;
}

export function InteractiveLocationPicker({
  latitude,
  longitude,
  isConfirmed,
  onConfirmLocation,
  error,
}: InteractiveLocationPickerProps) {
  const [isMapOpen, setIsMapOpen] = useState<boolean>(false);
  const [locatingGps, setLocatingGps] = useState<boolean>(false);
  const [gpsStatus, setGpsStatus] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  const [draftLat, setDraftLat] = useState<number>(latitude ?? 15.3694);
  const [draftLng, setDraftLng] = useState<number>(longitude ?? 44.191);
  // إحداثيات بصرية للدبوس داخل لوحة الخريطة التفاعلية (بالنسبة المئوية)
  const [pinPos, setPinPos] = useState<{ x: number; y: number }>({
    x: 50,
    y: 50,
  });

  const handleOpenAndCaptureGps = () => {
    setIsMapOpen(true);
    setGpsStatus(null);

    if (!navigator.geolocation) {
      setGpsStatus({
        type: 'warning',
        text: 'المتصفح لا يدعم GPS التلقائي؛ يمكنك النقر مباشرة على الخريطة أدناه لتحديد موقع ورشتك.',
      });
      return;
    }

    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const realLat = Number(pos.coords.latitude.toFixed(6));
        const realLng = Number(pos.coords.longitude.toFixed(6));
        setDraftLat(realLat);
        setDraftLng(realLng);
        setPinPos({ x: 50, y: 50 });
        setLocatingGps(false);
        setGpsStatus({
          type: 'success',
          text: 'تم التقاط إحداثيات موقعك الحالي عبر الأقمار الصناعية. يمكنك تحريك الدبوس بدقة ثم الضغط على «اعتماد الموقع».',
        });
      },
      () => {
        setLocatingGps(false);
        setGpsStatus({
          type: 'warning',
          text: 'لم يتم منح إذن الموقع التلقائي؛ انقر على أي نقطة في الخريطة أدناه لتحديد موقع الورشة يدوياً.',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // النقر على أي مكان في لوحة الخريطة لتحريك الدبوس وتحديث الإحداثيات
  const handleMapCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const relY = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100));

    setPinPos({ x: relX, y: relY });

    // حساب الإزاحة الجغرافية الدقيقة بناءً على موضع النقر
    const latOffset = ((50 - relY) / 100) * 0.04;
    const lngOffset = ((relX - 50) / 100) * 0.04;
    setDraftLat(Number(((latitude ?? 15.3694) + latOffset).toFixed(6)));
    setDraftLng(Number(((longitude ?? 44.191) + lngOffset).toFixed(6)));
  };

  return (
    <div className="space-y-3">
      {/* البطاقة العلوية للتحكم في الموقع */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 transition-all ${
          isConfirmed
            ? 'bg-emerald-50/50 border-emerald-200'
            : error
            ? 'bg-red-50/30 border-red-300'
            : 'bg-[#F8FAFC] border-slate-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isConfirmed
                  ? 'bg-emerald-600 text-white'
                  : 'bg-blue-50 text-[#0057FF] border border-blue-200'
              }`}
            >
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14px] font-black text-[#0F172A]">
                  تحديد موقع الورشة الجغرافي (GPS)
                </h3>
                {isConfirmed && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    مُعتمد
                  </span>
                )}
              </div>
              <p className="text-[12px] font-bold text-slate-500 mt-0.5">
                {isConfirmed
                  ? `تم اعتماد الإحداثيات (${draftLat}, ${draftLng}) لتوجيه شحنات القطع لباب الورشة.`
                  : 'افتح الخريطة التفاعلية لالتقاط موقعك الحالي أو تحديد موقع الورشة بدقة.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenAndCaptureGps}
            disabled={locatingGps}
            className="h-11 px-4 rounded-xl bg-[#0057FF] hover:bg-blue-700 disabled:bg-slate-300 text-white font-black text-[12px] flex items-center justify-center gap-2 shrink-0 shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
          >
            {locatingGps ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري التقاط الموقع...</span>
              </>
            ) : (
              <>
                <LocateFixed className="w-4 h-4" />
                <span>
                  {isMapOpen ? 'إعادة التقاط موقعي الحالي' : 'التقاط موقعي الحالي'}
                </span>
              </>
            )}
          </button>
        </div>

        {/* واجهة الخريطة التفاعلية */}
        {isMapOpen && (
          <div className="mt-4 pt-4 border-t border-slate-200/80 space-y-3 animate-in fade-in duration-200">
            {gpsStatus && (
              <div
                className={`flex items-start gap-2 p-3 rounded-xl text-[12px] font-bold border ${
                  gpsStatus.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {gpsStatus.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <span>{gpsStatus.text}</span>
              </div>
            )}

            {/* لوحة الخريطة التفاعلية القابلة للنقر */}
            <div
              onClick={handleMapCanvasClick}
              title="انقر في أي مكان لتحريك دبوس موقع الورشة"
              className="relative w-full h-64 rounded-2xl overflow-hidden border-2 border-[#0057FF]/30 bg-[#E8EEF5] cursor-crosshair select-none shadow-inner"
            >
              {/* شبكة طرق ومعالم هندسية تحاكي الخريطة */}
              <div
                className="absolute inset-0 opacity-45"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #CBD5E1 1px, transparent 1px), linear-gradient(to bottom, #CBD5E1 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />
              {/* محاور شوارع رئيسية */}
              <div className="absolute inset-x-0 top-1/3 h-3 bg-white/90 border-y border-slate-300/80" />
              <div className="absolute inset-x-0 top-2/3 h-4 bg-amber-100/90 border-y border-amber-300/70" />
              <div className="absolute inset-y-0 left-1/3 w-3 bg-white/90 border-x border-slate-300/80" />
              <div className="absolute inset-y-0 left-2/3 w-4 bg-white/90 border-x border-slate-300/80" />

              {/* شارة إرشادية أعلى الخريطة */}
              <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs flex items-center gap-1.5 text-[11px] font-extrabold text-[#0F172A]">
                <Crosshair className="w-3.5 h-3.5 text-[#0057FF]" />
                <span>انقر على الخريطة لتحريك الدبوس وتحديد موقع الورشة</span>
              </div>

              {/* دبوس الموقع التفاعلي */}
              <div
                style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-full transition-all duration-200 flex flex-col items-center pointer-events-none"
              >
                <div className="bg-[#0F172A] text-white text-[10px] font-black px-2.5 py-1 rounded-lg shadow-md mb-1 whitespace-nowrap">
                  موقع الورشة المحدد
                </div>
                <div className="w-9 h-9 rounded-full bg-[#0057FF] text-white flex items-center justify-center shadow-lg ring-4 ring-white">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="w-3 h-1.5 bg-slate-900/30 rounded-full mt-0.5" />
              </div>
            </div>

            {/* شريط الإحداثيات وزر الاعتماد */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
              <div
                dir="ltr"
                className="flex items-center gap-4 text-[12px] px-2"
              >
                <div>
                  <span className="text-slate-400 font-bold">Lat: </span>
                  <span className="font-black text-[#0F172A]">{draftLat}</span>
                </div>
                <div className="h-4 w-px bg-slate-200" />
                <div>
                  <span className="text-slate-400 font-bold">Lng: </span>
                  <span className="font-black text-[#0F172A]">{draftLng}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onConfirmLocation(draftLat, draftLng);
                  setIsMapOpen(false);
                }}
                className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[12px] flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>تأكيد واعتماد هذا الموقع</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-[11px] font-bold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}