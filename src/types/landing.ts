export type CategoryId =
  | 'bedrooms'
  | 'sofas'
  | 'majlis'
  | 'dining'
  | 'office'
  | 'wardrobes'
  | 'decor'
  | 'outdoor';

export interface NavItem {
  id: string | number;
  label: string;
  href: string;
  isActive?: boolean;
}

export interface VehicleFilterOption {
  id: 'make' | 'model' | 'year' | 'condition';
  label: string;
  defaultValue: string;
  options: string[];
}

export interface TrustFeature {
  id: string;
  title: string;
  iconType: 'verified' | 'compare' | 'delivery' | 'support';
}

export interface PartCategoryItem {
  id: CategoryId;
  categoryId: number;
  title: string;
  countText: string;
  subtitle?: string;
  imageUrl?: string;
  isFeatured?: boolean;
}

export interface CategoryItem {
  id: CategoryId;
  name: string;
  slug: string;
  description?: string;
  iconName?: string;
}

export type PartIllustrationType =
  | 'orange-filter'
  | 'brake-disc'
  | 'battery'
  | 'black-filter'
  | 'spark-plug';

export interface FooterLinkGroup {
  id: string;
  title: string;
  links: { label: string; href: string }[];
}
