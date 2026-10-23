-- ==============================================================================
-- SuperBazaar Realistic Seed Data
-- ==============================================================================

-- 1. Insert Categories
INSERT INTO public.categories (id, name, slug, description, icon_name, display_order)
VALUES
    ('c1111111-1111-1111-1111-111111111101', 'Grocery & Staples', 'grocery-staples', 'Atta, Rice, Dal, Edible Oils, Spices & Grains', 'ShoppingBag', 1),
    ('c1111111-1111-1111-1111-111111111102', 'Fresh Fruits & Vegetables', 'fruits-vegetables', 'Farm fresh organic vegetables and handpicked fruits', 'Apple', 2),
    ('c1111111-1111-1111-1111-111111111103', 'Dairy & Bakery', 'dairy-bakery', 'Fresh milk, paneer, curd, butter, eggs and breads', 'Milk', 3),
    ('c1111111-1111-1111-1111-111111111104', 'Snacks & Packaged Food', 'snacks-packaged-food', 'Biscuits, namkeen, instant noodles, dry fruits & chocolates', 'Cookie', 4),
    ('c1111111-1111-1111-1111-111111111105', 'Beverages', 'beverages', 'Tea, premium coffee, fruit juices, health drinks and syrups', 'Coffee', 5),
    ('c1111111-1111-1111-1111-111111111106', 'Personal Care', 'personal-care', 'Soaps, skin care, oral care, shampoos and grooming', 'HeartPulse', 6),
    ('c1111111-1111-1111-1111-111111111107', 'Home & Kitchen Care', 'home-care', 'Detergents, floor cleaners, dishwash bars and liquids', 'Sparkles', 7),
    ('c1111111-1111-1111-1111-111111111108', 'Household Essentials', 'household-items', 'Storage containers, mop buckets, aluminium foil & cleaners', 'Home', 8)
ON CONFLICT (id) DO NOTHING;

