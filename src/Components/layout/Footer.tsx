'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  Settings,
  CheckCircle2,
  ShieldCheck,
  Truck,
  MessageCircle,
} from 'lucide-react';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      className="bg-[#18181B] text-zinc-300 pt-10 sm:pt-14 pb-8 border-t-[4px] border-[#DC2626]"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* شريط النشرة البريدية المتجاوب */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl sm:rounded-3xl p-5 sm:p-7 mb-10 sm:mb-12 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 sm:gap-6">
          <div className="text-right">
            <h3 className="text-lg sm:text-xl font-black text-white">
              اشترك في عروض متجر غِـيَـار
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 font-medium">
              احصل على أحدث عروض قطع الغيار وتنبيهات توفر القطع والخصومات الموسمية مباشرة.
            </p>
          </div>

          {subscribed ? (
            <div className="flex items-center gap-2 bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>تم اشتراكك بنجاح! سنوافيك بأحدث عروض المتجر.</span>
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
                className="flex-1 h-11 sm:h-12 px-4 rounded-xl bg-[#09090B] border border-zinc-700 text-white placeholder:text-zinc-500 text-xs sm:text-sm font-bold focus:outline-none focus:border-[#DC2626]"
              />
              <button
                type="submit"
                className="h-11 sm:h-12 px-6 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-black text-xs sm:text-sm shrink-0 transition-all active:scale-[0.98] cursor-pointer"
              >
                اشترك الآن
              </button>
            </form>
          )}
        </div>

        {/* شبكة الروابط */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 border-b border-zinc-800 pb-10 sm:pb-12">
          {/* العلامة التجارية */}
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3 mb-4 sm:mb-5">
              <div className="w-11 h-11 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center">
                <Settings className="text-[#DC2626]" size={24} />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white leading-none">
                  غِـيَـار
                </h2>
                <span className="text-[9.5px] font-extrabold text-[#F87171] tracking-[0.14em] uppercase">
                  GHYAR AUTO PARTS
                </span>
              </div>
            </div>

            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-5 sm:mb-6 max-w-sm font-medium">
              متجرك المتخصص في قطع غيار السيارات الأصلية والبديلة المعتمدة في اليمن. نوفر قطعاً مضمونة التوافق بأسعار واضحة وتوصيل سريع لباب منزلك.
            </p>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-200">
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                ضمان التوافق
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-200">
                <Truck className="w-4 h-4 text-amber-400" />
                توصيل لجميع المحافظات
              </span>
            </div>
          </div>

          {/* روابط المتجر */}
          <div>
            <h3 className="text-white font-black text-base sm:text-lg mb-4 sm:mb-5">
              تصفح المتجر
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm font-bold">
              {[
                { label: 'الرئيسية', href: '#hero' },
                { label: 'الأقسام الرئيسية', href: '#categories' },
                { label: 'قطع الغيار المتوفرة', href: '#products' },
                { label: 'الماركات المدعومة', href: '#brands' },
                { label: 'العروض الخاصة', href: '#offers' },
              ].map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-zinc-400 hover:text-[#F87171] transition-colors flex items-center gap-2 py-0.5"
                  >
                    <span className="text-[10px] text-[#DC2626]">◀</span>
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* حسابك وطلباتك */}
          <div>
            <h3 className="text-white font-black text-base sm:text-lg mb-4 sm:mb-5">
              حساب العميل
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm font-bold">
              {[
                { label: 'تسجيل الدخول', href: '/login' },
                { label: 'إنشاء حساب عميل', href: '/register' },
                { label: 'سلة المشتريات', href: '/cart' },
                { label: 'طلباتي وتتبع الشحنات', href: '/client/orders' },
                { label: 'سياراتي المحفوظة', href: '/client/myCars' },
              ].map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-zinc-400 hover:text-[#F87171] transition-colors flex items-center gap-2 py-0.5"
                  >
                    <span className="text-[10px] text-[#DC2626]">◀</span>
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
                  className="flex items-center gap-2.5 text-zinc-300 hover:text-[#F87171] transition-colors"
                >
                  <Phone size={16} className="text-[#DC2626] shrink-0" />
                  <span dir="ltr">+967 779 549 785</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@ghyar-yemen.com"
                  className="flex items-center gap-2.5 text-zinc-300 hover:text-[#F87171] transition-colors"
                >
                  <Mail size={16} className="text-[#DC2626] shrink-0" />
                  <span dir="ltr" className="truncate">
                    info@ghyar-yemen.com
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-zinc-400">
                <MapPin size={16} className="text-[#DC2626] shrink-0 mt-0.5" />
                <span>صنعاء، شارع الستين - اليمن</span>
              </li>
              <li>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-[#DC2626] border border-zinc-700 hover:border-[#DC2626] text-white text-xs font-extrabold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>تواصل معنا مباشرة</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* الشريط السفلي */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-6 sm:pt-8 gap-4 sm:gap-6 text-xs sm:text-sm">
          <div className="text-zinc-400 text-center md:text-right font-medium">
            جميع الحقوق محفوظة لمتجر{' '}
            <span className="text-white font-bold">غِـيَـار (Ghyar)</span>. ©
            2026
          </div>

          <div className="flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap">
            <span className="bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 text-zinc-200 text-xs font-bold">
              الدفع عند الاستلام
            </span>
            <span className="bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 text-zinc-200 text-xs font-bold">
              محافظ إلكترونية
            </span>
            <span className="bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 text-zinc-200 text-xs font-bold">
              إيداع بنكي
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
