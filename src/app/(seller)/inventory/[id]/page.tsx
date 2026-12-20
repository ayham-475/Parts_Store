'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useToast } from '../../../../Hooks/UseContext/useToast';
import {
  addProductService,
  mapDtoToFormData,
} from '../../../../features/inventory/services/invontory.services';
import { AddProductFormData} from '../../../../features/inventory/types';
import { ProductFormView } from '../../../../features/inventory/AddProduct/ProductFormView';

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const [initialData, setInitialData] = useState<AddProductFormData | null>(null);
  const [originalQty, setOriginalQty] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let ignore = false;

    async function fetchProductForEdit() {
      try {
        setIsLoading(true);
        const dto = await addProductService.getInventoryById(params.id);

        if (!ignore) {
          const mappedData = mapDtoToFormData(dto);
          setInitialData(mappedData);
          setOriginalQty(mappedData.availableQty);
        }
      } catch (error) {
        console.error('فشل جلب بيانات الصنف للتعديل:', error);
        if (!ignore) {
          toast.error('تعذر تحميل بيانات القطعة المطلوبة أو أنها غير موجودة');
          router.push('/inventory');
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    if (params?.id) {
      fetchProductForEdit();
    }

    return () => {
      ignore = true;
    };
  }, [params?.id, router, toast]);

  if (isLoading || !initialData) {
    return (
      <div
        className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500"
        dir="rtl"
      >
        <Loader2 className="w-8 h-8 animate-spin text-[#0057FF]" />
        <p className="text-xs font-black">جاري تحميل بيانات الصنف للتعديل...</p>
      </div>
    );
  }

  return (
    <ProductFormView
      mode="edit"
      inventoryId={params.id}
      initialData={initialData}
      originalQty={originalQty}
    />
  );
}