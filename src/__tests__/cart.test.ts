// ==============================================================================
// FreshBazaar Unit Tests — Cart, Offers, Stock Validation
// ==============================================================================
import { describe, it, expect } from 'vitest';
import { calculateCartSummary, calculateOfferDiscount, FREE_DELIVERY_THRESHOLD, STANDARD_DELIVERY_FEE } from '@/lib/cart-utils';
import { CartItem, Product, Offer } from '@/types';

// ─── FIXTURES ────────────────────────────────────────────────────────────────

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 'p-001',
  name: 'Aashirvaad Atta 5kg',
  slug: 'aashirvaad-atta-5kg',
  description: 'Whole wheat atta',
  category_id: 'cat-001',
  sku: 'GROC-ATTA-5KG',
  unit: '5 kg',
  original_price: 290,
  selling_price: 248,
  discount_percentage: 14,
  stock_quantity: 65,
  low_stock_threshold: 15,
  image_url: 'https://example.com/img.jpg',
  is_active: true,
  is_featured: true,
  is_best_seller: true,
  rating: 4.8,
  reviews_count: 1240,
  ...overrides,
});

const makeCartItem = (product: Product, quantity: number): CartItem => ({
  id: `ci-${Math.random()}`,
  product_id: product.id,
  product,
  quantity,
});

const makeOffer = (overrides: Partial<Offer> = {}): Offer => ({
  id: 'offer-001',
  code: 'TEST10',
  title: 'Test 10%',
  discount_type: 'percentage',
  discount_value: 10,
  max_discount_amount: 150,
  min_order_amount: 0,
  starts_at: new Date(Date.now() - 3600 * 1000).toISOString(), // 1h ago
  ends_at: new Date(Date.now() + 3600 * 1000).toISOString(), // 1h from now
  usage_count: 0,
  is_active: true,
  ...overrides,
});

// ─── CART CALCULATION TESTS ───────────────────────────────────────────────────

describe('calculateCartSummary', () => {
  it('returns zero summary for empty cart', () => {
    const result = calculateCartSummary([]);
    expect(result.subtotal).toBe(0);
    expect(result.finalTotal).toBe(0);
    expect(result.deliveryFee).toBe(0);
    expect(result.productDiscount).toBe(0);
    expect(result.couponDiscount).toBe(0);
  });

  it('correctly calculates MRP subtotal and selling price total', () => {
    const product = makeProduct();
    const items = [makeCartItem(product, 2)];
    const result = calculateCartSummary(items);

    // MRP: 2 * 290 = 580
    expect(result.subtotal).toBe(580);
    // Selling: 2 * 248 = 496
    expect(result.totalSellingPrice).toBe(496);
    // Product discount: 580 - 496 = 84
    expect(result.productDiscount).toBe(84);
    // No coupon
    expect(result.couponDiscount).toBe(0);
  });

  it('applies free delivery when order is at or above threshold', () => {
    const product = makeProduct({ original_price: 600, selling_price: 550 });
    const items = [makeCartItem(product, 1)];
    const result = calculateCartSummary(items);

    // selling total 550 >= 499
    expect(result.deliveryFee).toBe(0);
    expect(result.finalTotal).toBe(550);
  });

  it('charges delivery fee when order is below threshold', () => {
    const product = makeProduct({ original_price: 100, selling_price: 89 });
    const items = [makeCartItem(product, 1)];
    const result = calculateCartSummary(items);

    // selling total 89 < 499
    expect(result.deliveryFee).toBe(STANDARD_DELIVERY_FEE);
    expect(result.finalTotal).toBe(89 + STANDARD_DELIVERY_FEE);
  });

  it('calculates multiple items correctly', () => {
    const p1 = makeProduct({ id: 'p1', original_price: 290, selling_price: 248 });
    const p2 = makeProduct({ id: 'p2', original_price: 175, selling_price: 138 });
    const items = [makeCartItem(p1, 2), makeCartItem(p2, 1)];
    const result = calculateCartSummary(items);

    // MRP: 2*290 + 175 = 755
    expect(result.subtotal).toBe(755);
    // Selling: 2*248 + 138 = 634
    expect(result.totalSellingPrice).toBe(634);
    expect(result.productDiscount).toBe(755 - 634);
    // 634 >= 499 => free delivery
    expect(result.deliveryFee).toBe(0);
    expect(result.finalTotal).toBe(634);
  });

  it('applies percentage coupon discount correctly', () => {
    const product = makeProduct({ original_price: 1000, selling_price: 800 });
    const items = [makeCartItem(product, 1)];
    const offer = makeOffer({ discount_type: 'percentage', discount_value: 10, max_discount_amount: 500 });
    const result = calculateCartSummary(items, offer);

    // 10% of 800 = 80
    expect(result.couponDiscount).toBe(80);
    // after coupon: 800 - 80 = 720, free delivery (>=499)
    expect(result.finalTotal).toBe(720);
  });

  it('applies percentage discount with max cap', () => {
    const product = makeProduct({ original_price: 5000, selling_price: 4000 });
    const items = [makeCartItem(product, 1)];
    const offer = makeOffer({ discount_type: 'percentage', discount_value: 10, max_discount_amount: 150 });
    const result = calculateCartSummary(items, offer);

    // 10% of 4000 = 400 but capped at 150
    expect(result.couponDiscount).toBe(150);
    // 4000 - 150 = 3850 => free delivery
    expect(result.finalTotal).toBe(3850);
  });

  it('applies fixed-amount coupon discount correctly', () => {
    const product = makeProduct({ original_price: 600, selling_price: 550 });
    const items = [makeCartItem(product, 1)];
    const offer = makeOffer({ discount_type: 'fixed_amount', discount_value: 50 });
    const result = calculateCartSummary(items, offer);

    expect(result.couponDiscount).toBe(50);
    expect(result.finalTotal).toBe(500); // 550 - 50 = 500, >= 499 => free delivery
  });

  it('total savings equals product discount + coupon discount', () => {
    const product = makeProduct({ original_price: 800, selling_price: 640 });
    const items = [makeCartItem(product, 1)];
    const offer = makeOffer({ discount_type: 'fixed_amount', discount_value: 40 });
    const result = calculateCartSummary(items, offer);

    expect(result.productDiscount).toBe(160);
    expect(result.couponDiscount).toBe(40);
    expect(result.totalSavings).toBe(200);
  });
});

