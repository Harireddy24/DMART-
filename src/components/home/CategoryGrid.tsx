import React from 'react';
import Link from 'next/link';
import { Category } from '@/types';
import {
  ShoppingBag,
  Apple,
  Milk,
  Cookie,
  Coffee,
  HeartPulse,
  Sparkles,
  Home,
  Tag,
} from 'lucide-react';

export interface CategoryGridProps {
  categories: Category[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  const iconMap: Record<string, React.ReactNode> = {
    ShoppingBag: <ShoppingBag className="w-7 h-7" />,
    Apple: <Apple className="w-7 h-7" />,
    Milk: <Milk className="w-7 h-7" />,
    Cookie: <Cookie className="w-7 h-7" />,
    Coffee: <Coffee className="w-7 h-7" />,
    HeartPulse: <HeartPulse className="w-7 h-7" />,
    Sparkles: <Sparkles className="w-7 h-7" />,
    Home: <Home className="w-7 h-7" />,
  };

  const bgColors = [
    'bg-emerald-50 text-emerald-700 border-emerald-100 hover:border-emerald-300',
    'bg-amber-50 text-amber-700 border-amber-100 hover:border-amber-300',
    'bg-blue-50 text-blue-700 border-blue-100 hover:border-blue-300',
    'bg-orange-50 text-orange-700 border-orange-100 hover:border-orange-300',
    'bg-purple-50 text-purple-700 border-purple-100 hover:border-purple-300',
    'bg-pink-50 text-pink-700 border-pink-100 hover:border-pink-300',
    'bg-teal-50 text-teal-700 border-teal-100 hover:border-teal-300',
    'bg-indigo-50 text-indigo-700 border-indigo-100 hover:border-indigo-300',
  ];

  return (
    <section className="my-8 sm:my-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Shop By Category
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium">
            Handpicked everyday grocery essentials at best supermarket rates
          </p>
        </div>
        <Link
          href="/products"
          className="text-xs sm:text-sm font-bold text-brand-600 hover:text-brand-800 transition-colors"
        >
          View All &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {categories.slice(0, 8).map((cat, idx) => {
          const icon = (cat.icon_name && iconMap[cat.icon_name]) || <Tag className="w-7 h-7" />;
          const colorClass = bgColors[idx % bgColors.length];

          return (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className={`flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl border transition-all duration-200 hover:shadow-card hover:-translate-y-0.5 group ${colorClass}`}
            >
              <div className="w-12 h-12 rounded-xl bg-white/80 shadow-xs flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                {icon}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-xs sm:text-sm text-gray-900 group-hover:text-brand-700 transition-colors line-clamp-1">
                  {cat.name}
                </h3>
                <span className="text-[11px] text-gray-500 font-medium group-hover:underline">
                  Explore deals
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default CategoryGrid;
