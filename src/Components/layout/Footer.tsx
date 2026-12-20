'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  Armchair,
  Globe,
  MessageCircle,
  Share2,
  PhoneCall,
  CheckCircle2,
} from 'lucide-react';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const socialLinks = [
    { name: 'الموقع الرسمي', Icon: Globe, href: '/products' },
    { name: 'واتساب المبيعات', Icon: MessageCircle, href: '/#contact' },
    { name: 'خدمة العملاء', Icon: PhoneCall, href: 'tel:+967779549785' },
    { name: 'مشاركة المتجر', Icon: Share2, href: '/stores' },
  ];

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      className="bg-[#0D1B2A] text-slate-300 pt-10 sm:pt-14 pb-8 border-t-[5px] border-[#C8922D]"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* شريط النشرة البريدية المتجاوب */}
        <div className="bg-[#13263B] border border-[#1E3B5A] rounded-2xl sm:rounded-3xl p-5 sm:p-7 mb-10 sm:mb-12 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 sm:gap-6">
          <div className="text-right">
            <h3 className="text-lg sm:text-xl font-black text-white">
              انضم إلى قائمة العروض الحصرية للمفروشات
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
              احصل على أحدث كتالوجات غرف النوم والمجالس وكوبونات الخصم الموسمية أولاً بأول.
            </p>
          </div>

          {subscribed ? (
            <div className="flex items-center gap-2 bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>تم اشتراكك بنجاح! يمكنك استخدام كود RIWAQ15 لخصم 15%.</span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto lg:min-w-[420px]"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="أدخل بريدك الإلكتروني هنا..."
                className="flex-1 h-11 sm:h-12 px-4 rounded-xl bg-[#091420] border border-[#244568] text-white placeholder:text-slate-400 text-xs sm:text-sm font-bold focus:outline-none focus:border-[#C8922D]"
              />
              <button
                type="submit"
                className="h-11 sm:h-12 px-6 rounded-xl bg-gradient-to-b from-[#E5B85C] to-[#C8922D] hover:from-[#D4A03E] hover:to-[#B27D1D] text-[#0D1B2A] font-black text-xs sm:text-sm shrink-0 transition-all active:scale-[0.98] cursor-pointer"
              >
                اشترك الآن
              </button>
            </form>
          )}
        </div>

        {/* شبكة الروابط */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 border-b border-slate-800/90 pb-10 sm:pb-12">
          {/* العمود الأول: العلامة التجارية */}
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3 mb-4 sm:mb-5">
              <div className="w-11 h-11 rounded-xl bg-[#13263B] border border-[#C8922D]/40 flex items-center justify-center">
                <Armchair className="text-[#E5B85C]" size={24} />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white leading-none">
                  رُوَاق المفروشات
                </h2>
                <span className="text-[9.5px] font-extrabold text-[#E5B85C] tracking-[0.14em] uppercase">
                  RIWAQ LUXURY FURNITURE
                </span>
              </div>
            </div>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-5 sm:mb-6 max-w-sm font-medium">
              المنصة الأولى والأكبر في اليمن والمنطقة للأثاث الفاخر والمفروشات المتكاملة. نربط بين أعرق المعارض والمصانع والعملاء وشركات التصميم الداخلي بأعلى معايير الجودة والأمان المالي.
            </p>

            <div className="flex gap-2.5">
              {socialLinks.map((social, i) => {
                const IconComponent = social.Icon;
                return (
                  <Link
                    key={i}
                    href={social.href}
                    aria-label={social.name}
                    className="w-10 h-10 rounded-xl bg-[#13263B] border border-[#1E3B5A] flex items-center justify-center hover:bg-[#C8922D] hover:border-[#C8922D] hover:text-[#0D1B2A] transition-colors text-white group"
                  >
                    <IconComponent
                      size={17}
                      className="group-hover:scale-110 transition-transform"
                    />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* روابط سريعة */}
          <div>
            <h3 className="text-white font-black text-base sm:text-lg mb-4 sm:mb-5">
              تسوق حسب القسم
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm font-bold">
              {[
                { label: 'كتالوج الأثاث الكامل', href: '/products' },
                { label: 'الأقسام والغرف', href: '/categories' },
                { label: 'الباقات وتجهيز الغرف', href: '/packages' },
                { label: 'العروض والكوبونات', href: '/offers' },
                { label: 'تتبع حالة طلبي', href: '/track-order' },
              ].map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-[#E5B85C] transition-colors flex items-center gap-2 py-0.5"
                  >
                    <span className="text-[10px] text-[#C8922D]">◀</span>
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* للشركاء والمشاريع */}
          <div>
            <h3 className="text-white font-black text-base sm:text-lg mb-4 sm:mb-5">
              للمعارض والمشاريع
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm font-bold">
              {[
                { label: 'دليل المعارض المعتمدة', href: '/stores' },
                { label: 'انضم كمعرض أو مكتب تصميم', href: '/register' },
                { label: 'تسجيل دخول الشركاء', href: '/login' },
                { label: 'سياسة العمولة والضمان', href: '/commission-policy' },
                { label: 'الأسئلة الشائعة', href: '/faq' },
              ].map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-[#E5B85C] transition-colors flex items-center gap-2 py-0.5"
                  >
                    <span className="text-[10px] text-[#C8922D]">◀</span>
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* خدمة العملاء */}
          <div>
            <h3 className="text-white font-black text-base sm:text-lg mb-4 sm:mb-5">
              خدمة العملاء
            </h3>
            <ul className="space-y-3.5 text-xs sm:text-sm font-bold">
              <li>
                <a
                  href="tel:+967779549785"
                  className="flex items-center gap-2.5 text-slate-300 hover:text-[#E5B85C] transition-colors"
                >
                  <Phone size={16} className="text-[#E5B85C] shrink-0" />
                  <span dir="ltr">+967 779 549 785</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:care@riwaq-furniture.ye"
                  className="flex items-center gap-2.5 text-slate-300 hover:text-[#E5B85C] transition-colors"
                >
                  <Mail size={16} className="text-[#E5B85C] shrink-0" />
                  <span dir="ltr" className="truncate">
                    care@riwaq-furniture.ye
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-slate-400">
                <MapPin size={16} className="text-[#E5B85C] shrink-0 mt-0.5" />
                <span>صنعاء، شارع حدة — اليمن</span>
              </li>
            </ul>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <Link
                href="/rfq"
                className="bg-[#13263B] hover:bg-[#1A3450] text-[11px] font-extrabold text-white py-2.5 px-3 rounded-xl border border-[#244568] text-center transition-colors"
              >
                تفصيل خاص
              </Link>
              <Link
                href="/brands"
                className="bg-[#13263B] hover:bg-[#1A3450] text-[11px] font-extrabold text-white py-2.5 px-3 rounded-xl border border-[#244568] text-center transition-colors"
              >
                الطرازات والخامات
              </Link>
            </div>
          </div>
        </div>

        {/* الشريط السفلي */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-6 sm:pt-8 gap-4 sm:gap-6 text-xs sm:text-sm">
          <div className="text-slate-400 text-center md:text-right font-medium">
            جميع الحقوق محفوظة لمنصة{' '}
            <span className="text-[#E5B85C] font-bold">
              رُوَاق المفروشات (RIWAQ)
            </span>
            . © 2026 صُمم بمعايير الجودة والأمان المؤسسي.
          </div>

          <div className="flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap">
            <span className="bg-[#13263B] px-3 py-1.5 rounded-lg border border-[#1E3B5A] text-slate-200 text-xs font-bold">
              جوالي • ون كاش • فلوسك
            </span>
            <span className="bg-[#13263B] px-3 py-1.5 rounded-lg border border-[#1E3B5A] text-slate-200 text-xs font-bold">
              بنك الكريمي (حاسب)
            </span>
            <span className="bg-[#13263B] px-3 py-1.5 rounded-lg border border-[#1E3B5A] text-slate-200 text-xs font-bold">
              الدفع عند التركيب
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
