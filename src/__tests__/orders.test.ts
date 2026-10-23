// ==============================================================================
// FreshBazaar Order Tests — Checkout, Stock, Cancellation, Returns
// ==============================================================================
import { describe, it, expect, beforeEach } from 'vitest';
import { generateOrderNumber, formatCurrency } from '@/lib/utils';
import { memoryDb, INITIAL_PRODUCTS } from '@/lib/mock-data';

describe('generateOrderNumber', () => {
  it('returns a string starting with FB-', () => {
    const num = generateOrderNumber();
    expect(num).toMatch(/^FB-/);
  });

  it('returns unique order numbers', () => {
    const nums = new Set([1, 2, 3, 4, 5].map(() => generateOrderNumber()));
    expect(nums.size).toBe(5);
  });

  it('follows format FB-YYMMDD-XXXXX', () => {
    const num = generateOrderNumber();
    const parts = num.split('-');
    expect(parts.length).toBe(3);
    expect(parts[0]).toBe('FB');
    expect(parts[2]).toHaveLength(5);
  });
});

describe('formatCurrency', () => {
  it('formats zero as ₹0', () => {
    expect(formatCurrency(0)).toContain('₹');
  });

  it('formats null gracefully', () => {
    expect(formatCurrency(null)).toContain('₹');
    expect(formatCurrency(null)).toContain('0');
  });

  it('formats undefined gracefully', () => {
    expect(formatCurrency(undefined)).toContain('₹');
  });

  it('formats whole numbers without decimals', () => {
    const result = formatCurrency(148);
    expect(result).toContain('148');
    expect(result).not.toContain('148.00');
  });

  it('formats decimal amounts with 2 places', () => {
    const result = formatCurrency(148.5);
    expect(result).toContain('148.50');
  });

  it('formats large amounts with commas (Indian numbering)', () => {
    const result = formatCurrency(14999.95);
    expect(result).toContain(','); // Indian comma style
  });
});

describe('memoryDb stock operations', () => {
  let originalStock: number;
  const testProductId = INITIAL_PRODUCTS[0].id;

  beforeEach(() => {
    // Reset stock for test isolation
    const product = memoryDb.getProducts().find((p) => p.id === testProductId);
    if (product) {
      originalStock = product.stock_quantity;
    }
  });

  it('deductStock reduces stock correctly', () => {
    const productBefore = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    const stockBefore = productBefore.stock_quantity;
    const qty = 3;
    const result = memoryDb.deductStock(testProductId, qty, 'test-order-001');
    expect(result).toBe(true);
    const productAfter = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    expect(productAfter.stock_quantity).toBe(stockBefore - qty);
    // Restore
    memoryDb.restoreStock(testProductId, qty, 'test-order-001', 'Test restore');
  });

  it('deductStock fails when quantity exceeds stock', () => {
    const product = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    const excessQty = product.stock_quantity + 9999;
    const result = memoryDb.deductStock(testProductId, excessQty, 'test-order-002');
    expect(result).toBe(false);
    // Stock should remain unchanged
    const productAfter = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    expect(productAfter.stock_quantity).toBe(product.stock_quantity);
  });

  it('restoreStock increases stock correctly', () => {
    const qty = 5;
    // First deduct
    memoryDb.deductStock(testProductId, qty, 'test-order-003');
    const productAfterDeduct = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    const stockAfterDeduct = productAfterDeduct.stock_quantity;
    // Then restore
    memoryDb.restoreStock(testProductId, qty, 'test-order-003', 'Test restore');
    const productAfterRestore = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    expect(productAfterRestore.stock_quantity).toBe(stockAfterDeduct + qty);
  });

  it('deductStock records inventory movement', () => {
    const countBefore = memoryDb.inventoryMovements.length;
    memoryDb.deductStock(testProductId, 2, 'test-order-004');
    expect(memoryDb.inventoryMovements.length).toBeGreaterThan(countBefore);
    const movement = memoryDb.inventoryMovements.find(
      (m) => m.reference_id === 'test-order-004' && m.movement_type === 'sale'
    );
    expect(movement).toBeDefined();
    expect(movement?.quantity_changed).toBe(-2);
    // Cleanup
    memoryDb.restoreStock(testProductId, 2, 'test-order-004', 'test cleanup');
  });

  it('adjustStock with positive quantity increases stock', () => {
    const product = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    const before = product.stock_quantity;
    memoryDb.adjustStock(testProductId, 10, 'purchase', 'Received new shipment');
    const updated = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    expect(updated.stock_quantity).toBe(before + 10);
    // Cleanup
    memoryDb.adjustStock(testProductId, -10, 'adjustment', 'Test cleanup');
  });

  it('adjustStock prevents negative stock', () => {
    const product = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    const excessNeg = -(product.stock_quantity + 9999);
    memoryDb.adjustStock(testProductId, excessNeg, 'damaged', 'Massive damage test');
    const updated = memoryDb.getProducts().find((p) => p.id === testProductId)!;
    expect(updated.stock_quantity).toBeGreaterThanOrEqual(0);
    // restore
    const current = updated.stock_quantity;
    memoryDb.adjustStock(testProductId, product.stock_quantity - current, 'purchase', 'Restore');
  });
});

