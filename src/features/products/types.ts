export interface ProductImage {
  id: string;
  url: string;
  alt: string;
}

export interface ProductDetails {
  id: string;
  name: string;
  brand: string;
  partNumber: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  compatibility: string;
  description: string;
  images: ProductImage[];
}