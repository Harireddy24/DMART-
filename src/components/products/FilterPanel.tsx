'use client';

import React, { useState } from 'react';
import { Category } from '@/types';
import { Filter, SlidersHorizontal, X, RotateCcw } from 'lucide-react';

export interface FilterPanelProps {
  categories: Category[];
  selectedCategory?: string;
  priceRange: [number, number];
  selectedSort: string;
  onCategoryChange: (slug: string) => void;
  onPriceRangeChange: (range: [number, number]) => void;
  onSortChange: (sort: string) => void;
  onResetFilters?: () => void;
}

export function FilterPanel({
  categories,
  selectedCategory,
  priceRange,
  selectedSort,
  onCategoryChange,
  onPriceRangeChange,
  onSortChange,
  onResetFilters,
}: FilterPanelProps) {
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const sortOptions = [
    { label: 'Popular & Featured', value: 'newest' },
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
    { label: 'Biggest Discount', value: 'discount' },
    { label: 'Customer Rating', value: 'rating' },
  ];

  const handleMinPrice = (val: number) => {
    onPriceRangeChange([val, priceRange[1]]);
  };

  const handleMaxPrice = (val: number) => {
    onPriceRangeChange([priceRange[0], val]);
  };

  const filterContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-brand-600" />
          <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wide">
            Filters &amp; Sort
          </h3>
        </div>
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="text-xs text-brand-600 hover:text-brand-800 font-semibold flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      {/* Sort Options */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
          Sort By
        </h4>
        <div className="space-y-2">
          {sortOptions.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer hover:text-brand-700"
            >
              <input
                type="radio"
                name="sort_option"
                checked={selectedSort === opt.value}
                onChange={() => onSortChange(opt.value)}
                className="w-4 h-4 text-brand-600 focus:ring-brand-500 border-gray-300"
              />
              <span className={selectedSort === opt.value ? 'font-semibold text-brand-700' : ''}>
                {opt.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="pt-4 border-t border-gray-200">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
          Categories
        </h4>
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer hover:text-brand-700">
            <input
              type="radio"
              name="category_filter"
              checked={!selectedCategory}
              onChange={() => onCategoryChange('')}
              className="w-4 h-4 text-brand-600 focus:ring-brand-500 border-gray-300"
            />
            <span className={!selectedCategory ? 'font-semibold text-brand-700' : ''}>
              All Categories
            </span>
          </label>

          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer hover:text-brand-700"
            >
              <input
                type="radio"
                name="category_filter"
                checked={selectedCategory === cat.slug}
                onChange={() => onCategoryChange(cat.slug)}
                className="w-4 h-4 text-brand-600 focus:ring-brand-500 border-gray-300"
              />
              <span
                className={selectedCategory === cat.slug ? 'font-semibold text-brand-700' : ''}
              >
                {cat.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-4 border-t border-gray-200">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
          Price Range (₹)
        </h4>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <span className="text-[10px] text-gray-400 block mb-1">Min (₹)</span>
            <input
              type="number"
              min={0}
              max={priceRange[1]}
              value={priceRange[0]}
              onChange={(e) => handleMinPrice(Number(e.target.value))}
              className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-brand-600"
            />
          </div>
          <span className="text-gray-400 mt-4">-</span>
          <div className="flex-1">
            <span className="text-[10px] text-gray-400 block mb-1">Max (₹)</span>
            <input
              type="number"
              min={priceRange[0]}
              max={5000}
              value={priceRange[1]}
              onChange={(e) => handleMaxPrice(Number(e.target.value))}
              className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-brand-600"
            />
          </div>
        </div>
        <div className="mt-3">
          <input
            type="range"
            min={0}
            max={2000}
            step={20}
            value={priceRange[1]}
            onChange={(e) => handleMaxPrice(Number(e.target.value))}
            className="w-full accent-brand-600 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-gray-400">
            <span>₹0</span>
            <span>Up to ₹{priceRange[1]}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setIsOpenMobile(true)}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 shadow-xs"
        >
          <SlidersHorizontal className="w-4 h-4 text-brand-600" />
          <span>Filter &amp; Sort Products</span>
        </button>
      </div>

      {/* Desktop Sidebar Panel */}
      <aside className="hidden lg:block w-64 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs h-fit sticky top-24">
        {filterContent}
      </aside>

      {/* Mobile Bottom Sheet / Modal */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsOpenMobile(false)}
          />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-xl p-6 z-10 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex justify-end mb-2">
                <button
                  onClick={() => setIsOpenMobile(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {filterContent}
            </div>
            <button
              onClick={() => setIsOpenMobile(false)}
              className="mt-6 w-full py-2.5 bg-brand-600 text-white text-sm font-bold rounded-xl"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default FilterPanel;
