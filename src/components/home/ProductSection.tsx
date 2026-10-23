import React from 'react';
import Link from 'next/link';
import { Product } from '@/types';
import { ProductCard } from '@/components/products/ProductCard';
import { ChevronRight } from 'lucide-react';

export interface ProductSectionProps {
  title: string;
  subtitle?: string;
  products: Product[];
  viewAllLink: string;
}

export function ProductSection({
  title,
  subtitle,
  products,
  viewAllLink,
}: ProductSectionProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="my-8 sm:my-12">
      {/* Header */}
      <div className="flex items-end justify-between mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-gray-500 font-medium">{subtitle}</p>
          )}
        </div>
        <Link
          href={viewAllLink}
          className="flex items-center gap-1 text-xs sm:text-sm font-bold text-brand-600 hover:text-brand-800 transition-colors shrink-0"
        >
          <span>View All</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Responsive layout: scrollable horizontal row on small screens, 4-col grid on lg */}
      <div className="flex lg:grid lg:grid-cols-4 gap-4 overflow-x-auto pb-4 lg:pb-0 scrollbar-thin scrollbar-thumb-gray-200">
        {products.map((product) => (
          <div key={product.id} className="min-w-[220px] sm:min-w-[260px] lg:min-w-0 flex-1 shrink-0 lg:shrink">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default ProductSection;