describe('order creation validation', () => {
  it('does not create order when product stock is insufficient', async () => {
    const { DbService } = await import('@/lib/db-service');
    const product = memoryDb.getProducts()[0];

    const result = await DbService.createOrder({
      userId: 'user-test-001',
      orderNumber: `FB-TEST-${Math.floor(Math.random() * 99999)}`,
      items: [{ productId: product.id, quantity: product.stock_quantity + 9999 }],
      shippingAddress: {
        recipient_name: 'Test Customer',
        phone: '9876543210',
        address_line1: 'Test Address',
        city: 'Mumbai',
        state: 'Maharashtra',
        postal_code: '400001',
      },
      paymentMethod: 'cod',
    });

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/insufficient/i);
  });

  it('creates order successfully with valid stock', async () => {
    const { DbService } = await import('@/lib/db-service');
    const product = memoryDb.getProducts().find((p) => p.stock_quantity >= 1)!;
    const stockBefore = product.stock_quantity;
    const orderNum = `FB-TEST-${Date.now()}`;

    const result = await DbService.createOrder({
      userId: 'user-test-002',
      orderNumber: orderNum,
      items: [{ productId: product.id, quantity: 1 }],
      shippingAddress: {
        recipient_name: 'Valid Customer',
        phone: '9876543210',
        address_line1: 'Flat 1, Test Street',
        city: 'Pune',
        state: 'Maharashtra',
        postal_code: '411001',
      },
      paymentMethod: 'cod',
    });

    expect(result.success).toBe(true);
    expect(result.order).toBeDefined();
    expect(result.order?.order_number).toBe(orderNum);
    expect(result.order?.total_amount).toBeGreaterThan(0);

    // Stock should be reduced
    const productAfter = memoryDb.getProducts().find((p) => p.id === product.id)!;
    expect(productAfter.stock_quantity).toBe(stockBefore - 1);

    // Cleanup
    memoryDb.restoreStock(product.id, 1, orderNum, 'Test cleanup');
  });

  it('cancelling order restores stock', async () => {
    const { DbService } = await import('@/lib/db-service');
    const product = memoryDb.getProducts().find((p) => p.stock_quantity >= 2)!;
    const stockBefore = product.stock_quantity;
    const orderNum = `FB-TEST-CANCEL-${Date.now()}`;

    await DbService.createOrder({
      userId: 'user-test-003',
      orderNumber: orderNum,
      items: [{ productId: product.id, quantity: 2 }],
      shippingAddress: {
        recipient_name: 'Cancel Test',
        phone: '9876543210',
        address_line1: 'Cancel Street',
        city: 'Bangalore',
        state: 'Karnataka',
        postal_code: '560001',
      },
      paymentMethod: 'cod',
    });

    // Find the created order
    const order = memoryDb.orders.find((o) => o.order_number === orderNum);
    expect(order).toBeDefined();

    const stockAfterOrder = memoryDb.getProducts().find((p) => p.id === product.id)!.stock_quantity;
    expect(stockAfterOrder).toBe(stockBefore - 2);

    // Cancel
    const cancelResult = await DbService.cancelOrder(order!.id, 'user-test-003', 'Changed my mind');
    expect(cancelResult.success).toBe(true);

    // Stock should be restored
    const stockAfterCancel = memoryDb.getProducts().find((p) => p.id === product.id)!.stock_quantity;
    expect(stockAfterCancel).toBe(stockBefore);
  });
});
