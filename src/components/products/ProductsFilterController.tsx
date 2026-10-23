'use client';

import React from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Category } from '@/types';
import { FilterPanel } from './FilterPanel';

export interface ProductsFilterControllerProps {
  categories: Category[];
  selectedCategory?: string;
  priceRange: [number, number];
  selectedSort: string;
}

export function ProductsFilterController({
  categories,
  selectedCategory,
  priceRange,
  selectedSort,
}: ProductsFilterControllerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateFilters = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '' || value === undefined) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    router.push(`${pathname}?${params.toString()}`);
  };

  const handleCategoryChange = (slug: string) => {
    updateFilters({ category: slug || null });
  };

  const handlePriceRangeChange = (range: [number, number]) => {
    updateFilters({
      minPrice: range[0] > 0 ? String(range[0]) : null,
      maxPrice: range[1] < 5000 ? String(range[1]) : null,
    });
  };

  const handleSortChange = (sort: string) => {
    updateFilters({ sort: sort === 'newest' ? null : sort });
  };

  const handleResetFilters = () => {
    router.push(pathname);
  };

  return (
    <FilterPanel
      categories={categories}
      selectedCategory={selectedCategory}
      priceRange={priceRange}
      selectedSort={selectedSort}
      onCategoryChange={handleCategoryChange}
      onPriceRangeChange={handlePriceRangeChange}
      onSortChange={handleSortChange}
      onResetFilters={handleResetFilters}
    />
  );
}

export default ProductsFilterController;
