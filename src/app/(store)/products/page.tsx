import React, { Suspense } from 'react';
import { DbService } from '@/lib/db-service';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ProductsFilterController } from '@/components/products/ProductsFilterController';
import Spinner from '@/components/ui/Spinner';

export interface ProductsPageProps {
  searchParams: {
    q?: string;
    category?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    featured?: string;
    bestSeller?: string;
  };
}

export const dynamic = 'force-dynamic';

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const query = searchParams.q;
  const categorySlug = searchParams.category;
  const sort = searchParams.sort || 'newest';
  const minPrice = searchParams.minPrice ? Number(searchParams.minPrice) : 0;
  const maxPrice = searchParams.maxPrice ? Number(searchParams.maxPrice) : 5000;
  const isFeatured = searchParams.featured === 'true';
  const isBestSeller = searchParams.bestSeller === 'true';

  const [categories, products] = await Promise.all([
    DbService.getCategories(),
    DbService.getProducts({
      searchQuery: query,
      categorySlug,
      sortBy: (sort as any) || 'newest',
      minPrice: minPrice > 0 ? minPrice : undefined,
      maxPrice: maxPrice < 5000 ? maxPrice : undefined,
      isFeatured: isFeatured || undefined,
      isBestSeller: isBestSeller || undefined,
    }),
  ]);

  const activeCategory = categories.find((c) => c.slug === categorySlug);

  const getPageTitle = () => {
    if (query) return `Search results for "${query}"`;
    if (activeCategory) return activeCategory.name;
    if (isFeatured) return 'Featured Grocery Essentials';
    if (isBestSeller) return 'Best Seller Items';
    return 'All Supermarket Products';
  };

  return (
    <div className="space-y-6">
      {/* Title & Count Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            {getPageTitle()}
          </h1>
          {activeCategory?.description && (
            <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
              {activeCategory.description}
            </p>
          )}
        </div>
        <div className="bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold px-3 py-1.5 rounded-full">
          Showing {products.length} {products.length === 1 ? 'item' : 'items'}
        </div>
      </div>

      {/* Main Grid & Filters */}
      <div className="flex flex-col lg:flex-row gap-6">
        <Suspense fallback={<div className="w-64 h-96 bg-white animate-pulse rounded-2xl" />}>
          <ProductsFilterController
            categories={categories}
            selectedCategory={categorySlug}
            priceRange={[minPrice, maxPrice]}
            selectedSort={sort}
          />
        </Suspense>

        <div className="flex-1 min-w-0">
          <ProductGrid products={products} />
        </div>
      </div>
    </div>
  );
}
