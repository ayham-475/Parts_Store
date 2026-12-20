import React from 'react';
import { SellerSidebar } from '../../Components/layout/seller/SellerSidebar';
import { SellerHeader } from '../../Components/layout/seller/SellerHeader';
import { SellerFooter } from '../../Components/layout/seller//SellerFooter';
import { StoreProvider } from '../../Hooks/UseContext/useMerchantStore';
export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
    <div className="flex h-screen bg-[#F4F7FB] overflow-hidden" dir="rtl">
      
      {/* 1. القائمة الجانبية (الثابتة يميناً) */}
      <SellerSidebar />

      {/* المنطقة اليسرى التي تحتوي على الهيدر والمحتوى */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        
        {/* 2. الترويسة العلوية (الثابتة أعلى) */}
        <SellerHeader />

        {/* منطقة المحتوى المتغير (صفحة الطلبات، لوحة التحكم، إلخ) */}
<div className="flex-1 overflow-y-auto no-scrollbar flex flex-col">          
          <div className="flex-1 p-6 md:p-8">
            {children}
          </div>

          {/* 3. الفوتر الترويجي (أسفل المحتوى) */}
          <SellerFooter />
          
        </div>
      </main>

    </div>
    </StoreProvider>
  );
}