-- 2. Insert Realistic Sample Products
INSERT INTO public.products (
    id, name, slug, description, category_id, sku, unit, original_price, selling_price, stock_quantity, low_stock_threshold, image_url, is_active, is_featured, is_best_seller, rating, reviews_count
) VALUES
    -- Grocery & Staples
    (
        'p1111111-1111-1111-1111-111111111101',
        'Aashirvaad Shudh Chakki Atta (Whole Wheat Flour)',
        'aashirvaad-shudh-chakki-atta-5kg',
        'Made from 100% whole wheat grains with zero maida. Superior 4-step advantage process ensures wholesome nourishment and soft rotis.',
        'c1111111-1111-1111-1111-111111111101',
        'GROC-ATTA-5KG',
        '5 kg',
        290.00,
        248.00,
        65,
        15,
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
        true, true, true, 4.8, 1240
    ),
    (
        'p1111111-1111-1111-1111-111111111102',
        'Fortune Sunlite Refined Sunflower Oil',
        'fortune-sunlite-sunflower-oil-1l',
        'Enriched with Vitamin A & D, light and healthy cooking oil perfect for Indian cooking.',
        'c1111111-1111-1111-1111-111111111101',
        'GROC-OIL-1L',
        '1 L Pouch',
        175.00,
        138.00,
        80,
        20,
        'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80',
        true, true, true, 4.7, 980
    ),
    (
        'p1111111-1111-1111-1111-111111111103',
        'India Gate Classic Basmati Rice',
        'india-gate-classic-basmati-rice-5kg',
        'Aged to perfection, extra-long slender grains with distinctive exotic aroma and delicate taste.',
        'c1111111-1111-1111-1111-111111111101',
        'GROC-RICE-5KG',
        '5 kg',
        640.00,
        499.00,
        45,
        10,
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80',
        true, false, true, 4.9, 810
    ),
    (
        'p1111111-1111-1111-1111-111111111104',
        'Tata Sampann Unpolished Toor Dal',
        'tata-sampann-unpolished-toor-dal-1kg',
        'Rich in natural protein, dietary fiber and unpolished to retain authentic nutritional benefits.',
        'c1111111-1111-1111-1111-111111111101',
        'GROC-DAL-1KG',
        '1 kg',
        185.00,
        149.00,
        50,
        12,
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
        true, false, false, 4.6, 320
    ),
    (
        'p1111111-1111-1111-1111-111111111105',
        'Madhur Pure & Hygienic Sugar',
        'madhur-pure-hygienic-sugar-1kg',
        'Sulphur-free refined crystalline sugar, untouched by hand for utmost safety and sweetness.',
        'c1111111-1111-1111-1111-111111111101',
        'GROC-SUG-1KG',
        '1 kg',
        58.00,
        46.00,
        120,
        25,
        'https://images.unsplash.com/photo-1622484216267-be757c96a793?w=600&auto=format&fit=crop&q=80',
        true, false, false, 4.5, 412
    ),

    -- Fresh Fruits & Vegetables
    (
        'p1111111-1111-1111-1111-111111111106',
        'Fresh Nasik Red Onions',
        'fresh-nasik-red-onions-1kg',
        'Crisp, pungently sweet red onions sourced fresh from certified farms in Maharashtra.',
        'c1111111-1111-1111-1111-111111111102',
        'VEG-ONION-1KG',
        '1 kg',
        40.00,
        28.00,
        150,
        30,
        'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&auto=format&fit=crop&q=80',
        true, true, true, 4.4, 520
    ),
    (
        'p1111111-1111-1111-1111-111111111107',
        'Farm Fresh Hybrid Tomatoes',
        'farm-fresh-hybrid-tomatoes-1kg',
        'Plump, juicy, firm vine-ripened red tomatoes ideal for curries, salads and purees.',
        'c1111111-1111-1111-1111-111111111102',
        'VEG-TOMATO-1KG',
        '1 kg',
        45.00,
        32.00,
        90,
        25,
        'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80',
        true, false, true, 4.5, 390
    ),
    (
        'p1111111-1111-1111-1111-111111111108',
        'Shimla Royal Delicious Red Apples',
        'shimla-royal-delicious-red-apples-4pcs',
        'Crisp, sweet, fragrant hand-picked apples packed with vitamins and antioxidants.',
        'c1111111-1111-1111-1111-111111111102',
        'FRUIT-APPLE-4PC',
        '4 pcs (~650g)',
        190.00,
        149.00,
        35,
        10,
        'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80',
        true, true, false, 4.7, 210
    ),
    (
        'p1111111-1111-1111-1111-111111111109',
        'Fresh Robusta Bananas',
        'fresh-robusta-bananas-6pcs',
        'Naturally ripened, energizing sweet yellow bananas rich in potassium and fiber.',
        'c1111111-1111-1111-1111-111111111102',
        'FRUIT-BANANA-6PC',
        '6 pcs (1 Bunch)',
        48.00,
        36.00,
        60,
        15,
        'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&auto=format&fit=crop&q=80',
        true, false, false, 4.6, 175
    ),

    -- Dairy & Bakery
    (
        'p1111111-1111-1111-1111-111111111110',
        'Amul Pasteurised Butter',
        'amul-pasteurised-butter-500g',
        'The taste of India. Rich, creamy salted butter crafted from fresh cow and buffalo milk.',
        'c1111111-1111-1111-1111-111111111103',
        'DAIRY-BUTTER-500G',
        '500 g Carton',
        285.00,
        268.00,
        70,
        20,
        'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&auto=format&fit=crop&q=80',
        true, true, true, 4.9, 1420
    ),
    (
        'p1111111-1111-1111-1111-111111111111',
        'Amul Malai Fresh Paneer',
        'amul-malai-fresh-paneer-200g',
        'Soft, velvety smooth cottage cheese cubes packed with rich protein for daily cooking.',
        'c1111111-1111-1111-1111-111111111103',
        'DAIRY-PANEER-200G',
        '200 g Pack',
        92.00,
        84.00,
        40,
        10,
        'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80',
        true, false, true, 4.8, 640
    ),
    (
        'p1111111-1111-1111-1111-111111111112',
        'Britannia 100% Whole Wheat Bread',
        'britannia-100-whole-wheat-bread-400g',
        'Freshly baked oven-soft brown bread packed with natural goodness of whole wheat grains.',
        'c1111111-1111-1111-1111-111111111103',
        'BAKERY-BREAD-400G',
        '400 g Pack',
        55.00,
        48.00,
        25,
        8,
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
        true, false, false, 4.5, 310
    ),

    -- Snacks & Packaged Food
    (
        'p1111111-1111-1111-1111-111111111113',
        'Maggi 2-Minute Masala Instant Noodles',
        'maggi-2-minute-masala-noodles-12pack',
        'Indias favourite instant masala noodle snack packed with the goodness of roasted spices and iron.',
        'c1111111-1111-1111-1111-111111111104',
        'SNACK-MAGGI-12PK',
        '12 x 70g (840g Pack)',
        170.00,
        142.00,
        90,
        20,
        'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=600&auto=format&fit=crop&q=80',
        true, true, true, 4.8, 1890
    ),
    (
        'p1111111-1111-1111-1111-111111111114',
        'Haldirams Nagpur Aloo Bhujia',
        'haldirams-nagpur-aloo-bhujia-400g',
        'Crispy spiced potato & gram flour threads seasoned with classic mint and tangy spices.',
        'c1111111-1111-1111-1111-111111111104',
        'SNACK-BHUJIA-400G',
        '400 g Pouch',
        115.00,
        98.00,
        75,
        15,
        'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
        true, false, false, 4.7, 730
    ),

    -- Beverages
    (
        'p1111111-1111-1111-1111-111111111115',
        'Tata Tea Gold Premium Tea',
        'tata-tea-gold-premium-tea-500g',
        'Exquisite blend of fine Assam CTC teas with gently rolled 15% long leaves for rich aroma.',
        'c1111111-1111-1111-1111-111111111105',
        'BEV-TEA-500G',
        '500 g Box',
        330.00,
        269.00,
        60,
        15,
        'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80',
        true, true, true, 4.8, 860
    ),
    (
        'p1111111-1111-1111-1111-111111111116',
        'Nescafe Classic Instant Coffee Jar',
        'nescafe-classic-instant-coffee-200g',
        'Signature dark roast 100% pure coffee beans delivering bold flavor and comforting aroma.',
        'c1111111-1111-1111-1111-111111111105',
        'BEV-COFFEE-200G',
        '200 g Glass Jar',
        640.00,
        545.00,
        40,
        10,
        'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80',
        true, false, false, 4.7, 510
    ),

    -- Personal Care
    (
        'p1111111-1111-1111-1111-111111111117',
        'Dettol Original Germ Protection Bathing Soap',
        'dettol-original-soap-combo-5x125g',
        'Antibacterial soap bar recommended by the Indian Medical Association for total family hygiene.',
        'c1111111-1111-1111-1111-111111111106',
        'CARE-DETTOL-5PK',
        '5 x 125g (Buy 4 Get 1 Free)',
        275.00,
        215.00,
        85,
        20,
        'https://images.unsplash.com/photo-1607006314349-2780e927db79?w=600&auto=format&fit=crop&q=80',
        true, true, true, 4.8, 1120
    ),
    (
        'p1111111-1111-1111-1111-111111111118',
        'Colgate Strong Teeth Anticavity Toothpaste',
        'colgate-strong-teeth-toothpaste-500g',
        'Amino Shakti calcium booster formula strengthening enamel to fight cavities and refresh breath.',
        'c1111111-1111-1111-1111-111111111106',
        'CARE-COLGATE-500G',
        '500 g Saver Pack',
        290.00,
        229.00,
        70,
        15,
        'https://images.unsplash.com/photo-1559591937-e1032b509f6e?w=600&auto=format&fit=crop&q=80',
        true, false, false, 4.6, 680
    ),

    -- Home & Kitchen Care
    (
        'p1111111-1111-1111-1111-111111111119',
        'Surf Excel Matic Top Load Detergent Powder',
        'surf-excel-matic-top-load-2kg',
        'Engineered for top load washing machines with optical brighteners and quick stain removal.',
        'c1111111-1111-1111-1111-111111111107',
        'HOME-SURF-2KG',
        '2 kg Box',
        460.00,
        375.00,
        50,
        15,
        'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80',
        true, true, true, 4.8, 930
    ),
    (
        'p1111111-1111-1111-1111-111111111120',
        'Vim Dishwash Liquid Gel - Lemon',
        'vim-dishwash-gel-lemon-2l',
        'Powerful degreasing concentrate with real lemon extract. 1 spoon cleans an entire sinkful of utensils.',
        'c1111111-1111-1111-1111-111111111107',
        'HOME-VIM-2L',
        '2 L Bottle',
        425.00,
        340.00,
        55,
        12,
        'https://images.unsplash.com/photo-1585670210693-e7fdd16b142e?w=600&auto=format&fit=crop&q=80',
        true, false, false, 4.7, 480
    ),

    -- Household Essentials
    (
        'p1111111-1111-1111-1111-111111111121',
        'Milton Micro Star Airtight Kitchen Container Set',
        'milton-micro-star-container-set-4pcs',
        'BPA-free microwave safe food storage modular containers for spices, cereals and pulses.',
        'c1111111-1111-1111-1111-111111111108',
        'HOUSE-MILTON-4PC',
        'Set of 4 Containers',
        520.00,
        369.00,
        30,
        8,
        'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600&auto=format&fit=crop&q=80',
        true, false, false, 4.6, 290
    )
