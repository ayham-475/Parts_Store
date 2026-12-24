'use client';

import React, { useMemo, useState } from 'react';
import {
  Store,
  MessageCircle,
  Globe,
  UserPlus,
  Search,
  Car,
  Plus,
  Minus,
  Trash2,
  Truck,
  CheckCircle2,
  Save,
  X,
  ShoppingBag,
  Barcode,
} from 'lucide-react';
import {
  POS_CATALOG_PRODUCTS,
  POS_CATEGORIES,
  POS_CUSTOMERS_MOCK,
  formatYER,
  type DeliveryMethod,
  type PaymentMethod,
  type PosCatalogProduct,
  type PosCustomer,
} from '../ordersMockData';

type SaleChannel = 'pos' | 'phone_whatsapp' | 'external';

interface CartLine {
  product: PosCatalogProduct;
  qty: number;
}

export const PosSalesWorkspace = () => {
  const [channel, setChannel] = useState<SaleChannel>('pos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [brandFilter, setBrandFilter] = useState('الكل');
  const [modelFilter, setModelFilter] = useState('الكل');
  const [yearFilter, setYearFilter] = useState('الكل');

  const [customers, setCustomers] = useState<PosCustomer[]>(POS_CUSTOMERS_MOCK);
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    POS_CUSTOMERS_MOCK[0].id
  );
  const [selectedVehicle, setSelectedVehicle] = useState('');

  const [cart, setCart] = useState<CartLine[]>([
    { product: POS_CATALOG_PRODUCTS[0], qty: 1 },
  ]);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [deliveryFee, setDeliveryFee] = useState(2500);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [discountYer, setDiscountYer] = useState(0);

  const [newCustomerModal, setNewCustomerModal] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerCar, setNewCustomerCar] = useState('');

  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const triggerNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  };

  // خيارات فلاتر المركبات المستخرجة من الكتالوج
  const vehicleOptions = useMemo(() => {
    const brands = new Set<string>();
    const models = new Set<string>();
    for (const p of POS_CATALOG_PRODUCTS) {
      for (const v of p.compatibleVehicles) {
        brands.add(v.brand);
        if (brandFilter === 'الكل' || v.brand === brandFilter) {
          models.add(v.model);
        }
      }
    }
    return {
      brands: ['الكل', ...Array.from(brands)],
      models: ['الكل', ...Array.from(models)],
      years: ['الكل', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
    };
  }, [brandFilter]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return POS_CATALOG_PRODUCTS.filter((p) => {
      if (selectedCategory !== 'الكل' && p.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const hay = `${p.partName} ${p.oemNumber} ${p.sku} ${p.barcode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (brandFilter !== 'الكل' || modelFilter !== 'الكل' || yearFilter !== 'الكل') {
        const yr = yearFilter !== 'الكل' ? Number(yearFilter) : null;
        const matches = p.compatibleVehicles.some((v) => {
          if (brandFilter !== 'الكل' && v.brand !== brandFilter) return false;
          if (modelFilter !== 'الكل' && v.model !== modelFilter) return false;
          if (yr !== null && (yr < v.yearFrom || yr > v.yearTo)) return false;
          return true;
        });
        if (!matches) return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategory, brandFilter, modelFilter, yearFilter]);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  const addToCart = (product: PosCatalogProduct) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        if (existing.qty >= product.availableStock) {
          triggerNotice('الكمية المطلوبة وصلت للحد المتاح بالمخزون');
          return prev;
        }
        return prev.map((l) =>
          l.product.id === product.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) => {
          if (l.product.id !== productId) return l;
          const next = l.qty + delta;
          if (next > l.product.availableStock) return l;
          return { ...l, qty: next };
        })
        .filter((l) => l.qty > 0)
    );
  };

  const removeLine = (productId: string) => {
    setCart((prev) => prev.filter((l) => l.product.id !== productId));
  };

  const subtotalYer = cart.reduce((s, l) => s + l.product.priceYer * l.qty, 0);
  const effectiveDeliveryFee = deliveryMethod === 'delivery' ? Math.max(0, deliveryFee) : 0;
  const effectiveDiscount = Math.min(Math.max(0, discountYer), subtotalYer);
  const grandTotalYer = subtotalYer + effectiveDeliveryFee - effectiveDiscount;
  const totalCartItems = cart.reduce((s, l) => s + l.qty, 0);

  const handleAddCustomer = () => {
    if (!newCustomerName.trim() || !newCustomerPhone.trim()) return;
    const created: PosCustomer = {
      id: `cust-${Date.now()}`,
      name: newCustomerName.trim(),
      phone: newCustomerPhone.trim(),
      city: 'صنعاء',
      savedVehicles: newCustomerCar.trim() ? [newCustomerCar.trim()] : [],
    };
    setCustomers((prev) => [created, ...prev]);
    setSelectedCustomerId(created.id);
    setSelectedVehicle(created.savedVehicles[0] || '');
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewCustomerCar('');
    setNewCustomerModal(false);
    triggerNotice(`تمت إضافة العميل «${created.name}» بنجاح`);
  };

  const handleConfirmOrder = (asDraft: boolean) => {
    if (cart.length === 0) {
      triggerNotice('أضف قطعة واحدة على الأقل إلى الفاتورة');
      return;
    }
    triggerNotice(
      asDraft
        ? 'تم حفظ الطلب كمسودة بنجاح'
        : `تم تأكيد الطلب وإصدار الفاتورة بقيمة ${formatYER(grandTotalYer)}`
    );
    if (!asDraft) {
      setCart([]);
      setDiscountYer(0);
      setMobileCartOpen(false);
    }
  };

  const renderCartSummaryContent = () => (
    <div className="flex flex-col h-full">
      {/* رأس ملخص الفاتورة */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-[15.5px] font-black text-[#0F172A]">
            ملخص الطلب والفاتورة
          </h2>
          <p className="text-[11px] text-slate-400 font-semibold">
            {totalCartItems} قطعة مختارة • بدون ضريبة مضافة
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileCartOpen(false)}
          className="lg:hidden w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
        {/* اختيار العميل والسيارة */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-bold text-slate-600">
              العميل
            </label>
            <button
              type="button"
              onClick={() => setNewCustomerModal(true)}
              className="text-[11.5px] font-bold text-[#0F6D56] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              عميل جديد
            </button>
          </div>
          <select
            value={selectedCustomerId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedCustomerId(id);
              const found = customers.find((c) => c.id === id);
              setSelectedVehicle(found?.savedVehicles[0] || '');
            }}
            className="w-full px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[12.5px] font-bold text-slate-800 focus:outline-none focus:border-[#127A60]"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.phone !== '—' ? `(${c.phone})` : ''}
              </option>
            ))}
          </select>

          {selectedCustomer && selectedCustomer.savedVehicles.length > 0 && (
            <select
              value={selectedVehicle}
              onChange={(e) => setSelectedVehicle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F4F8F6] border border-[#DCEAE3] text-[12px] font-bold text-[#0F6D56] focus:outline-none"
            >
              {selectedCustomer.savedVehicles.map((v) => (
                <option key={v} value={v}>
                  السيارة: {v}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* قائمة القطع المضافة */}
        <div className="space-y-2">
          <p className="text-[12px] font-bold text-slate-600">القطع المضافة</p>
          {cart.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFB] py-8 text-center text-[12px] text-slate-400 font-semibold">
              اضغط «+ إضافة» على أي قطعة لإدراجها هنا
            </div>
          ) : (
            <div className="space-y-2">
              {cart.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="rounded-xl bg-[#F8FAFB] border border-slate-200/70 p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-bold text-[#0F172A] truncate">
                      {product.partName}
                    </p>
                    <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                      {formatYER(product.priceYer)} × {qty} ={' '}
                      <span className="text-[#0F6D56] font-black">
                        {formatYER(product.priceYer * qty)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-[#E6F5EE] hover:text-[#0F6D56] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-[12px] font-black text-[#0F172A]">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, -1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-amber-50 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLine(product.id)}
                      className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                      aria-label="حذف القطعة"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* التبديل بين استلام / توصيل */}
        <div className="space-y-2">
          <p className="text-[12px] font-bold text-slate-600">طريقة التسليم</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDeliveryMethod('pickup')}
              className={`py-2 px-3 rounded-xl text-[12px] font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                deliveryMethod === 'pickup'
                  ? 'bg-[#0F6D56] text-white border-[#0F6D56]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-[#F4F8F6]'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              استلام من المحل
            </button>
            <button
              type="button"
              onClick={() => setDeliveryMethod('delivery')}
              className={`py-2 px-3 rounded-xl text-[12px] font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                deliveryMethod === 'delivery'
                  ? 'bg-[#0F6D56] text-white border-[#0F6D56]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-[#F4F8F6]'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              توصيل للمنزل
            </button>
          </div>
          {deliveryMethod === 'delivery' && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="text-[11.5px] font-semibold text-slate-500">
                رسوم التوصيل (ر.ي)
              </label>
              <input
                type="number"
                min={0}
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(Number(e.target.value) || 0)}
                className="w-28 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[12px] font-bold text-slate-800 text-left focus:outline-none focus:border-[#127A60]"
                dir="ltr"
              />
            </div>
          )}
        </div>

        {/* طريقة الدفع */}
        <div className="space-y-2">
          <p className="text-[12px] font-bold text-slate-600">طريقة الدفع</p>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { key: 'cash', label: 'نقداً بالمحل' },
                { key: 'bank_transfer', label: 'تحويل بنكي' },
                { key: 'cash_on_delivery', label: 'عند الاستلام' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setPaymentMethod(opt.key)}
                className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                  paymentMethod === opt.key
                    ? 'bg-[#E6F5EE] text-[#0D6B54] border-[#0F6D56]'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* الخصم */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <label className="text-[12px] font-bold text-slate-600">
            خصم خاص (ر.ي)
          </label>
          <input
            type="number"
            min={0}
            value={discountYer}
            onChange={(e) => setDiscountYer(Number(e.target.value) || 0)}
            className="w-32 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[12.5px] font-bold text-slate-800 text-left focus:outline-none focus:border-[#127A60]"
            dir="ltr"
          />
        </div>
      </div>

      {/* الإجماليات وأزرار التأكيد */}
      <div className="p-4 sm:p-5 border-t border-slate-100 bg-[#FCFEFD] space-y-3">
        <div className="space-y-1.5 text-[12.5px]">
          <div className="flex justify-between text-slate-600 font-semibold">
            <span>المجموع الفرعي</span>
            <span>{formatYER(subtotalYer)}</span>
          </div>
          {effectiveDeliveryFee > 0 && (
            <div className="flex justify-between text-slate-600 font-semibold">
              <span>التوصيل</span>
              <span>{formatYER(effectiveDeliveryFee)}</span>
            </div>
          )}
          {effectiveDiscount > 0 && (
            <div className="flex justify-between text-rose-600 font-semibold">
              <span>الخصم</span>
              <span>- {formatYER(effectiveDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-slate-200 text-[16px] font-black text-[#0F172A]">
            <span>الإجمالي النهائي</span>
            <span className="text-[#0F6D56]">{formatYER(grandTotalYer)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <button
            type="button"
            onClick={() => handleConfirmOrder(false)}
            className="sm:col-span-8 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gradient-to-l from-[#127A60] to-[#0C5A47] hover:from-[#148A6D] hover:to-[#0E6852] text-white text-[12.5px] font-bold shadow-md shadow-[#0F6D56]/20 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>تأكيد الطلب وإصدار الفاتورة</span>
          </button>
          <button
            type="button"
            onClick={() => handleConfirmOrder(true)}
            className="sm:col-span-4 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-[12px] font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>مسودة</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {notice && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-[12.5px] font-bold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* 1. الشريط العلوي لتحديد نوع الطلب */}
      <header className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'pos', label: 'مبيعات المحل (POS)', icon: Store },
              { key: 'phone_whatsapp', label: 'طلب هاتف / واتساب', icon: MessageCircle },
              { key: 'external', label: 'طلب خارجي', icon: Globe },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = channel === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setChannel(item.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0F6D56] text-white border-[#0F6D56] shadow-sm shadow-[#0F6D56]/20'
                    : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:bg-[#F4F8F6] hover:text-[#0F6D56]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setNewCustomerModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E6F5EE] border border-[#C7E4D8] text-[#0D6B54] hover:bg-[#D7EEE3] text-[12px] font-bold transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ عميل جديد</span>
        </button>
      </header>

      {/* 2. التخطيط الثنائي (62% كتالوج / 38% فاتورة -> 12 عموداً: 7 / 5 تقريباً 60/40) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* العمود الأيمن: البحث وفلترة السيارة وشبكة المنتجات */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-4 space-y-3">
            {/* بحث فوري */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم القطعة، رقم OEM، SKU، أو الباركود..."
                className="w-full pr-10 pl-10 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[12.5px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#127A60] focus:ring-2 focus:ring-[#127A60]/15"
              />
              <Barcode className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* فلترة فورية بالسيارة */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={brandFilter}
                onChange={(e) => {
                  setBrandFilter(e.target.value);
                  setModelFilter('الكل');
                }}
                aria-label="ماركة السيارة"
                className="px-3 py-2 rounded-xl bg-[#F4F8F6] border border-[#DCEAE3] text-[12px] font-bold text-[#0F6D56] focus:outline-none"
              >
                {vehicleOptions.brands.map((b) => (
                  <option key={b} value={b}>
                    الماركة: {b}
                  </option>
                ))}
              </select>

              <select
                value={modelFilter}
                onChange={(e) => setModelFilter(e.target.value)}
                aria-label="موديل السيارة"
                className="px-3 py-2 rounded-xl bg-[#F4F8F6] border border-[#DCEAE3] text-[12px] font-bold text-[#0F6D56] focus:outline-none"
              >
                {vehicleOptions.models.map((m) => (
                  <option key={m} value={m}>
                    الموديل: {m}
                  </option>
                ))}
              </select>

              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="سنة الصنع"
                className="px-3 py-2 rounded-xl bg-[#F4F8F6] border border-[#DCEAE3] text-[12px] font-bold text-[#0F6D56] focus:outline-none"
              >
                {vehicleOptions.years.map((y) => (
                  <option key={y} value={y}>
                    السنة: {y}
                  </option>
                ))}
              </select>
            </div>

            {/* شرائح التصنيفات */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {POS_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F6D56] text-white border-[#0F6D56]'
                        : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:border-[#C7E4D8] hover:text-[#0F6D56]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* شبكة بطاقات القطع */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200/80 p-12 text-center text-[13px] font-bold text-slate-500">
              لا توجد قطع متوافقة مع البحث والمركبة المحددة
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {filteredProducts.map((product) => {
                const inCartQty =
                  cart.find((l) => l.product.id === product.id)?.qty ?? 0;
                const isLow = product.availableStock <= 5;

                return (
                  <div
                    key={product.id}
                    className="rounded-2xl bg-white border border-slate-200/80 hover:border-[#A7D8C5] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 flex flex-col justify-between gap-3 transition-all"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            product.condition === 'new_original'
                              ? 'bg-[#E6F5EE] text-[#0D6B54] border-[#C7E4D8]'
                              : 'bg-blue-50 text-blue-700 border-blue-200/70'
                          }`}
                        >
                          {product.condition === 'new_original'
                            ? 'أصلي'
                            : 'تجاري ممتاز'}
                        </span>
                        <span
                          className={`text-[10.5px] font-bold ${
                            isLow ? 'text-amber-600' : 'text-slate-500'
                          }`}
                        >
                          المتاح: {product.availableStock}
                        </span>
                      </div>

                      <h3 className="text-[13.5px] font-bold text-[#0F172A] leading-snug">
                        {product.partName}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-semibold">
                        OEM: {product.oemNumber} • {product.shelfLocation}
                      </p>
                      <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                        <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {product.compatibleVehicles
                            .map((v) => `${v.brand} ${v.model} (${v.yearFrom}-${v.yearTo})`)
                            .join(' • ')}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="text-[15px] font-black text-[#0F6D56]">
                        {formatYER(product.priceYer)}
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F6D56] hover:bg-[#0B5341] text-white text-[11.5px] font-bold transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                        <span>
                          إضافة{inCartQty > 0 ? ` (${inCartQty})` : ''}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* العمود الأيسر: ملخص الطلب والفاتورة (ثابت في الحاسوب) */}
        <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden lg:sticky lg:top-6 max-h-[calc(100vh-110px)]">
          {renderCartSummaryContent()}
        </aside>
      </div>

      {/* شريط السلة العائم للجوال والتابلت الصغير (< lg) */}
      <div className="lg:hidden fixed bottom-16 inset-x-3 z-30">
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="w-full py-3 px-4 rounded-2xl bg-gradient-to-l from-[#127A60] to-[#0A4E3D] text-white shadow-xl flex items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2 text-[13px] font-bold">
            <ShoppingBag className="w-4 h-4" />
            عرض الفاتورة • {totalCartItems} قطع
          </span>
          <span className="text-[14px] font-black">
            {formatYER(grandTotalYer)}
          </span>
        </button>
      </div>

      {/* Bottom Sheet للسلة في الجوال */}
      {mobileCartOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[95] bg-slate-950/60 flex items-end"
          onClick={() => setMobileCartOpen(false)}
        >
          <div
            className="w-full max-h-[88vh] rounded-t-3xl bg-white shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {renderCartSummaryContent()}
          </div>
        </div>
      )}

      {/* نافذة إضافة عميل جديد سريع */}
      {newCustomerModal && (
        <div
          className="fixed inset-0 z-[95] bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setNewCustomerModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-black text-[#0F172A]">
                إضافة عميل جديد سريع
              </h3>
              <button
                type="button"
                onClick={() => setNewCustomerModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={newCustomerName}
                onChange={(e) => setNewCustomerName(e.target.value)}
                placeholder="اسم العميل الكامل أو الورشة"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[13px] focus:outline-none focus:border-[#127A60]"
              />
              <input
                type="tel"
                value={newCustomerPhone}
                onChange={(e) => setNewCustomerPhone(e.target.value)}
                placeholder="رقم الهاتف (مثال: 777123456)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[13px] focus:outline-none focus:border-[#127A60]"
                dir="ltr"
              />
              <input
                type="text"
                value={newCustomerCar}
                onChange={(e) => setNewCustomerCar(e.target.value)}
                placeholder="السيارة (اختياري - مثال: تويوتا كورولا 2018)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[13px] focus:outline-none focus:border-[#127A60]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewCustomerModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-[12.5px] font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleAddCustomer}
                className="px-4 py-2 rounded-xl bg-[#0F6D56] text-white text-[12.5px] font-bold cursor-pointer"
              >
                حفظ واختيار العميل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};