import React from 'react';
import { ChannelPerformance, PaymentGatewayBreakdown } from '../types';

interface SalesChannelsCardProps {
  channels: ChannelPerformance[];
  gateways: PaymentGatewayBreakdown[];
}

export const SalesChannelsCard = ({
  channels,
  gateways,
}: SalesChannelsCardProps) => {
  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between h-[360px]"
      dir="rtl"
    >
      {/* القسم الأول: قنوات البيع */}
      <div>
        <h3 className="text-[15px] font-black text-[#0F172A] mb-3">
          توزيع المبيعات حسب القناة
        </h3>
        <div className="space-y-3">
          {channels.map((item, idx) => (
            <div key={`${item.channel}-${idx}`} className="space-y-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-black text-[#0F172A]">
                  {item.channel}{' '}
                  <span className="text-slate-400 font-bold text-[11px]">
                    ({item.ordersCount} طلب)
                  </span>
                </span>
                <span className="font-black text-[#0F172A]">
                  {item.revenue.toLocaleString()} ريال ({item.percentage}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* القسم الثاني: طرق الدفع والتحصيل */}
      <div className="pt-3 border-t border-slate-100">
        <h4 className="text-[12.5px] font-extrabold text-slate-500 mb-2.5">
          التحصيل حسب بوابات الدفع والمحافظ
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {gateways.map((gw, idx) => (
            <div
              key={`${gw.method}-${idx}`}
              className="p-2 rounded-xl bg-[#F8FAFC] border border-slate-200/60 flex items-center justify-between"
            >
              <div className="truncate pr-1">
                <p className="text-[11px] font-black text-[#0F172A] truncate">
                  {gw.method}
                </p>
                <p className="text-[11px] font-extrabold text-slate-500 mt-0.5">
                  {gw.amount.toLocaleString()} ريال
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-black shrink-0 ${gw.badgeColor}`}
              >
                {gw.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};