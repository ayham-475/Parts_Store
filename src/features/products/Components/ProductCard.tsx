import React from 'react';
import { Star } from 'lucide-react';
import Link from 'next/link';
// 1. تعريف واجهة البيانات (Interface) لخصائص المكون
export interface ProductCardProps {
  id?: number;
  storeName: string;
  productName: string;
  price: number;
  rating: number;
  reviews: number;
  imageIcon: string;
}

// 2. تطبيق الواجهة على المكون باستخدام React.FC
const ProductCard: React.FC<ProductCardProps> = ({ 
  id,
  storeName, 
  productName, 
  price, 
  rating, 
  reviews, 
  imageIcon 
}) => {
  return (
    <div className="relative flex flex-col h-full bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer group">
      {/* اسم المتجر */}
      <span className="absolute top-4 right-4 bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-full z-10">
        {storeName}
      </span>

      {/* صورة المنتج */}
      <div className="bg-gray-50 rounded-full w-36 h-36 mx-auto flex items-center justify-center mb-6 mt-4 relative overflow-hidden group-hover:bg-blue-50 transition-colors duration-300">
        <span className="text-6xl">{imageIcon}</span>
      </div>

      {/* تفاصيل المنتج */}
      <div className="text-center mt-auto flex flex-col items-center">
        <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
          {productName}
        </h3>
        
        {/* التقييم */}
        <div className="flex justify-center items-center gap-2 mb-4">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={14} fill={i < Math.floor(rating) ? "currentColor" : "none"} />
            ))}
          </div>
          <span className="text-xs text-gray-400 font-medium">({reviews} تقييم)</span>
        </div>

        {/* السعر */}
        <div className="text-2xl font-black text-slate-900 mb-5">
          ${price.toFixed(2)}
        </div>

        {/* زر التفاصيل */}
<Link href={`/products/${id}`}>             
         <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-bold transition-colors active:scale-95">
          تفاصيل
        </button>
        </Link>
      
      </div>
    </div>
  );
};

export default ProductCard;