import {
  VehicleFilterOption,
  TrustFeature,
  PartCategoryItem,
  CategoryId,
} from '../../types/landing';

export type { CategoryId };

export const GUEST_NAV_ITEMS = [
  { id: 1, label: 'الرئيسية', href: '#hero', isActive: true },
  { id: 2, label: 'الأقسام', href: '#categories', isActive: false },
  { id: 3, label: 'المنتجات', href: '#products', isActive: false },
  { id: 4, label: 'المعارض', href: '#stores', isActive: false },
  { id: 5, label: 'العروض', href: '#offers', isActive: false },
  { id: 6, label: 'تواصل معنا', href: '#contact', isActive: false },
];

export const VEHICLE_FILTERS: VehicleFilterOption[] = [
  {
    id: 'make',
    label: 'الغرفة / القسم',
    defaultValue: 'الكل',
    options: [
      'الكل',
      'غرف النوم',
      'الكنب والصالونات',
      'المجالس العربية',
      'غرف الطعام',
      'الأثاث المكتبي',
      'الخزائن والمطابخ',
      'السجاد والديكور والإنارة',
      'أثاث الحدائق والمداخل',
    ],
  },
  {
    id: 'model',
    label: 'الطراز التصميمي',
    defaultValue: 'الكل',
    options: [
      'الكل',
      'مودرن إيطالي',
      'نيو كلاسيك فاخر',
      'عربي معاصر',
      'كلاسيك فاخر',
      'مكتبي تنفيذي',
      'مودرن دافئ',
    ],
  },
  {
    id: 'year',
    label: 'الخامة الأساسية',
    defaultValue: 'الكل',
    options: [
      'الكل',
      'خشب زان وبلوط',
      'مخمل وبوكلية',
      'رخام ترافرتين',
      'خشب جوز طبيعي',
      'صوف ونحاس',
      'راتان مقاوم للشمس',
    ],
  },
  {
    id: 'condition',
    label: 'التوصيل والتركيب',
    defaultValue: 'الكل',
    options: ['الكل', 'شامل التركيب المجاني', 'جاهز للشحن الفوري', 'تفصيل حسب المقاس'],
  },
];

export const TRUST_FEATURES: TrustFeature[] = [
  { id: 'verified', title: 'ضمان حتى 5 سنوات على الأخشاب', iconType: 'verified' },
  { id: 'compare', title: 'أسعار مصانع ومعارض موثقة', iconType: 'compare' },
  { id: 'delivery', title: 'توصيل وتركيب احترافي للمنزل', iconType: 'delivery' },
  { id: 'support', title: 'استشارات ديكور وتفصيل خاص', iconType: 'support' },
];

export const MAIN_CATEGORIES: PartCategoryItem[] = [
  {
    id: 'bedrooms',
    categoryId: 1,
    title: 'غرف النوم',
    countText: '+140 طقم',
    subtitle: 'أطقم كينج وشبابي',
    imageUrl: '/furniture/bedroom-master.jpg',
    isFeatured: true,
  },
  {
    id: 'sofas',
    categoryId: 2,
    title: 'الكنب والصالونات',
    countText: '+210 قطعة',
    subtitle: 'ركنات وكنب مخمل',
    imageUrl: '/furniture/sofa-velvet.jpg',
    isFeatured: true,
  },
  {
    id: 'majlis',
    categoryId: 3,
    title: 'المجالس العربية',
    countText: '+95 مجلس',
    subtitle: 'ديوان ملكي وعصري',
    imageUrl: '/furniture/majlis-royal.jpg',
  },
  {
    id: 'dining',
    categoryId: 4,
    title: 'غرف الطعام',
    countText: '+80 طقم',
    subtitle: 'رخام ترافرتين وخشب',
    imageUrl: '/furniture/dining-marble.jpg',
  },
  {
    id: 'office',
    categoryId: 5,
    title: 'الأثاث المكتبي',
    countText: '+120 قطعة',
    subtitle: 'مكاتب مدراء وكراسي',
    imageUrl: '/furniture/office-executive.jpg',
  },
  {
    id: 'wardrobes',
    categoryId: 6,
    title: 'الخزائن والمطابخ',
    countText: '+75 تصميم',
    subtitle: 'دواليب مضيئة وجزر مطبخ',
    imageUrl: '/furniture/wardrobe-modern.jpg',
  },
  {
    id: 'decor',
    categoryId: 7,
    title: 'السجاد والديكور',
    countText: '+310 قطعة',
    subtitle: 'ثريات، طاولات، وسجاد',
    imageUrl: '/furniture/decor-chandelier.svg',
  },
  {
    id: 'outdoor',
    categoryId: 8,
    title: 'الحدائق والمداخل',
    countText: '+65 طقم',
    subtitle: 'جلسات خارجية مقاومة',
    imageUrl: '/furniture/outdoor-patio.svg',
  },
];
