-- ==============================================================================
-- SimpleGrove E-Commerce High-Performance Database Schema
-- Fully Normalized & Simplified Pricing Architecture:
-- 1. categories
-- 2. products
-- 3. product_variants
-- 4. product_images
-- 5. product_reviews
-- ==============================================================================

-- 1. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    image_url TEXT,
    icon VARCHAR(50) DEFAULT 'category',
    parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    is_parent BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    subcategory_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    
    slug VARCHAR(255) NOT NULL UNIQUE,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,

    -- Simplified & Intuitive Pricing Architecture
    regular_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,  -- Base MRP Price (e.g. ৳ 1,250)
    sale_price NUMERIC(10, 2),                           -- Offer Price (e.g. ৳ 990). If empty, regular_price is used.
    flash_sale_price NUMERIC(10, 2),                     -- Used only during limited Flash Sales
    flash_sale_ends_at TIMESTAMPTZ,                      -- Countdown timer expiry
    clearance_price NUMERIC(10, 2),                      -- Used only for final stock clearance
    discount_badge VARCHAR(50),                          -- Optional custom badge override (e.g. "HOT DEAL")

    -- Inventory & Visibility
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,             -- true = Live on Store, false = Hidden Draft
    in_stock BOOLEAN NOT NULL DEFAULT true,

    -- Variant Configuration
    has_variants BOOLEAN NOT NULL DEFAULT false,
    options JSONB DEFAULT '[]'::jsonb,                   -- e.g. [{"name": "Color", "values": ["Red", "Blue"]}, {"name": "Size", "values": ["S", "M", "L"]}]

    -- Promotion Flags
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_best_seller BOOLEAN NOT NULL DEFAULT false,
    is_flash_sale BOOLEAN NOT NULL DEFAULT false,
    is_combo BOOLEAN NOT NULL DEFAULT false,
    is_clearance BOOLEAN NOT NULL DEFAULT false,

    -- Affiliate Support
    is_affiliate BOOLEAN NOT NULL DEFAULT false,
    affiliate_url TEXT,
    affiliate_partner VARCHAR(100),
    affiliate_button_text VARCHAR(100),

    -- Details & Specs
    short_description TEXT,
    description TEXT,
    care_guide TEXT,
    material VARCHAR(100),
    dimensions VARCHAR(100),
    
    -- Dynamic Specifications & Highlights
    features JSONB DEFAULT '[]'::jsonb,
    specifications JSONB DEFAULT '[]'::jsonb,

    -- Cached Rating Aggregates
    rating NUMERIC(3, 2) NOT NULL DEFAULT 5.00,
    review_count INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. PRODUCT VARIANTS TABLE (For Multi-Option: Color + Size combinations)
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,                          -- e.g. "Red / L" or "Blue / XL"
    regular_price NUMERIC(10, 2),                        -- Variant MRP (If NULL, inherits parent product's regular_price)
    sale_price NUMERIC(10, 2),                           -- Variant Sale Price (If NULL, inherits parent product's sale_price)
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    image_url TEXT,                                      -- Specific image shown when this variant/color is selected
    options JSONB DEFAULT '{}'::jsonb,                   -- Key-value pair e.g. {"color": "Red", "size": "L"}
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. PRODUCT IMAGES TABLE (1-to-Many Gallery)
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    alt VARCHAR(255),
    is_primary BOOLEAN NOT NULL DEFAULT false,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. PRODUCT REVIEWS TABLE (1-to-Many Customer Reviews)
CREATE TABLE IF NOT EXISTS public.product_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    author_name VARCHAR(150) NOT NULL,
    author_location VARCHAR(150),
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    is_verified_purchase BOOLEAN NOT NULL DEFAULT true,
    status VARCHAR(20) NOT NULL DEFAULT 'approved',      -- 'approved', 'pending', 'rejected'
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 6. PERFORMANCE INDEXES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active ON public.categories(is_active, sort_order);

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(is_active, category_id);
CREATE INDEX IF NOT EXISTS idx_products_subcategory_id ON public.products(is_active, subcategory_id);
CREATE INDEX IF NOT EXISTS idx_products_active_price ON public.products(is_active, regular_price, sale_price);
CREATE INDEX IF NOT EXISTS idx_products_active_created ON public.products(is_active, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_products_active_featured ON public.products(is_active, is_featured) WHERE is_active = true AND is_featured = true;
CREATE INDEX IF NOT EXISTS idx_products_active_flash ON public.products(is_active, is_flash_sale) WHERE is_active = true AND is_flash_sale = true;
CREATE INDEX IF NOT EXISTS idx_products_active_bestseller ON public.products(is_active, is_best_seller) WHERE is_active = true AND is_best_seller = true;
CREATE INDEX IF NOT EXISTS idx_products_active_combo ON public.products(is_active, is_combo) WHERE is_active = true AND is_combo = true;

-- Relational Lookups
CREATE INDEX IF NOT EXISTS idx_product_variants_lookup ON public.product_variants(product_id, is_active);
CREATE INDEX IF NOT EXISTS idx_product_images_lookup ON public.product_images(product_id, is_primary, sort_order);
CREATE INDEX IF NOT EXISTS idx_product_reviews_lookup ON public.product_reviews(product_id, status, created_at DESC);

-- JSONB Indexes
CREATE INDEX IF NOT EXISTS idx_products_features ON public.products USING GIN(features);
CREATE INDEX IF NOT EXISTS idx_products_specifications ON public.products USING GIN(specifications);
CREATE INDEX IF NOT EXISTS idx_products_options ON public.products USING GIN(options);

-- ==============================================================================
-- 7. AUTOMATED UPDATED_AT TRIGGER
-- ==============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS tr_categories_updated_at ON public.categories;
CREATE TRIGGER tr_categories_updated_at BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS tr_products_updated_at ON public.products;
CREATE TRIGGER tr_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS tr_product_variants_updated_at ON public.product_variants;
CREATE TRIGGER tr_product_variants_updated_at BEFORE UPDATE ON public.product_variants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS tr_product_reviews_updated_at ON public.product_reviews;
CREATE TRIGGER tr_product_reviews_updated_at BEFORE UPDATE ON public.product_reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==============================================================================
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active categories" ON public.categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view active products" ON public.products FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view active variants" ON public.product_variants FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view product images" ON public.product_images FOR SELECT USING (true);
CREATE POLICY "Public can view approved reviews" ON public.product_reviews FOR SELECT USING (status = 'approved');

CREATE POLICY "Service role access categories" ON public.categories FOR ALL USING (auth.role() = 'service_role' OR auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Service role access products" ON public.products FOR ALL USING (auth.role() = 'service_role' OR auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Service role access variants" ON public.product_variants FOR ALL USING (auth.role() = 'service_role' OR auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Service role access product images" ON public.product_images FOR ALL USING (auth.role() = 'service_role' OR auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Service role access product reviews" ON public.product_reviews FOR ALL USING (auth.role() = 'service_role' OR auth.jwt() ->> 'role' = 'admin');