ON CONFLICT (id) DO NOTHING;

-- 3. Initial Inventory Movements
INSERT INTO public.inventory_movements (product_id, movement_type, quantity_changed, balance_after, notes)
SELECT id, 'purchase', stock_quantity, stock_quantity, 'Initial supermarket warehouse stock'
FROM public.products
ON CONFLICT DO NOTHING;

-- 4. Active Offers & Discounts
INSERT INTO public.offers (
    id, code, title, description, banner_url, discount_type, discount_value, max_discount_amount, min_order_amount, starts_at, ends_at, usage_limit, is_active
) VALUES
    (
        'o1111111-1111-1111-1111-111111111101',
        'SUPERDEAL10',
        'Flat 10% Extra Off on Supermarket Bestsellers',
        'Get an extra 10% instant discount on orders above ₹799. Valid on all grocery staples and daily essentials.',
        'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80',
        'percentage',
        10.00,
        150.00,
        799.00,
        NOW() - INTERVAL '1 day',
        NOW() + INTERVAL '3 days',
        500,
        true
    ),
    (
        'o1111111-1111-1111-1111-111111111102',
        'FRESHSAVER50',
        'Flat ₹50 Off on Fresh Vegetables & Fruits',
        'Save ₹50 instantly on your farm fresh veggie order above ₹399.',
        'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=1200&auto=format&fit=crop&q=80',
        'fixed_amount',
        50.00,
        50.00,
        399.00,
        NOW() - INTERVAL '2 days',
        NOW() + INTERVAL '5 days',
        1000,
        true
    ),
    (
        'o1111111-1111-1111-1111-111111111103',
        'MEGAWELCOME',
        'First Order Special: Flat 15% Off',
        'Welcome to SuperBazaar! Enjoy 15% discount up to ₹200 on your first grocery delivery.',
        'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=1200&auto=format&fit=crop&q=80',
        'percentage',
        15.00,
        200.00,
        499.00,
        NOW() - INTERVAL '5 days',
        NOW() + INTERVAL '30 days',
        2000,
        true
    )
ON CONFLICT (id) DO NOTHING;
