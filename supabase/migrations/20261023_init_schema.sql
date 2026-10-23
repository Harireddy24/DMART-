-- ==============================================================================
-- SuperBazaar (DMart-Style Supermarket) Database Schema
-- Supabase PostgreSQL Migration
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. ENUMS & DOMAINS
-- ==============================================================================

DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('customer', 'admin', 'store_manager');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_status AS ENUM (
        'pending',
        'confirmed',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
        'return_requested',
        'returned'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM (
        'pending',
        'paid',
        'failed',
        'refunded',
        'partially_refunded'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_method AS ENUM (
        'razorpay',
        'cod',
        'mock'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE discount_type AS ENUM (
        'percentage',
        'fixed_amount'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE inventory_movement_type AS ENUM (
        'purchase',
        'sale',
        'cancellation_restock',
        'return_restock',
        'adjustment',
        'damaged'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE return_status AS ENUM (
        'requested',
        'approved',
        'rejected',
        'picked_up',
        'refunded',
        'completed'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE cancellation_status AS ENUM (
        'requested',
        'approved',
        'rejected',
        'processed'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ==============================================================================
-- 2. TABLES
-- ==============================================================================

-- PROFILES (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    role user_role NOT NULL DEFAULT 'customer',
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- USER ADDRESSES
CREATE TABLE IF NOT EXISTS public.user_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    recipient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    landmark TEXT,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    address_type TEXT NOT NULL DEFAULT 'Home', -- Home, Work, Other
    is_default BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    icon_name TEXT,
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- PRODUCTS
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    sku TEXT NOT NULL UNIQUE,
    unit TEXT NOT NULL DEFAULT '1 kg', -- e.g. 500g, 1L, 1 pc
    original_price NUMERIC(10, 2) NOT NULL CHECK (original_price >= 0),
    selling_price NUMERIC(10, 2) NOT NULL CHECK (selling_price >= 0 AND selling_price <= original_price),
    discount_percentage NUMERIC(5, 2) GENERATED ALWAYS AS (
        CASE WHEN original_price > 0 THEN
            ROUND(((original_price - selling_price) / original_price) * 100, 2)
        ELSE 0 END
    ) STORED,
    stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    low_stock_threshold INT NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
    image_url TEXT NOT NULL,
    additional_images TEXT[] DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_best_seller BOOLEAN NOT NULL DEFAULT false,
    rating NUMERIC(3, 2) DEFAULT 4.5,
    reviews_count INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- INVENTORY MOVEMENTS (Full audit log for inventory changes)
CREATE TABLE IF NOT EXISTS public.inventory_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    movement_type inventory_movement_type NOT NULL,
    quantity_changed INT NOT NULL, -- positive for restock/cancellation, negative for sales
    balance_after INT NOT NULL CHECK (balance_after >= 0),
    reference_id TEXT, -- e.g. order_id or admin note
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- OFFERS & PROMOTIONS
CREATE TABLE IF NOT EXISTS public.offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE, -- e.g. FRESH50, DIWALI100 or NULL for automatic banner offers
    title TEXT NOT NULL,
    description TEXT,
    banner_url TEXT,
    discount_type discount_type NOT NULL DEFAULT 'percentage',
    discount_value NUMERIC(10, 2) NOT NULL CHECK (discount_value > 0),
    max_discount_amount NUMERIC(10, 2), -- cap for percentage discounts
    min_order_amount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (min_order_amount >= 0),
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    usage_limit INT, -- overall limit
    usage_count INT NOT NULL DEFAULT 0,
    per_user_limit INT DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT valid_dates CHECK (ends_at > starts_at)
);

-- OFFER TO PRODUCTS (Many-to-Many applicability)
CREATE TABLE IF NOT EXISTS public.offer_products (
    offer_id UUID NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    PRIMARY KEY (offer_id, product_id)
);

-- OFFER TO CATEGORIES (Many-to-Many applicability)
CREATE TABLE IF NOT EXISTS public.offer_categories (
    offer_id UUID NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
    PRIMARY KEY (offer_id, category_id)
);

-- CARTS
CREATE TABLE IF NOT EXISTS public.carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    session_id TEXT, -- for anonymous guest carts
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT user_or_session_required CHECK (user_id IS NOT NULL OR session_id IS NOT NULL)
);

-- CART ITEMS
CREATE TABLE IF NOT EXISTS public.cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    quantity INT NOT NULL CHECK (quantity > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(cart_id, product_id)
);

-- ORDERS
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT NOT NULL UNIQUE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    status order_status NOT NULL DEFAULT 'pending',
    payment_status payment_status NOT NULL DEFAULT 'pending',
    payment_method payment_method NOT NULL DEFAULT 'cod',
    currency TEXT NOT NULL DEFAULT 'INR',
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
    product_discount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (product_discount >= 0),
    coupon_discount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (coupon_discount >= 0),
    applied_offer_id UUID REFERENCES public.offers(id) ON DELETE SET NULL,
    delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    
    -- Snapshot delivery details
    recipient_name TEXT NOT NULL,
    recipient_phone TEXT NOT NULL,
    shipping_address_line1 TEXT NOT NULL,
    shipping_address_line2 TEXT,
    shipping_landmark TEXT,
    shipping_city TEXT NOT NULL,
    shipping_state TEXT NOT NULL,
    shipping_postal_code TEXT NOT NULL,
    
    notes TEXT,
    estimated_delivery TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ORDER ITEMS (Stores snapshot of prices at time of purchase)
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    product_name TEXT NOT NULL,
    product_sku TEXT NOT NULL,
    product_unit TEXT NOT NULL,
    product_image TEXT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    original_unit_price NUMERIC(10, 2) NOT NULL CHECK (original_unit_price >= 0),
    selling_unit_price NUMERIC(10, 2) NOT NULL CHECK (selling_unit_price >= 0),
    total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- PAYMENT TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.payment_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    gateway payment_method NOT NULL,
    gateway_order_id TEXT, -- Razorpay order_id
    gateway_payment_id TEXT, -- Razorpay payment_id
    gateway_signature TEXT,
    amount NUMERIC(10, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR',
    status payment_status NOT NULL DEFAULT 'pending',
    error_code TEXT,
    error_description TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- CANCELLATION REQUESTS
CREATE TABLE IF NOT EXISTS public.cancellation_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    notes TEXT,
    status cancellation_status NOT NULL DEFAULT 'requested',
    admin_notes TEXT,
    resolved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- RETURN REQUESTS
CREATE TABLE IF NOT EXISTS public.return_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    notes TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of item IDs, quantities, reasons
    status return_status NOT NULL DEFAULT 'requested',
    refund_amount NUMERIC(10, 2) DEFAULT 0 CHECK (refund_amount >= 0),
    pickup_date TIMESTAMPTZ,
    admin_notes TEXT,
    resolved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- REFUND TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.refund_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    return_request_id UUID REFERENCES public.return_requests(id) ON DELETE SET NULL,
    cancellation_request_id UUID REFERENCES public.cancellation_requests(id) ON DELETE SET NULL,
    gateway_refund_id TEXT,
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    currency TEXT NOT NULL DEFAULT 'INR',
    status TEXT NOT NULL DEFAULT 'processed', -- processed, failed
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 3. INDEXES
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inventory_product_id ON public.inventory_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_cart_id ON public.cart_items(cart_id);
CREATE INDEX IF NOT EXISTS idx_offers_dates ON public.offers(starts_at, ends_at, is_active);

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offer_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offer_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cancellation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.return_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_transactions ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role IN ('admin', 'store_manager')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Users can view & update their own, Admins can view all
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Categories: Public read, Admin write
CREATE POLICY "Public read active categories" ON public.categories
    FOR SELECT USING (true);

CREATE POLICY "Admin write categories" ON public.categories
    FOR ALL USING (public.is_admin());

-- Products: Public read active, Admin write
CREATE POLICY "Public read products" ON public.products
    FOR SELECT USING (is_active = true OR public.is_admin());

CREATE POLICY "Admin manage products" ON public.products
    FOR ALL USING (public.is_admin());

-- User addresses: Own address read/write
CREATE POLICY "Users view own addresses" ON public.user_addresses
    FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users manage own addresses" ON public.user_addresses
    FOR ALL USING (auth.uid() = user_id);

-- Carts & Cart Items: Users manage own cart
CREATE POLICY "Users manage own cart" ON public.carts
    FOR ALL USING (auth.uid() = user_id OR session_id IS NOT NULL);

CREATE POLICY "Users manage own cart items" ON public.cart_items
    FOR ALL USING (
        cart_id IN (
            SELECT id FROM public.carts WHERE user_id = auth.uid() OR session_id IS NOT NULL
        )
    );

-- Orders: Users view own orders, Admin view all
CREATE POLICY "Users view own orders" ON public.orders
    FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users insert own orders" ON public.orders
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin manage orders" ON public.orders
    FOR ALL USING (public.is_admin());

-- Order items: viewable with order permission
CREATE POLICY "Users view own order items" ON public.order_items
    FOR SELECT USING (
        order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid() OR public.is_admin())
    );

CREATE POLICY "Admin manage order items" ON public.order_items
    FOR ALL USING (public.is_admin());

-- Offers: Public view active, Admin write
CREATE POLICY "Public view active offers" ON public.offers
    FOR SELECT USING (true);

CREATE POLICY "Admin manage offers" ON public.offers
    FOR ALL USING (public.is_admin());

-- Inventory Movements: Admin only
CREATE POLICY "Admin view and manage inventory" ON public.inventory_movements
    FOR ALL USING (public.is_admin());

-- Cancellation & Returns: Users can insert and view their own
CREATE POLICY "Users view own cancellations" ON public.cancellation_requests
    FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users insert cancellations" ON public.cancellation_requests
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin manage cancellations" ON public.cancellation_requests
    FOR ALL USING (public.is_admin());

CREATE POLICY "Users view own returns" ON public.return_requests
    FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users insert returns" ON public.return_requests
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin manage returns" ON public.return_requests
    FOR ALL USING (public.is_admin());

-- ==============================================================================
-- 5. ATOMIC BUSINESS LOGIC FUNCTIONS (Stored Procedures)
-- ==============================================================================

-- Deduct inventory securely on checkout with row locking (SELECT ... FOR UPDATE)
CREATE OR REPLACE FUNCTION public.deduct_inventory_for_order(
    p_order_id UUID
)
RETURNS VOID AS $$
DECLARE
    r RECORD;
    v_new_balance INT;
BEGIN
    FOR r IN (SELECT product_id, quantity FROM public.order_items WHERE order_id = p_order_id)
    LOOP
        -- Lock product row
        SELECT stock_quantity INTO v_new_balance
        FROM public.products
        WHERE id = r.product_id
        FOR UPDATE;

        IF v_new_balance < r.quantity THEN
            RAISE EXCEPTION 'Insufficient stock for product id %', r.product_id;
        END IF;

        UPDATE public.products
        SET stock_quantity = stock_quantity - r.quantity,
            updated_at = timezone('utc'::text, now())
        WHERE id = r.product_id;

        INSERT INTO public.inventory_movements (
            product_id,
            movement_type,
            quantity_changed,
            balance_after,
            reference_id,
            notes
        ) VALUES (
            r.product_id,
            'sale',
            -r.quantity,
            v_new_balance - r.quantity,
            p_order_id::text,
            'Automated inventory deduction on checkout'
        );
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Restore inventory on order cancellation
CREATE OR REPLACE FUNCTION public.restore_inventory_for_order(
    p_order_id UUID,
    p_reason TEXT DEFAULT 'Order cancellation'
)
RETURNS VOID AS $$
DECLARE
    r RECORD;
    v_new_balance INT;
BEGIN
    FOR r IN (SELECT product_id, quantity FROM public.order_items WHERE order_id = p_order_id)
    LOOP
        UPDATE public.products
        SET stock_quantity = stock_quantity + r.quantity,
            updated_at = timezone('utc'::text, now())
        WHERE id = r.product_id
        RETURNING stock_quantity INTO v_new_balance;

        INSERT INTO public.inventory_movements (
            product_id,
            movement_type,
            quantity_changed,
            balance_after,
            reference_id,
            notes
        ) VALUES (
            r.product_id,
            'cancellation_restock',
            r.quantity,
            v_new_balance,
            p_order_id::text,
            p_reason
        );
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile when auth.users signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
        COALESCE((new.raw_user_meta_data->>'role')::user_role, 'customer')
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = EXCLUDED.full_name;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
