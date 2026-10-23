import { CartItem, CartSummary, Offer } from '@/types';

export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 40;

/**
 * Calculates discount amount based on an offer and the cart's eligible total
 */
export function calculateOfferDiscount(
  offer: Offer | null | undefined,
  eligibleTotal: number,
  currentDate: Date = new Date()
): { discount: number; error?: string } {
  if (!offer) return { discount: 0 };

  if (!offer.is_active) {
    return { discount: 0, error: 'This offer is currently inactive' };
  }

  const starts = new Date(offer.starts_at);
  const ends = new Date(offer.ends_at);

  if (currentDate < starts) {
    return { discount: 0, error: 'This offer has not started yet' };
  }

  if (currentDate > ends) {
    return { discount: 0, error: 'This offer has expired' };
  }

  if (offer.min_order_amount > 0 && eligibleTotal < offer.min_order_amount) {
    return {
      discount: 0,
      error: `Minimum order value of ₹${offer.min_order_amount} required to use this offer`,
    };
  }

  let calculated = 0;
  if (offer.discount_type === 'percentage') {
    calculated = (eligibleTotal * offer.discount_value) / 100;
    if (offer.max_discount_amount && calculated > offer.max_discount_amount) {
      calculated = offer.max_discount_amount;
    }
  } else if (offer.discount_type === 'fixed_amount') {
    calculated = Math.min(offer.discount_value, eligibleTotal);
  }

  // Round to 2 decimal places and never exceed total
  calculated = Math.min(Math.round(calculated * 100) / 100, eligibleTotal);

  return { discount: calculated };
}

/**
 * Computes full cart summary including MRP subtotal, product-level discounts,
 * promotional offer coupon discount, and delivery fee.
 */
export function calculateCartSummary(
  items: CartItem[],
  appliedOffer?: Offer | null
): CartSummary {
  if (!items || items.length === 0) {
    return {
      items: [],
      subtotal: 0,
      totalSellingPrice: 0,
      productDiscount: 0,
      couponDiscount: 0,
      appliedOffer: null,
      deliveryFee: 0,
      finalTotal: 0,
      totalSavings: 0,
    };
  }

  let subtotal = 0; // Total MRP
  let totalSellingPrice = 0;

  for (const item of items) {
    const qty = Math.max(0, item.quantity);
    const originalUnitPrice = Number(item.product.original_price) || 0;
    const sellingUnitPrice = Number(item.product.selling_price) || 0;

    subtotal += originalUnitPrice * qty;
    totalSellingPrice += sellingUnitPrice * qty;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  totalSellingPrice = Math.round(totalSellingPrice * 100) / 100;
  const productDiscount = Math.max(0, subtotal - totalSellingPrice);

  // Apply offer on selling price total
  let couponDiscount = 0;
  if (appliedOffer) {
    const res = calculateOfferDiscount(appliedOffer, totalSellingPrice);
    couponDiscount = res.discount;
  }

  const orderValueAfterCoupon = Math.max(0, totalSellingPrice - couponDiscount);

  // Delivery charge rule: Free above FREE_DELIVERY_THRESHOLD (₹499), else ₹40
  const deliveryFee =
    orderValueAfterCoupon >= FREE_DELIVERY_THRESHOLD || orderValueAfterCoupon === 0
      ? 0
      : STANDARD_DELIVERY_FEE;

  const finalTotal = Math.round((orderValueAfterCoupon + deliveryFee) * 100) / 100;
  const totalSavings = Math.round((productDiscount + couponDiscount) * 100) / 100;

  return {
    items,
    subtotal,
    totalSellingPrice,
    productDiscount,
    couponDiscount,
    appliedOffer: appliedOffer || null,
    deliveryFee,
    finalTotal,
    totalSavings,
  };
}