// ─── OFFER VALIDATION TESTS ────────────────────────────────────────────────────

describe('calculateOfferDiscount', () => {
  it('returns 0 for null offer', () => {
    expect(calculateOfferDiscount(null, 1000).discount).toBe(0);
  });

  it('returns error for inactive offer', () => {
    const offer = makeOffer({ is_active: false });
    const result = calculateOfferDiscount(offer, 1000);
    expect(result.discount).toBe(0);
    expect(result.error).toBeDefined();
  });

  it('returns error for expired offer', () => {
    const offer = makeOffer({
      starts_at: new Date(Date.now() - 7200 * 1000).toISOString(),
      ends_at: new Date(Date.now() - 3600 * 1000).toISOString(),
    });
    const result = calculateOfferDiscount(offer, 1000);
    expect(result.discount).toBe(0);
    expect(result.error).toMatch(/expired/i);
  });

  it('returns error for offer not yet started', () => {
    const offer = makeOffer({
      starts_at: new Date(Date.now() + 3600 * 1000).toISOString(),
      ends_at: new Date(Date.now() + 7200 * 1000).toISOString(),
    });
    const result = calculateOfferDiscount(offer, 1000);
    expect(result.discount).toBe(0);
    expect(result.error).toMatch(/not started/i);
  });

  it('returns error when below minimum order amount', () => {
    const offer = makeOffer({ min_order_amount: 500 });
    const result = calculateOfferDiscount(offer, 400);
    expect(result.discount).toBe(0);
    expect(result.error).toMatch(/minimum/i);
  });

  it('calculates percentage discount correctly', () => {
    const offer = makeOffer({ discount_type: 'percentage', discount_value: 15, max_discount_amount: undefined });
    const result = calculateOfferDiscount(offer, 1000);
    expect(result.discount).toBe(150);
    expect(result.error).toBeUndefined();
  });

  it('caps percentage discount at max_discount_amount', () => {
    const offer = makeOffer({ discount_type: 'percentage', discount_value: 20, max_discount_amount: 100 });
    const result = calculateOfferDiscount(offer, 1000);
    expect(result.discount).toBe(100);
  });

  it('calculates fixed discount correctly', () => {
    const offer = makeOffer({ discount_type: 'fixed_amount', discount_value: 75 });
    const result = calculateOfferDiscount(offer, 400);
    expect(result.discount).toBe(75);
  });

  it('caps fixed discount at order total (no negative totals)', () => {
    const offer = makeOffer({ discount_type: 'fixed_amount', discount_value: 500 });
    const result = calculateOfferDiscount(offer, 100);
    expect(result.discount).toBe(100);
    expect(result.discount).toBeLessThanOrEqual(100);
  });
});

// ─── CONSTANTS TESTS ──────────────────────────────────────────────────────────

describe('delivery fee constants', () => {
  it('FREE_DELIVERY_THRESHOLD is 499', () => {
    expect(FREE_DELIVERY_THRESHOLD).toBe(499);
  });

  it('STANDARD_DELIVERY_FEE is 40', () => {
    expect(STANDARD_DELIVERY_FEE).toBe(40);
  });
});
