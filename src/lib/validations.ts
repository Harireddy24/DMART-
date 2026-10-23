import { z } from 'zod';

// ==============================================================================
// FreshBazaar Zod Validation Schemas
// ==============================================================================

export const addressSchema = z.object({
  recipient_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  address_line1: z.string().min(5, 'House/Flat and Street address is required'),
  address_line2: z.string().optional(),
  landmark: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postal_code: z
    .string()
    .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit Indian PIN code'),
  address_type: z.enum(['Home', 'Work', 'Other']).default('Home'),
  is_default: z.boolean().default(false),
});

export const baseProductSchema = z.object({
  name: z.string().min(3, 'Product name must be at least 3 characters'),
  slug: z
    .string()
    .min(3)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category_id: z.string().min(1, 'Category is required'),
  sku: z.string().min(3, 'SKU must be at least 3 characters').toUpperCase(),
  unit: z.string().min(1, 'Unit (e.g. 1 kg, 500g) is required'),
  original_price: z.coerce.number().positive('Original price must be greater than 0'),
  selling_price: z.coerce.number().positive('Selling price must be greater than 0'),
  stock_quantity: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  low_stock_threshold: z.coerce.number().int().min(0).default(10),
  image_url: z.string().url('Must be a valid image URL'),
  additional_images: z.array(z.string().url()).optional().default([]),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  is_best_seller: z.boolean().default(false),
});

export const productSchema = baseProductSchema.refine((data) => data.selling_price <= data.original_price, {
  message: 'Selling price cannot exceed original price (MRP)',
  path: ['selling_price'],
});

export const baseOfferSchema = z.object({
  code: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[A-Z0-9_-]+$/, 'Coupon code must be uppercase alphanumeric')
    .optional()
    .or(z.literal('')),
  title: z.string().min(5, 'Offer title is required'),
  description: z.string().optional(),
  banner_url: z.string().url().optional().or(z.literal('')),
  discount_type: z.enum(['percentage', 'fixed_amount']),
  discount_value: z.coerce.number().positive('Discount value must be positive'),
  max_discount_amount: z.coerce.number().positive().optional().nullable(),
  min_order_amount: z.coerce.number().min(0).default(0),
  starts_at: z.string().min(1, 'Start date is required'),
  ends_at: z.string().min(1, 'End date is required'),
  usage_limit: z.coerce.number().int().positive().optional().nullable(),
  per_user_limit: z.coerce.number().int().positive().default(1),
  is_active: z.boolean().default(true),
});

export const offerSchema = baseOfferSchema.refine((data) => new Date(data.ends_at) > new Date(data.starts_at), {
  message: 'End date must be after start date',
  path: ['ends_at'],
});

export const checkoutSchema = z.object({
  delivery_address: addressSchema,
  payment_method: z.enum(['cod', 'razorpay', 'mock']),
  coupon_code: z.string().optional(),
  delivery_slot: z.string().default('Tomorrow Morning (7:00 AM - 10:00 AM)'),
  notes: z.string().max(250).optional(),
});

export const cancellationRequestSchema = z.object({
  order_id: z.string().uuid(),
  reason: z.string().min(5, 'Please provide a reason for cancellation'),
  notes: z.string().max(500).optional(),
});

export const returnRequestSchema = z.object({
  order_id: z.string().uuid(),
  reason: z.string().min(5, 'Please provide a reason for return'),
  items: z.array(
    z.object({
      item_id: z.string().uuid(),
      product_name: z.string(),
      quantity: z.number().int().positive(),
      refund_amount: z.number().positive(),
    })
  ).min(1, 'Select at least one item to return'),
  notes: z.string().max(500).optional(),
});

export const stockAdjustmentSchema = z.object({
  product_id: z.string().min(1, 'Product ID is required'),
  quantity_changed: z.coerce.number().int(),
  movement_type: z.enum(['purchase', 'adjustment', 'damaged']),
  notes: z.string().min(3, 'Audit note is required for manual stock adjustment'),
});
