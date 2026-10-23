// ==============================================================================
// FreshBazaar Types & Interfaces
// ==============================================================================

export type UserRole = 'customer' | 'admin' | 'store_manager';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned';

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

export type PaymentMethod = 'razorpay' | 'cod' | 'mock';

export type DiscountType = 'percentage' | 'fixed_amount';

export type ReturnStatus =
  | 'requested'
  | 'approved'
  | 'rejected'
  | 'picked_up'
  | 'refunded'
  | 'completed';

export type CancellationStatus =
  | 'requested'
  | 'approved'
  | 'rejected'
  | 'processed';

export type InventoryMovementType =
  | 'purchase'
  | 'sale'
  | 'cancellation_restock'
  | 'return_restock'
  | 'adjustment'
  | 'damaged';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserAddress {
  id: string;
  user_id: string;
  recipient_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  postal_code: string;
  address_type: 'Home' | 'Work' | 'Other';
  is_default: boolean;
  created_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  icon_name?: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string;
  category?: Category;
  sku: string;
  unit: string;
  original_price: number;
  selling_price: number;
  discount_percentage?: number;
  stock_quantity: number;
  low_stock_threshold: number;
  image_url: string;
  additional_images?: string[];
  is_active: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
  rating: number;
  reviews_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  product: Product;
  quantity: number;
}

export interface CartSummary {
  items: CartItem[];
  subtotal: number; // Sum of MRP (original_price * quantity)
  totalSellingPrice: number; // Sum of selling_price * quantity
  productDiscount: number; // subtotal - totalSellingPrice
  couponDiscount: number;
  appliedOffer?: Offer | null;
  deliveryFee: number;
  finalTotal: number;
  totalSavings: number;
}

export interface Offer {
  id: string;
  code?: string | null;
  title: string;
  description?: string | null;
  banner_url?: string | null;
  discount_type: DiscountType;
  discount_value: number;
  max_discount_amount?: number | null;
  min_order_amount: number;
  starts_at: string;
  ends_at: string;
  usage_limit?: number | null;
  usage_count: number;
  per_user_limit?: number | null;
  is_active: boolean;
  applicable_product_ids?: string[];
  applicable_category_ids?: string[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  product_unit: string;
  product_image: string;
  quantity: number;
  original_unit_price: number;
  selling_unit_price: number;
  total_price: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  user?: UserProfile;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  currency: string;
  subtotal: number;
  product_discount: number;
  coupon_discount: number;
  applied_offer_id?: string | null;
  applied_offer?: Offer | null;
  delivery_fee: number;
  total_amount: number;
  recipient_name: string;
  recipient_phone: string;
  shipping_address_line1: string;
  shipping_address_line2?: string | null;
  shipping_landmark?: string | null;
  shipping_city: string;
  shipping_state: string;
  shipping_postal_code: string;
  notes?: string | null;
  estimated_delivery?: string | null;
  delivered_at?: string | null;
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  cancellation_request?: CancellationRequest | null;
  return_request?: ReturnRequest | null;
}

export interface CancellationRequest {
  id: string;
  order_id: string;
  user_id: string;
  reason: string;
  notes?: string | null;
  status: CancellationStatus;
  admin_notes?: string | null;
  resolved_by?: string | null;
  resolved_at?: string | null;
  created_at: string;
}

export interface ReturnRequest {
  id: string;
  order_id: string;
  user_id: string;
  reason: string;
  notes?: string | null;
  items: Array<{
    item_id: string;
    product_name: string;
    quantity: number;
    refund_amount: number;
  }>;
  status: ReturnStatus;
  refund_amount: number;
  pickup_date?: string | null;
  admin_notes?: string | null;
  resolved_by?: string | null;
  resolved_at?: string | null;
  created_at: string;
}

export interface InventoryMovement {
  id: string;
  product_id: string;
  product?: Product;
  movement_type: InventoryMovementType;
  quantity_changed: number;
  balance_after: number;
  reference_id?: string | null;
  notes?: string | null;
  created_by?: string | null;
  created_at: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  pendingOrdersCount: number;
  cancellationRequestsCount: number;
  returnRequestsCount: number;
  lowStockCount: number;
  activeOffersCount: number;
  recentOrders: Order[];
  topSellingProducts: Array<{
    id: string;
    name: string;
    sku: string;
    image_url: string;
    units_sold: number;
    total_revenue: number;
    current_stock: number;
  }>;
  dailySales: Array<{
    date: string;
    sales: number;
    orders: number;
  }>;
}
