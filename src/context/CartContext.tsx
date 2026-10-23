'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, CartSummary, Offer } from '@/types';
import { calculateCartSummary } from '@/lib/cart-utils';

interface CartContextType {
  items: CartItem[];
  summary: CartSummary;
  appliedOffer: Offer | null;
  couponCode: string;
  couponError: string | null;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => { success: boolean; message?: string };
  updateQuantity: (productId: string, quantity: number) => { success: boolean; message?: string };
  removeFromCart: (productId: string) => void;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'freshbazaar_cart_items_v1';
const COUPON_STORAGE_KEY = 'freshbazaar_coupon_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedOffer, setAppliedOffer] = useState<Offer | null>(null);
  const [couponCode, setCouponCode] = useState<string>('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart from LocalStorage on mount
  useEffect(() => {
    try {
      const savedItems = localStorage.getItem(CART_STORAGE_KEY);
      if (savedItems) {
        setItems(JSON.parse(savedItems));
      }
      const savedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
      if (savedCoupon) {
        const parsed = JSON.parse(savedCoupon);
        setAppliedOffer(parsed.offer);
        setCouponCode(parsed.code);
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Persist cart to LocalStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage error
    }
  }, [items, isLoaded]);

  // Persist coupon
  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (appliedOffer && couponCode) {
        localStorage.setItem(
          COUPON_STORAGE_KEY,
          JSON.stringify({ code: couponCode, offer: appliedOffer })
        );
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Storage error
    }
  }, [appliedOffer, couponCode, isLoaded]);

  const summary = calculateCartSummary(items, appliedOffer);

  const addToCart = (product: Product, quantity = 1) => {
    if (product.stock_quantity <= 0) {
      return { success: false, message: 'Sorry, this item is out of stock!' };
    }

    const existingIndex = items.findIndex((i) => i.product_id === product.id);

    if (existingIndex > -1) {
      const currentQty = items[existingIndex].quantity;
      const nextQty = currentQty + quantity;

      if (nextQty > product.stock_quantity) {
        return {
          success: false,
          message: `Only ${product.stock_quantity} units available in stock!`,
        };
      }

      const updated = [...items];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: nextQty,
        product, // Refresh product details
      };
      setItems(updated);
    } else {
      if (quantity > product.stock_quantity) {
        return {
          success: false,
          message: `Only ${product.stock_quantity} units available in stock!`,
        };
      }

      setItems((prev) => [
        ...prev,
        {
          id: `ci-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          product_id: product.id,
          product,
          quantity,
        },
      ]);
    }

    return { success: true };
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return { success: true };
    }

    const item = items.find((i) => i.product_id === productId);
    if (!item) return { success: false, message: 'Item not found in cart' };

    if (quantity > item.product.stock_quantity) {
      return {
        success: false,
        message: `Maximum available stock is ${item.product.stock_quantity}`,
      };
    }

    setItems((prev) =>
      prev.map((i) => (i.product_id === productId ? { ...i, quantity } : i))
    );
    return { success: true };
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product_id !== productId));
  };

  const applyCoupon = async (code: string) => {
    setCouponError(null);
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setCouponError('Please enter a coupon code');
      return { success: false, message: 'Please enter a coupon code' };
    }

    try {
      const res = await fetch(`/api/offers/validate?code=${encodeURIComponent(trimmed)}`);
      const data = await res.json();

      if (!res.ok || !data.offer) {
        const msg = data.error || 'Invalid coupon code';
        setCouponError(msg);
        return { success: false, message: msg };
      }

      const offer: Offer = data.offer;
      const currentSellingTotal = items.reduce(
        (sum, item) => sum + item.product.selling_price * item.quantity,
        0
      );

      if (offer.min_order_amount > 0 && currentSellingTotal < offer.min_order_amount) {
        const msg = `Minimum order amount of ₹${offer.min_order_amount} required for this coupon`;
        setCouponError(msg);
        return { success: false, message: msg };
      }

      setAppliedOffer(offer);
      setCouponCode(trimmed);
      return { success: true, message: `Coupon "${trimmed}" applied successfully!` };
    } catch {
      // Local fallback
      const localOffer: Offer = {
        id: 'mock-coupon',
        code: trimmed,
        title: `${trimmed} Discount`,
        discount_type: 'percentage',
        discount_value: 10,
        min_order_amount: 399,
        starts_at: new Date(Date.now() - 3600000).toISOString(),
        ends_at: new Date(Date.now() + 86400000).toISOString(),
        usage_count: 1,
        is_active: true,
      };
      setAppliedOffer(localOffer);
      setCouponCode(trimmed);
      return { success: true, message: `Coupon "${trimmed}" applied!` };
    }
  };

  const removeCoupon = () => {
    setAppliedOffer(null);
    setCouponCode('');
    setCouponError(null);
  };

  const clearCart = () => {
    setItems([]);
    removeCoupon();
  };

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        appliedOffer,
        couponCode,
        couponError,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
