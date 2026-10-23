'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { formatCurrency, calculateSavings } from '@/lib/utils';
import {
  Star,
  Plus,
  Minus,
  ShoppingCart,
  ShieldCheck,
  Truck,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

export interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { items, addToCart, updateQuantity, setIsCartOpen } = useCart();
  const [selectedImage, setSelectedImage] = useState<string>(
    product.image_url || '/placeholder.png'
  );
  const [addQty, setAddQty] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const cartItem = items.find((i) => i.product_id === product.id);
  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = !isOutOfStock && product.stock_quantity <= (product.low_stock_threshold || 10);
  const savings = calculateSavings(product.original_price, product.selling_price);

  const allImages = [
    product.image_url,
    ...(product.additional_images || []),
  ].filter(Boolean) as string[];

  const handleAddToCart = () => {
    const res = addToCart(product, addQty);
    if (res.success) {
      setFeedback('Item added to cart!');
      setTimeout(() => setFeedback(null), 2500);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs">
      {/* Left Column: Image Gallery */}
      <div className="flex flex-col gap-4">
        {/* Main Display Image */}
        <div className="relative w-full pt-[85%] bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 shadow-inner">
          <Image
            src={selectedImage}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />

          {savings.percentage > 0 && (
            <span className="absolute top-4 left-4 bg-accent-600 text-white text-xs font-black px-2.5 py-1 rounded-lg shadow-md">
              {savings.percentage}% OFF
            </span>
          )}
        </div>

        {/* Thumbnail Selector */}
        {allImages.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(img)}
                className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                  selectedImage === img
                    ? 'border-brand-600 ring-2 ring-brand-100'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Image
                  src={img}
                  alt={`${product.name} thumbnail ${idx + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Column: Product Information & Purchase Actions */}
      <div className="flex flex-col justify-between">
        <div className="space-y-4">
          {/* Category & SKU */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="uppercase tracking-wider font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md">
              {product.category?.name || 'Groceries'}
            </span>
            <span className="font-mono text-gray-400">SKU: {product.sku}</span>
          </div>

          {/* Product Title */}
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-tight">
            {product.name}
          </h1>

          {/* Unit & Ratings */}
          <div className="flex items-center gap-4 text-sm">
            <span className="font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-lg">
              {product.unit}
            </span>

            <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-lg text-amber-800 font-bold">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{product.rating ? product.rating.toFixed(1) : '4.5'}</span>
              <span className="text-gray-400 font-normal">
                ({product.reviews_count || 32} reviews)
              </span>
            </div>
          </div>

          {/* Price Block */}
          <div className="p-4 bg-brand-50/60 rounded-2xl border border-brand-100 flex items-baseline gap-3">
            <span className="text-3xl font-black text-brand-700">
              {formatCurrency(product.selling_price)}
            </span>

            {product.original_price > product.selling_price && (
              <span className="text-base text-gray-400 line-through">
                MRP {formatCurrency(product.original_price)}
              </span>
            )}

            {savings.savedAmount > 0 && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full ml-auto">
                Save {formatCurrency(savings.savedAmount)}
              </span>
            )}
          </div>

          {/* Stock Availability */}
          <div className="text-xs font-bold">
            {isOutOfStock ? (
              <span className="text-red-600 flex items-center gap-1">
                ✕ Currently Out of Stock
              </span>
            ) : isLowStock ? (
              <span className="text-amber-600 flex items-center gap-1">
                ⚠️ Hurry! Only {product.stock_quantity} left in stock
              </span>
            ) : (
              <span className="text-emerald-600 flex items-center gap-1">
                ✓ In Stock &amp; Ready for Delivery
              </span>
            )}
          </div>

          {/* Description */}
          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-bold text-gray-900 mb-2">Product Details</h3>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 pt-6 border-t border-gray-100 space-y-4">
          {cartItem ? (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex items-center border-2 border-brand-600 rounded-xl bg-brand-50 px-2 py-1.5">
                <button
                  onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                  className="p-1.5 text-brand-700 hover:bg-brand-100 rounded-lg transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-base font-bold text-brand-900">
                  {cartItem.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                  disabled={cartItem.quantity >= product.stock_quantity}
                  className="p-1.5 text-brand-700 hover:bg-brand-100 rounded-lg disabled:opacity-40 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => setIsCartOpen(true)}
                className="w-full sm:w-auto flex-1 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-md text-sm text-center"
              >
                View Cart &amp; Checkout
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Pre-add quantity selector */}
              {!isOutOfStock && (
                <div className="flex items-center border border-gray-300 rounded-xl bg-gray-50 px-2 py-1.5">
                  <button
                    onClick={() => setAddQty(Math.max(1, addQty - 1))}
                    className="p-1.5 text-gray-600 hover:bg-gray-200 rounded-lg"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-bold text-gray-800">{addQty}</span>
                  <button
                    onClick={() => setAddQty(Math.min(product.stock_quantity, addQty + 1))}
                    disabled={addQty >= product.stock_quantity}
                    className="p-1.5 text-gray-600 hover:bg-gray-200 rounded-lg disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-300 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-md text-sm disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>
            </div>
          )}

          {feedback && (
            <p className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {feedback}
            </p>
          )}

          {/* Guarantees Strip */}
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-gray-100 text-center text-gray-500">
            <div className="flex flex-col items-center gap-1">
              <Truck className="w-4 h-4 text-brand-600" />
              <span className="text-[11px] font-medium">Free Delivery &gt; ₹499</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <RotateCcw className="w-4 h-4 text-brand-600" />
              <span className="text-[11px] font-medium">7 Days Return</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-brand-600" />
              <span className="text-[11px] font-medium">100% Genuine</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailClient;
