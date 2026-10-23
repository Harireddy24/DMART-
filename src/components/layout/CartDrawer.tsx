'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/utils';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Tag,
  CheckCircle2,
  AlertCircle,
  Truck,
} from 'lucide-react';

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    summary,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    appliedOffer,
    couponCode,
    couponError,
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponSubmitting, setCouponSubmitting] = useState(false);
  const [localFeedback, setLocalFeedback] = useState<string | null>(null);

  if (!isCartOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;

    setCouponSubmitting(true);
    setLocalFeedback(null);
    const res = await applyCoupon(inputCoupon);
    setCouponSubmitting(false);
    if (res.success) {
      setLocalFeedback(res.message);
      setInputCoupon('');
    }
  };

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    router.push('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-brand-50/50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-600" />
              <h2 className="text-lg font-bold text-gray-900">Your Basket</h2>
              <span className="text-xs bg-brand-600 text-white font-bold px-2 py-0.5 rounded-full">
                {items.reduce((acc, it) => acc + it.quantity, 0)} items
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Delivery notice bar */}
          <div className="px-6 py-2.5 bg-brand-50 border-b border-brand-100 text-xs font-medium text-brand-800 flex items-center gap-2">
            <Truck className="w-4 h-4 text-brand-600 shrink-0" />
            {summary.finalTotal >= 499 || summary.totalSellingPrice >= 499 ? (
              <span>🎉 Congratulations! You have unlocked <b>FREE Delivery</b></span>
            ) : (
              <span>
                Add <b>{formatCurrency(499 - summary.totalSellingPrice)}</b> more for <b>FREE Delivery</b>!
              </span>
            )}
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-4">
                  <ShoppingBag className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Your cart is empty</h3>
                <p className="text-sm text-gray-500 mb-6 max-w-xs">
                  Looks like you haven&apos;t added any groceries to your cart yet.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-colors text-sm"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-white hover:border-gray-200 transition-shadow shadow-xs"
                >
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0 border border-gray-100">
                    <Image
                      src={item.product.image_url || '/placeholder.png'}
                      alt={item.product.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-900 truncate">
                      {item.product.name}
                    </h4>
                    <p className="text-xs text-gray-500 mb-1">{item.product.unit}</p>

                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-bold text-gray-900">
                        {formatCurrency(item.product.selling_price)}
                      </span>
                      {item.product.original_price > item.product.selling_price && (
                        <span className="text-xs text-gray-400 line-through">
                          {formatCurrency(item.product.original_price)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity Controller */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <div className="flex items-center border border-brand-600 rounded-lg bg-brand-50/50 overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="p-1 hover:bg-brand-100 text-brand-700 transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-xs font-bold text-brand-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        className="p-1 hover:bg-brand-100 text-brand-700 transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="text-xs text-gray-400 hover:text-red-600 transition-colors flex items-center gap-1 pt-0.5"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span className="text-[10px]">Remove</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Summary */}
          {items.length > 0 && (
            <div className="border-t border-gray-200 p-6 bg-gray-50/60 space-y-4">
              {/* Coupon Form */}
              <div className="space-y-1.5">
                {appliedOffer ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-lg text-xs font-medium">
                    <div className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        Coupon <b>{couponCode}</b> applied! (Saved {formatCurrency(summary.couponDiscount)})
                      </span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-xs text-red-600 font-bold hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter promo coupon code"
                      value={inputCoupon}
                      onChange={(e) => {
                        setInputCoupon(e.target.value);
                        setLocalFeedback(null);
                      }}
                      className="flex-1 uppercase text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-brand-600 bg-white"
                    />
                    <button
                      type="submit"
                      disabled={couponSubmitting || !inputCoupon.trim()}
                      className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-4 py-2 rounded-lg disabled:opacity-50 transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}

                {couponError && (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {couponError}
                  </p>
                )}
                {localFeedback && (
                  <p className="text-xs text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {localFeedback}
                  </p>
                )}
              </div>

              {/* Bill Details */}
              <div className="space-y-1.5 text-xs text-gray-600 pt-2 border-t border-gray-200">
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

                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>
                    {summary.deliveryFee === 0 ? (
                      <span className="text-emerald-600 font-semibold uppercase">Free</span>
                    ) : (
                      formatCurrency(summary.deliveryFee)
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Total Payable</span>
                  <span className="text-base text-brand-700">{formatCurrency(summary.finalTotal)}</span>
                </div>

                {summary.totalSavings > 0 && (
                  <p className="text-[11px] text-center font-bold text-emerald-700 bg-emerald-50 py-1 rounded">
                    🎉 You will save {formatCurrency(summary.totalSavings)} on this order!
                  </p>
                )}
              </div>

              {/* Checkout Action Button */}
              <button
                onClick={handleCheckoutClick}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors text-sm"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CartDrawer;
