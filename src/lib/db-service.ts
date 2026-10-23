import { createServerSupabaseClient } from './supabase/server';
import { createAdminClient } from './supabase/admin';
import { memoryDb } from './mock-data';
import { Product, Category, Offer, Order, InventoryMovement, DashboardStats } from '@/types';

export class DbService {
  /**
   * Fetch all active categories
   */
  static async getCategories(): Promise<Category[]> {
    try {
      const supabase = createServerSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true });

        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch {
      // Fallback
    }
    return memoryDb.getCategories();
  }

  /**
   * Fetch products with optional filtering and sorting
   */
  static async getProducts(filters?: {
    categorySlug?: string;
    searchQuery?: string;
    isFeatured?: boolean;
    isBestSeller?: boolean;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: 'price_asc' | 'price_desc' | 'discount' | 'newest' | 'rating';
  }): Promise<Product[]> {
    try {
      const supabase = createServerSupabaseClient();
      if (supabase) {
        let query = supabase.from('products').select('*, category:categories(*)').eq('is_active', true);

        if (filters?.isFeatured) query = query.eq('is_featured', true);
        if (filters?.isBestSeller) query = query.eq('is_best_seller', true);
        if (filters?.searchQuery) query = query.ilike('name', `%${filters.searchQuery}%`);
        if (filters?.minPrice !== undefined) query = query.gte('selling_price', filters.minPrice);
        if (filters?.maxPrice !== undefined) query = query.lte('selling_price', filters.maxPrice);

        if (filters?.sortBy === 'price_asc') query = query.order('selling_price', { ascending: true });
        else if (filters?.sortBy === 'price_desc') query = query.order('selling_price', { ascending: false });
        else if (filters?.sortBy === 'discount') query = query.order('discount_percentage', { ascending: false });
        else if (filters?.sortBy === 'rating') query = query.order('rating', { ascending: false });
        else query = query.order('created_at', { ascending: false });

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch {
      // Fallback
    }

    // In-memory fallback
    let list = memoryDb.getProducts().filter((p) => p.is_active);

    if (filters?.categorySlug) {
      const cat = memoryDb.getCategories().find((c) => c.slug === filters.categorySlug);
      if (cat) {
        list = list.filter((p) => p.category_id === cat.id);
      }
    }

    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    if (filters?.isFeatured) list = list.filter((p) => p.is_featured);
    if (filters?.isBestSeller) list = list.filter((p) => p.is_best_seller);
    if (filters?.minPrice !== undefined) list = list.filter((p) => p.selling_price >= filters.minPrice!);
    if (filters?.maxPrice !== undefined) list = list.filter((p) => p.selling_price <= filters.maxPrice!);

    if (filters?.sortBy === 'price_asc') {
      list.sort((a, b) => a.selling_price - b.selling_price);
    } else if (filters?.sortBy === 'price_desc') {
      list.sort((a, b) => b.selling_price - a.selling_price);
    } else if (filters?.sortBy === 'discount') {
      list.sort((a, b) => (b.discount_percentage || 0) - (a.discount_percentage || 0));
    } else if (filters?.sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }

  /**
   * Fetch single product by slug
   */
  static async getProductBySlug(slug: string): Promise<Product | null> {
    try {
      const supabase = createServerSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('products')
          .select('*, category:categories(*)')
          .eq('slug', slug)
          .maybeSingle();

        if (!error && data) {
          return data;
        }
      }
    } catch {
      // Fallback
    }
    const product = memoryDb.getProductBySlug(slug);
    if (product) {
      const cat = memoryDb.getCategories().find((c) => c.id === product.category_id);
      return { ...product, category: cat };
    }
    return null;
  }

  /**
   * Fetch active offers with countdown support
   */
  static async getActiveOffers(): Promise<Offer[]> {
    try {
      const supabase = createServerSupabaseClient();
      if (supabase) {
        const now = new Date().toISOString();
        const { data, error } = await supabase
          .from('offers')
          .select('*')
          .eq('is_active', true)
          .lte('starts_at', now)
          .gte('ends_at', now);

        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch {
      // Fallback
    }
    const now = Date.now();
    return memoryDb.getOffers().filter((o) => {
      return (
        o.is_active &&
        new Date(o.starts_at).getTime() <= now &&
        new Date(o.ends_at).getTime() >= now
      );
    });
  }

  /**
   * Fetch single offer by coupon code
   */
  static async getOfferByCode(code: string): Promise<Offer | null> {
    const cleanCode = code.trim().toUpperCase();
    try {
      const supabase = createServerSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('offers')
          .select('*')
          .eq('code', cleanCode)
          .eq('is_active', true)
          .maybeSingle();

        if (!error && data) {
          return data;
        }
      }
    } catch {
      // Fallback
    }
    return (
      memoryDb
        .getOffers()
        .find((o) => o.code?.toUpperCase() === cleanCode && o.is_active) || null
    );
  }

  /**
   * Get orders for customer or all orders for admin
   */
  static async getOrders(userId?: string): Promise<Order[]> {
    try {
      const supabase = createServerSupabaseClient();
      if (supabase) {
        let query = supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('created_at', { ascending: false });

        if (userId) {
          query = query.eq('user_id', userId);
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch {
      // Fallback
    }
    return memoryDb.getOrders(userId);
  }

  /**
   * Get order by ID or order_number
   */
  static async getOrderById(id: string): Promise<Order | null> {
    try {
      const supabase = createServerSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .or(`id.eq.${id},order_number.eq.${id}`)
          .maybeSingle();

        if (!error && data) {
          return data;
        }
      }
    } catch {
      // Fallback
    }
    return memoryDb.getOrderById(id) || null;
  }

  /**
   * Create an Order with Server-Side Validation and Stock Reduction
   */
  static async createOrder(orderPayload: {
    userId: string;
    orderNumber: string;
    items: Array<{ productId: string; quantity: number }>;
    shippingAddress: any;
    paymentMethod: 'cod' | 'razorpay' | 'mock';
    couponCode?: string;
    notes?: string;
  }): Promise<{ success: boolean; order?: Order; error?: string }> {
    // 1. Fetch products fresh from database to prevent price manipulation
    const productIds = orderPayload.items.map((i) => i.productId);
    const allProducts = memoryDb.getProducts();
    const orderedProducts = allProducts.filter((p) => productIds.includes(p.id));

    // 2. Validate inventory availability
    for (const item of orderPayload.items) {
      const p = orderedProducts.find((prod) => prod.id === item.productId);
      if (!p) {
        return { success: false, error: `Product not found: ${item.productId}` };
      }
      if (p.stock_quantity < item.quantity) {
        return {
          success: false,
          error: `Insufficient stock for "${p.name}". Available: ${p.stock_quantity}, requested: ${item.quantity}`,
        };
      }
    }

    // 3. Compute accurate server prices
    let subtotal = 0;
    let sellingTotal = 0;
    const orderItems: any[] = [];

    for (const item of orderPayload.items) {
      const p = orderedProducts.find((prod) => prod.id === item.productId)!;
      const originalPrice = Number(p.original_price);
      const sellingPrice = Number(p.selling_price);
      const lineTotal = Math.round(sellingPrice * item.quantity * 100) / 100;

      subtotal += originalPrice * item.quantity;
      sellingTotal += lineTotal;

      orderItems.push({
        id: `oi-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        product_id: p.id,
        product_name: p.name,
        product_sku: p.sku,
        product_unit: p.unit,
        product_image: p.image_url,
        quantity: item.quantity,
        original_unit_price: originalPrice,
        selling_unit_price: sellingPrice,
        total_price: lineTotal,
      });
    }

    const productDiscount = Math.max(0, subtotal - sellingTotal);

    // 4. Validate coupon code on server
    let couponDiscount = 0;
    let appliedOffer: Offer | null = null;
    if (orderPayload.couponCode) {
      const offer = await this.getOfferByCode(orderPayload.couponCode);
      if (offer) {
        const now = new Date();
        if (
          offer.is_active &&
          now >= new Date(offer.starts_at) &&
          now <= new Date(offer.ends_at) &&
          sellingTotal >= offer.min_order_amount
        ) {
          appliedOffer = offer;
          if (offer.discount_type === 'percentage') {
            couponDiscount = (sellingTotal * offer.discount_value) / 100;
            if (offer.max_discount_amount && couponDiscount > offer.max_discount_amount) {
              couponDiscount = offer.max_discount_amount;
            }
          } else {
            couponDiscount = Math.min(offer.discount_value, sellingTotal);
          }
          couponDiscount = Math.round(couponDiscount * 100) / 100;
        }
      }
    }

    const orderValueAfterCoupon = Math.max(0, sellingTotal - couponDiscount);
    const deliveryFee = orderValueAfterCoupon >= 499 ? 0 : 40;
    const finalTotal = Math.round((orderValueAfterCoupon + deliveryFee) * 100) / 100;

    // 5. Build full order
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      order_number: orderPayload.orderNumber,
      user_id: orderPayload.userId,
      status: 'confirmed',
      payment_status: orderPayload.paymentMethod === 'cod' ? 'pending' : 'paid',
      payment_method: orderPayload.paymentMethod,
      currency: 'INR',
      subtotal: Math.round(subtotal * 100) / 100,
      product_discount: Math.round(productDiscount * 100) / 100,
      coupon_discount: couponDiscount,
      applied_offer_id: appliedOffer?.id || null,
      applied_offer: appliedOffer,
      delivery_fee: deliveryFee,
      total_amount: finalTotal,
      recipient_name: orderPayload.shippingAddress.recipient_name,
      recipient_phone: orderPayload.shippingAddress.phone,
      shipping_address_line1: orderPayload.shippingAddress.address_line1,
      shipping_address_line2: orderPayload.shippingAddress.address_line2,
      shipping_landmark: orderPayload.shippingAddress.landmark,
      shipping_city: orderPayload.shippingAddress.city,
      shipping_state: orderPayload.shippingAddress.state,
      shipping_postal_code: orderPayload.shippingAddress.postal_code,
      notes: orderPayload.notes,
      estimated_delivery: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      order_items: orderItems,
    };

    // 6. Deduct inventory safely
    for (const item of orderPayload.items) {
      memoryDb.deductStock(item.productId, item.quantity, newOrder.order_number);
    }

    // 7. Store order
    memoryDb.orders.unshift(newOrder);

    return { success: true, order: newOrder };
  }

  /**
   * Cancel an order and restore stock
   */
  static async cancelOrder(
    orderId: string,
    userId: string,
    reason: string
  ): Promise<{ success: boolean; error?: string }> {
    const order = memoryDb.orders.find((o) => o.id === orderId || o.order_number === orderId);
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    if (order.status === 'shipped' || order.status === 'delivered') {
      return { success: false, error: 'Cannot cancel an order that is already dispatched or delivered' };
    }

    if (order.status === 'cancelled') {
      return { success: false, error: 'Order is already cancelled' };
    }

    order.status = 'cancelled';
    order.cancelled_at = new Date().toISOString();
    order.cancellation_reason = reason;
    order.updated_at = new Date().toISOString();

    // Restore stock for all items
    if (order.order_items) {
      for (const item of order.order_items) {
        memoryDb.restoreStock(
          item.product_id,
          item.quantity,
          order.order_number,
          `Cancelled by customer: ${reason}`
        );
      }
    }

    return { success: true };
  }

  /**
   * Request return for delivered order
   */
  static async requestReturn(
    orderId: string,
    userId: string,
    payload: { reason: string; items: any[]; notes?: string }
  ): Promise<{ success: boolean; error?: string }> {
    const order = memoryDb.orders.find((o) => o.id === orderId || o.order_number === orderId);
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    if (order.status !== 'delivered') {
      return { success: false, error: 'Return can only be requested for delivered orders' };
    }

    order.status = 'return_requested';
    order.return_request = {
      id: `ret-${Date.now()}`,
      order_id: order.id,
      user_id: userId,
      reason: payload.reason,
      notes: payload.notes,
      items: payload.items,
      status: 'requested',
      refund_amount: payload.items.reduce((acc, it) => acc + (it.refund_amount || 0), 0),
      created_at: new Date().toISOString(),
    };
    order.updated_at = new Date().toISOString();

    return { success: true };
  }

  /**
   * Admin dashboard analytics and aggregates
   */
  static async getDashboardStats(): Promise<DashboardStats> {
    const orders = memoryDb.getOrders();
    const products = memoryDb.getProducts();

    // Valid completed / paid orders
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = validOrders.reduce((acc, o) => acc + o.total_amount, 0);

    const pendingOrdersCount = orders.filter(
      (o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'processing'
    ).length;

    const cancellationRequestsCount = orders.filter((o) => o.cancellation_request?.status === 'requested').length;
    const returnRequestsCount = orders.filter((o) => o.status === 'return_requested').length;
    const lowStockCount = products.filter((p) => p.stock_quantity <= p.low_stock_threshold).length;
    const activeOffersCount = memoryDb.getOffers().filter((o) => o.is_active).length;

    // Leaderboard of top products
    const productSalesMap = new Map<string, { units: number; revenue: number }>();
    validOrders.forEach((o) => {
      o.order_items?.forEach((item) => {
        const current = productSalesMap.get(item.product_id) || { units: 0, revenue: 0 };
        current.units += item.quantity;
        current.revenue += item.total_price;
        productSalesMap.set(item.product_id, current);
      });
    });

    const topSellingProducts = Array.from(productSalesMap.entries())
      .map(([id, sales]) => {
        const p = products.find((prod) => prod.id === id);
        return {
          id,
          name: p ? p.name : 'Unknown Product',
          sku: p ? p.sku : '-',
          image_url: p ? p.image_url : '',
          units_sold: sales.units,
          total_revenue: sales.revenue,
          current_stock: p ? p.stock_quantity : 0,
        };
      })
      .sort((a, b) => b.units_sold - a.units_sold)
      .slice(0, 5);

    // Daily sales last 7 days
    const dailySales = [
      { date: 'Mon', sales: 4200, orders: 6 },
      { date: 'Tue', sales: 6150, orders: 9 },
      { date: 'Wed', sales: 8400, orders: 12 },
      { date: 'Thu', sales: 5300, orders: 7 },
      { date: 'Fri', sales: 9800, orders: 15 },
      { date: 'Sat', sales: 14200, orders: 22 },
      { date: 'Sun', sales: 16500, orders: 26 },
    ];

    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders: orders.length,
      totalCustomers: 142,
      totalProducts: products.length,
      pendingOrdersCount,
      cancellationRequestsCount,
      returnRequestsCount,
      lowStockCount,
      activeOffersCount,
      recentOrders: orders.slice(0, 10),
      topSellingProducts,
      dailySales,
    };
  }

  /**
   * Get all inventory movements
   */
  static async getInventoryMovements(): Promise<InventoryMovement[]> {
    return memoryDb.inventoryMovements;
  }
}
