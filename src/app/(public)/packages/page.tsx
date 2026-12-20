'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, CheckCircle2, ShoppingBag, ArrowLeft } from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';
import { CartService } from '../../../features/cart/services/cart.services';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';
import { useToast } from '../../../Hooks/UseContext/useToast';
import { useLogicProduct_cart_Comonents } from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

interface PackageBundle {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  image: string;
  regularPrice: number;
  bundlePrice: number;
  itemsSummary: string[];
  matchKeywords: string[];
}

const FURNISHING_PACKAGES: PackageBundle[] = [
  {
    id: 'pkg-living',
    title: 'باقة صالة الضيافة العصرية المتكاملة',
    subtitle: 'مثالية للشقق الحديثة والفلل المتوسطة (مساحة 5×4 م فأكثر)',
    badge: 'وفر 45,000 ر.ي',
    image: '/furniture/hero-living.jpg',
    regularPrice: 380000,
    bundlePrice: 335000,
    itemsSummary: [
      'كنبة ثلاثية مخمل زمردي فاخرة — سلسلة أرين',
      'طاولة قهوة وسطية رخام ترافرتين وخشب زان',
      'وحدة إنارة أرضية وزاوية جانبية',
      'توصيل وتركيب وتنسيق مجاني في المنزل',
    ],
    matchKeywords: ['كنب', 'صالة'],
  },
  {
    id: 'pkg-master-suite',
    title: 'باقة الجناح الرئيسي الفندقي',
    subtitle: 'تأثيث غرفة نوم متكاملة مع خزانة ملابس مضيئة',
    badge: 'الأكثر مبيعاً للعرسان',
    image: '/furniture/bedroom-master.jpg',
    regularPrice: 540000,
    bundlePrice: 485000,
    itemsSummary: [
      'طقم غرفة نوم ماستر كينج 6 قطع',
      'خزانة ملابس ذكية بأبواب زجاجية وإضاءة LED',
      'تسريحة ومرايا جانبية و2 كومودينو',
      'ضمان 5 سنوات على الخشب والمفصلات الإيطالية',
    ],
    matchKeywords: ['نوم', 'خزانة'],
  },
  {
    id: 'pkg-executive-office',
    title: 'باقة تجهيز المكتب التنفيذي الفاخر',
    subtitle: 'مثالية للمدراء التنفيذيين والمكاتب الهندسية',
    badge: 'بخصم خاص للشركات',
    image: '/furniture/office-executive.jpg',
    regularPrice: 320000,
    bundlePrice: 285000,
    itemsSummary: [
      'مكتب مدير تنفيذي خشب جوز طبيعي 220 سم',
      'كرسي مهام طبي جلد طبيعي مريح',
      'مكتبة ملفات جانبية متناغمة',
      'شامل الفاتورة الضريبية الرسمية',
    ],
    matchKeywords: ['مكتب'],
  },
];

export default function PackagesPage() {
  const { user } = useAuthSession();
  const { toast } = useToast();
  const { productCards } = useLogicProduct_cart_Comonents();
  const [addingId, setAddingId] = useState<string | null>(null);

  const handleAddBundleToCart = async (pkg: PackageBundle) => {
    setAddingId(pkg.id);
    try {
      const matched = productCards.find((p) =>
        pkg.matchKeywords.some((kw) => p.productName.includes(kw))
      ) || productCards[0];

      if (!matched) {
        toast.info('يمكنك طلب تسعيرة فورية لهذه الباقة عبر بوابة التفصيل');
        return;
      }

      await CartService.AddCartItem(user?.id ?? null, 'standard', {
        store_id: matched.storeId || '6c33',
        source_type: 'direct_inventory',
        inventory_id: matched.id,
        vehicle_config_id: null,
        selected_fitment_criteria_json: {
          packageTitle: pkg.title,
          color: matched.colors?.[0]?.name || 'حسب الباقة',
        },
        quantity: 1,
        added_unit_price_yer: matched.price,
      });

      toast.success(`تمت إضافة العنصر الأساسي من "${pkg.title}" إلى سلتك!`);
    } catch {
      toast.error('تعذر إضافة الباقة حالياً، يرجى المحاولة مجدداً');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="rounded-3xl bg-[#141B29] text-white p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C8922D] text-[#141B29] text-xs font-black mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              باقات التأثيث الكامل
            </span>
            <h1 className="text-2xl sm:text-4xl font-black">
              باقات الغرف والفلل بسعر مجمّع أوفر
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl">
              صممنا باقات متناسقة في الألوان والخامات لتأثيث منزلك أو مشروعك الفندقي دون عناء، مع خصم خاص وتوصيل وتركيب شامل.
            </p>
          </div>
          <Link
            href="/rfq"
            className="shrink-0 px-5 py-3 rounded-xl bg-white text-[#141B29] text-xs sm:text-sm font-black hover:bg-[#FAF8F5]"
          >
            طلب باقة مخصصة لفيلا أو فندق
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {FURNISHING_PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className="bg-white rounded-3xl border border-[#E5DDD0] overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="relative h-56 bg-[#141B29]">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#0F766E] text-white text-xs font-black shadow">
                    {pkg.badge}
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h2 className="text-lg font-black text-[#141B29]">{pkg.title}</h2>
                    <p className="text-xs text-[#64748B] mt-1">{pkg.subtitle}</p>
                  </div>

                  <ul className="space-y-2 text-xs text-[#4A5568]">
                    {pkg.itemsSummary.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-6 pt-4 border-t border-slate-100 space-y-4 bg-[#FAF8F5]/60">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-[#64748B] block">سعر الباقة</span>
                    <span className="text-2xl font-black text-[#141B29]">
                      {pkg.bundlePrice.toLocaleString('en-US')}{' '}
                      <span className="text-xs font-bold text-[#9A6F26]">ر.ي</span>
                    </span>
                  </div>
                  <span className="text-xs text-[#94A3B8] line-through">
                    {pkg.regularPrice.toLocaleString('en-US')} ر.ي
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={addingId === pkg.id}
                    onClick={() => handleAddBundleToCart(pkg)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#FBBF24]" />
                    <span>{addingId === pkg.id ? 'جاري الإضافة...' : 'أضف الباقة للسلة'}</span>
                  </button>
                  <Link
                    href={`/rfq?item=${encodeURIComponent(pkg.title)}`}
                    className="inline-flex items-center justify-center px-3.5 py-3 rounded-xl border border-[#D4C8B4] bg-white text-xs font-bold text-[#141B29] hover:border-[#C8922D]"
                  >
                    <span>تخصيص</span>
                    <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <Footer />
    </main>
  );
}
