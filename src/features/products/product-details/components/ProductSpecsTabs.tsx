'use client';

import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  MessageSquare,
  Star,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { ProductDetailsData, ProductReviewItem } from '../types';
import { ProductDetailsService } from '../services/productDetails.service';
import { useAuthSession } from '../../../../Hooks/UseContext/useAuthSession';
import { useToast } from '../../../../Hooks/UseContext/useToast';

interface ProductSpecsTabsProps {
  product: ProductDetailsData;
  onReviewAdded?: (review: ProductReviewItem) => void;
}

type ActiveTab = 'specs' | 'warranty' | 'reviews';

export function ProductSpecsTabs({
  product,
  onReviewAdded,
}: ProductSpecsTabsProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('specs');
  const [reviews, setReviews] = useState<ProductReviewItem[]>(product.reviews);

  const { user } = useAuthSession();
  const { toast } = useToast();

  const [authorName, setAuthorName] = useState(user?.full_name || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      toast.error('يرجى كتابة تقييم واضح لا يقل عن 5 أحرف');
      return;
    }

    setSubmitting(true);
    try {
      const created = await ProductDetailsService.submitReview({
        inventoryId: product.id,
        userId: user?.id ?? null,
        authorName: authorName || user?.full_name || 'عميل رُوَاق',
        rating,
        comment,
      });
      setReviews((prev) => [created, ...prev]);
      onReviewAdded?.(created);
      setComment('');
      toast.success('شكراً لك! تم نشر تقييمك وحفظه بنجاح.');
    } catch {
      toast.error('تعذر إرسال التقييم حالياً');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="bg-white rounded-3xl border border-[#E5DDD0] overflow-hidden shadow-xs"
      dir="rtl"
    >
      {/* أزرار التبويبات */}
      <div className="flex flex-wrap border-b border-[#E5DDD0] bg-[#FAF8F5]">
        <button
          type="button"
          onClick={() => setActiveTab('specs')}
          className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-4 px-4 text-xs sm:text-sm font-extrabold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'specs'
              ? 'border-[#C8922D] bg-white text-[#141B29]'
              : 'border-transparent text-[#64748B] hover:text-[#141B29]'
          }`}
        >
          <FileText className="w-4 h-4 text-[#C8922D]" />
          <span>المواصفات والأبعاد</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('warranty')}
          className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-4 px-4 text-xs sm:text-sm font-extrabold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'warranty'
              ? 'border-[#C8922D] bg-white text-[#141B29]'
              : 'border-transparent text-[#64748B] hover:text-[#141B29]'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
          <span>الضمان والعناية والتركيب</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-4 px-4 text-xs sm:text-sm font-extrabold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'reviews'
              ? 'border-[#C8922D] bg-white text-[#141B29]'
              : 'border-transparent text-[#64748B] hover:text-[#141B29]'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-[#C8922D]" />
          <span>تقييمات العملاء ({reviews.length})</span>
        </button>
      </div>

      {/* محتوى التبويب */}
      <div className="p-5 sm:p-8">
        {activeTab === 'specs' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {product.specs.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0]/80 text-xs sm:text-sm"
                >
                  <span className="font-bold text-[#64748B]">{row.label}</span>
                  <span className="font-black text-[#141B29] text-left">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            {product.compatibilities.length > 0 && (
              <div className="pt-2 space-y-2.5">
                <h3 className="text-sm font-black text-[#141B29]">
                  المساحات والغرف المقترحة لهذه القطعة:
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.compatibilities.map((c, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-[#EEF6F4] border border-[#0F766E]/20 text-xs"
                    >
                      <p className="font-black text-[#0F766E]">{c.model}</p>
                      <p className="text-[#4A5568] mt-1">
                        {c.years} — {c.engine}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'warranty' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0] space-y-2">
              <h4 className="font-black text-[#141B29]">1. ضمان الهيكل والأخشاب</h4>
              <p className="text-[#4A5568] leading-relaxed">
                يشمل الضمان متانة الهيكل الخشبي، المفاصل المعدنية، وهبوط الإسفنج ضمن الاستخدام المنزلي الطبيعي طوال فترة الضمان المعلنة.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0] space-y-2">
              <h4 className="font-black text-[#141B29]">2. التوصيل والتركيب الآمن</h4>
              <p className="text-[#4A5568] leading-relaxed">
                تصل القطعة مغلفة بواقيات الصدمات، ويتولى الفنيون التركيب والضبط في الغرفة المحددة مع إزالة مخلفات التغليف.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0] space-y-2">
              <h4 className="font-black text-[#141B29]">3. إرشادات العناية والتنظيف</h4>
              <p className="text-[#4A5568] leading-relaxed">
                يُمسح الخشب والرخام بقطعة قماش ناعمة مبللة قليلاً دون مذيبات كيميائية، وتُنظف أقمشة المخمل والبوكلية بالبخار الخفيف.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* قائمة التقييمات */}
            <div className="lg:col-span-7 space-y-3">
              {reviews.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#FAF8F5] text-center text-sm text-[#64748B]">
                  لا توجد تقييمات مسجلة لهذه القطعة بعد. كن أول من يشارك تجربته!
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-[#141B29]">
                          {rev.authorName}
                        </span>
                        {rev.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3 h-3" />
                            شراء موثق
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? 'text-[#C8922D] fill-[#C8922D]'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* نموذج إضافة تقييم */}
            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0] space-y-3 h-fit"
            >
              <h4 className="text-sm font-black text-[#141B29]">أضف تقييمك وتجربتك</h4>

              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">
                  الاسم
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="الاسم الكريم"
                  className="w-full bg-white border border-[#E5DDD0] rounded-xl px-3 py-2 text-xs text-[#141B29] focus:outline-none focus:border-[#C8922D]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">
                  التقييم بالنجوم
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRating(starVal)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          starVal <= rating
                            ? 'text-[#C8922D] fill-[#C8922D]'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">
                  تعليقك *
                </label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="اكتب رأيك حول جودة الخشب، التنجيد، والتوصيل..."
                  className="w-full bg-white border border-[#E5DDD0] rounded-xl px-3 py-2 text-xs text-[#141B29] focus:outline-none focus:border-[#C8922D]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>{submitting ? 'جاري النشر...' : 'نشر التقييم'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
