import { YemenPaymentChannel } from '../types';

export interface GovernorateConfig {
  id: string;
  nameAr: string;
  isMainHub: boolean;
  shippingFeeYer: number;
  etaText: string;
  districts: string[];
}

export const YEMEN_GOVERNORATES: GovernorateConfig[] = [
  {
    id: 'sanaa',
    nameAr: 'أمانة العاصمة (صنعاء)',
    isMainHub: true,
    shippingFeeYer: 1500,
    etaText: 'توصيل سريع خلال 2 - 4 ساعات',
    districts: [
      'حدة / السبعين',
      'شارع تعز / الصافية',
      'التحرير / وسط المدينة',
      'الستين / مذبح / شملان',
      'شعوب / الحصبة / الجراف',
      'معين / السنينة',
    ],
  },
  {
    id: 'aden',
    nameAr: 'عدن',
    isMainHub: true,
    shippingFeeYer: 3500,
    etaText: 'شحن خلال 24 - 48 ساعة',
    districts: ['كريتر', 'المنصورة', 'الشيخ عثمان', 'خور مكسر', 'المعلا', 'التواهي'],
  },
  {
    id: 'taiz',
    nameAr: 'تعز',
    isMainHub: false,
    shippingFeeYer: 3000,
    etaText: 'شحن خلال 24 - 48 ساعة عبر مكاتب النقل',
    districts: ['القاهرة', 'المظفر', 'صالة', 'الحوبان', 'التربة'],
  },
  {
    id: 'ibb',
    nameAr: 'إب',
    isMainHub: false,
    shippingFeeYer: 2500,
    etaText: 'شحن خلال 24 ساعة',
    districts: ['الظهار', 'المشنة', 'جبلة', 'يريم', 'القاعدة'],
  },
  {
    id: 'hodeidah',
    nameAr: 'الحديدة',
    isMainHub: false,
    shippingFeeYer: 3000,
    etaText: 'شحن خلال 24 - 48 ساعة',
    districts: ['الحوك', 'الميناء', 'الحالي', 'باجل'],
  },
  {
    id: 'hadramout',
    nameAr: 'حضرموت (المكلا / سيئون)',
    isMainHub: false,
    shippingFeeYer: 4500,
    etaText: 'شحن خلال 48 - 72 ساعة',
    districts: ['المكلا', 'فوه', 'الشحر', 'سيئون', 'تريم'],
  },
  {
    id: 'dhamar',
    nameAr: 'ذمار',
    isMainHub: false,
    shippingFeeYer: 2000,
    etaText: 'توصيل في نفس اليوم أو اليوم التالي',
    districts: ['مدينة ذمار', 'معبر', 'عنس'],
  },
  {
    id: 'marib',
    nameAr: 'مأرب',
    isMainHub: false,
    shippingFeeYer: 3500,
    etaText: 'شحن خلال 24 - 48 ساعة',
    districts: ['مدينة مأرب', 'الوادي'],
  },
];

export interface PaymentChannelMeta {
  id: YemenPaymentChannel;
  title: string;
  subtitle: string;
  badge?: string;
  kind: 'wallet' | 'bank' | 'cod' | 'credit';
  supportsSplit: boolean;
  bankAccountNumber?: string;
  bankAccountName?: string;
}

export const YEMEN_PAYMENT_CHANNELS: PaymentChannelMeta[] = [
  {
    id: 'jawali',
    title: 'محفظة جوالي (Jawali)',
    subtitle: 'دفع إلكتروني فوري بكود الشراء — تأكيد تلقائي ومباشر',
    badge: 'الأسرع والأكثر استخداماً',
    kind: 'wallet',
    supportsSplit: true,
  },
  {
    id: 'onecash',
    title: 'محفظة ون كاش (OneCash)',
    subtitle: 'خصم آمن وفوري من رصيدك في ون كاش',
    badge: 'تأكيد فوري',
    kind: 'wallet',
    supportsSplit: true,
  },
  {
    id: 'floosak',
    title: 'محفظة فلوسك (Floosak)',
    subtitle: 'دفع سريع ومباشر عبر محفظة فلوسك',
    kind: 'wallet',
    supportsSplit: true,
  },
  {
    id: 'kuraimi_deposit',
    title: 'إيداع / تحويل بنك الكريمي (حاسب / إم فلوس)',
    subtitle: 'حوّل لحساب المنصة وارفق رقم السند وصورة الإشعار للمطابقة',
    badge: 'مفضل للمبالغ الكبيرة',
    kind: 'bank',
    supportsSplit: true,
    bankAccountNumber: '3048912550',
    bankAccountName: 'شركة غيار لقطع الغيار المحدودة (حساب مميز)',
  },
  {
    id: 'cod',
    title: 'الدفع نقداً عند الاستلام (COD)',
    subtitle: 'ادفع للمندوب نقداً بعد فحص الطرد والتأكد من الختم الأمني',
    badge: 'متاح داخل المدن',
    kind: 'cod',
    supportsSplit: false,
  },
  {
    id: 'workshop_credit',
    title: 'الحساب الآجل للورش المعتمدة (B2B Credit)',
    subtitle: 'تقييد الفاتورة على سقف الورشة الائتماني بتسوية كل 15 يوماً',
    badge: 'خاص بالورش',
    kind: 'credit',
    supportsSplit: false,
  },
];