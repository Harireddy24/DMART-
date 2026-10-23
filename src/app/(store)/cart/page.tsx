'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/utils';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Tag,
  Truck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    summary,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    appliedOffer,
    couponCode,
    couponError,
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;

    setCouponLoading(true);
    setSuccessMsg(null);
    const res = await applyCoupon(inputCoupon);
    setCouponLoading(false);
    if (res.success) {
      setSuccessMsg(res.message);
      setInputCoupon('');
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center bg-white rounded-3xl border border-gray-200/80 p-8 shadow-xs">
        <div className="w-24 h-24 bg-brand-50 rounded-full flex items-center justify-center text-brand-600 mx-auto mb-4">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <h1 className="text-2xl font-black text-gray-900 mb-2">Your Shopping Cart is Empty</h1>
        <p className="text-sm text-gray-500 max-w-md mx-auto mb-8">
          Explore our fresh groceries, fruits, vegetables and household essentials at unbeatable supermarket prices.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold px-8 py-3 rounded-xl shadow-md transition-colors text-sm"
        >
          <span>Start Shopping Now</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Shopping Cart ({items.reduce((acc, it) => acc + it.quantity, 0)} items)
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium">
            Review your items and proceed to checkout
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline self-start sm:self-auto flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Cart
        </button>
      </div>

      {/* Main Grid: Items Table & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items List / Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs">
            <div className="hidden sm:grid grid-cols-12 gap-4 px-6 py-3.5 bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <span className="col-span-6">Product</span>
              <span className="col-span-2 text-center">Price</span>
              <span className="col-span-2 text-center">Quantity</span>
              <span className="col-span-2 text-right">Total</span>
            </div>

            <div className="divide-y divide-gray-100">
              {items.map((item) => (
                <div
                  key={item.product_id}
                  className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                >
                  {/* Product Details */}
                  <div className="sm:col-span-6 flex items-center gap-4">
                    <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                      <Image
                        src={item.product.image_url || '/placeholder.png'}
                        alt={item.product.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="font-bold text-sm text-gray-900 hover:text-brand-600 transition-colors line-clamp-1"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-gray-500 mt-0.5">{item.product.unit}</p>
                      <button
                        onClick={() => removeFromCart(item.product_id)}
                        className="text-xs text-red-600 hover:underline mt-1.5 flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>

                  {/* Unit Price */}
                  <div className="sm:col-span-2 sm:text-center flex sm:flex-col items-baseline justify-between sm:justify-center">
                    <span className="text-xs text-gray-400 sm:hidden">Price:</span>
                    <span className="text-sm font-bold text-gray-900">
                      {formatCurrency(item.product.selling_price)}
                    </span>
                    {item.product.original_price > item.product.selling_price && (
                      <span className="text-xs text-gray-400 line-through">
                        {formatCurrency(item.product.original_price)}
                      </span>
                    )}
                  </div>

                  {/* Quantity Controller */}
                  <div className="sm:col-span-2 flex sm:justify-center items-center justify-between">
                    <span className="text-xs text-gray-400 sm:hidden">Quantity:</span>
                    <div className="flex items-center border border-brand-600 rounded-lg bg-brand-50/60 overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="p-1.5 text-brand-700 hover:bg-brand-100 transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-brand-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock_quantity}
                        className="p-1.5 text-brand-700 hover:bg-brand-100 disabled:opacity-40 transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Line Total */}
                  <div className="sm:col-span-2 text-right flex sm:flex-col items-baseline justify-between sm:justify-end">
                    <span className="text-xs text-gray-400 sm:hidden">Subtotal:</span>
                    <span className="text-sm sm:text-base font-extrabold text-brand-700">
                      {formatCurrency(item.product.selling_price * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-800 transition-colors py-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
          </Link>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          {/* Coupon Box */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-brand-600" /> Apply Coupon
            </h3>

            {appliedOffer ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold">
                <div>
                  <p className="font-bold">{couponCode} Applied</p>
                  <p className="text-[11px] text-emerald-600">
                    Saved {formatCurrency(summary.couponDiscount)}
                  </p>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-xs text-red-600 font-bold hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApply} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. FRESH100"
                  value={inputCoupon}
                  onChange={(e) => {
                    setInputCoupon(e.target.value);
                    setSuccessMsg(null);
                  }}
                  className="flex-1 uppercase text-xs px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:border-brand-600 bg-gray-50"
                />
                <button
                  type="submit"
                  disabled={couponLoading || !inputCoupon.trim()}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl disabled:opacity-50 transition-colors"
                >
                  Apply
                </button>
              </form>
            )}

            {couponError && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {couponError}
              </p>
            )}
            {successMsg && (
              <p className="text-xs text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {successMsg}
              </p>
            )}
          </div>

          {/* Bill Summary */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-gray-900 border-b border-gray-100 pb-3">
              Order Summary
            </h3>

            <div className="space-y-2.5 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal (MRP)</span>
                <span className="font-medium text-gray-800">{formatCurrency(summary.subtotal)}</span>
              </div>

              {summary.productDiscount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Product Savings</span>
                  <span>- {formatCurrency(summary.productDiscount)}</span>
                </div>
              )}

              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Coupon Discount</span>
                  <span>- {formatCurrency(summary.couponDiscount)}</span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-gray-400" />
                  Delivery Charge
                </span>
                <span>
                  {summary.deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-bold uppercase text-xs bg-emerald-50 px-2 py-0.5 rounded">
                      Free
                    </span>
                  ) : (
                    formatCurrency(summary.deliveryFee)
                  )}
                </span>
              </div>

              {summary.totalSellingPrice < 499 && (
                <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-lg font-medium">
                  Add {formatCurrency(499 - summary.totalSellingPrice)} more for Free Delivery!
                </p>
              )}

              <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline font-black text-gray-900">
                <span className="text-base">Total Amount</span>
                <span className="text-xl text-brand-700">
                  {formatCurrency(summary.finalTotal)}
                </span>
              </div>

              {summary.totalSavings > 0 && (
                <p className="text-xs text-center font-bold text-emerald-700 bg-emerald-50 py-1.5 rounded-lg">
                  🎉 Total Savings: {formatCurrency(summary.totalSavings)}
                </p>
              )}
            </div>

            <button
              onClick={() => router.push('/checkout')}
              className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition-colors text-sm"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
