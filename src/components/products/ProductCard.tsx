'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { formatCurrency, calculateSavings } from '@/lib/utils';
import { Star, Plus, Minus, ShoppingCart } from 'lucide-react';

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { items, addToCart, updateQuantity } = useCart();
  const cartItem = items.find((i) => i.product_id === product.id);

  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = !isOutOfStock && product.stock_quantity <= (product.low_stock_threshold || 10);
  const savings = calculateSavings(product.original_price, product.selling_price);

  return (
    <div className="group flex flex-col bg-white rounded-2xl border border-gray-200/80 hover:border-brand-300 shadow-xs hover:shadow-card transition-all duration-200 overflow-hidden relative">
      {/* Badges Overlay */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start">
        {savings.percentage > 0 && (
          <span className="bg-accent-600 text-white text-[11px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
            {savings.percentage}% OFF
          </span>
        )}
        {isOutOfStock ? (
          <span className="bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-xs">
            Out of Stock
          </span>
        ) : isLowStock ? (
          <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-xs">
            Only {product.stock_quantity} left
          </span>
        ) : null}
      </div>

      {/* Product Image */}
      <Link
        href={`/products/${product.slug}`}
        className="relative w-full pt-[80%] bg-gray-50 overflow-hidden block"
      >
        <Image
          src={product.image_url || '/placeholder.png'}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Content */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1">
        {/* Rating and category */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
          <span className="font-medium text-gray-400 truncate max-w-[120px]">
            {product.category?.name || 'Fresh Item'}
          </span>
          <div className="flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded text-amber-700 font-semibold text-[11px]">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{product.rating ? product.rating.toFixed(1) : '4.5'}</span>
            <span className="text-gray-400 text-[10px]">({product.reviews_count || 24})</span>
          </div>
        </div>

        {/* Product Name */}
        <Link
          href={`/products/${product.slug}`}
          className="font-bold text-sm text-gray-900 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug mb-1"
          title={product.name}
        >
          {product.name}
        </Link>

        {/* Unit / Weight */}
        <div className="text-xs text-gray-500 font-medium mb-3">
          {product.unit}
        </div>

        {/* Price & Action Row */}
        <div className="mt-auto pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-black text-brand-700 leading-tight">
              {formatCurrency(product.selling_price)}
            </span>
            {product.original_price > product.selling_price && (
              <span className="text-xs text-gray-400 line-through">
                MRP {formatCurrency(product.original_price)}
              </span>
            )}
          </div>

          {/* Add / Quantity Button */}
          <div className="shrink-0">
            {isOutOfStock ? (
              <button
                disabled
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed"
              >
                Unavailable
              </button>
            ) : cartItem ? (
              <div className="flex items-center border-2 border-brand-600 rounded-lg bg-brand-50 overflow-hidden shadow-xs">
                <button
                  onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                  className="px-2 py-1 text-brand-700 hover:bg-brand-100 transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-xs font-bold text-brand-900">
                  {cartItem.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                  disabled={cartItem.quantity >= product.stock_quantity}
                  className="px-2 py-1 text-brand-700 hover:bg-brand-100 disabled:opacity-40 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => addToCart(product, 1)}
                className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors shadow-xs"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>ADD</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
