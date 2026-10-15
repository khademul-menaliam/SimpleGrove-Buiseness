-- ==============================================================================
-- SimpleGrove E-Commerce High-Performance Database Schema (MySQL / MariaDB Version)
-- Fully Normalized Architecture (Categories, Products, Variants, Images, Reviews)
-- ==============================================================================

-- 1. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(36) PRIMARY KEY,
    slug VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    image_url TEXT,
    icon VARCHAR(50) DEFAULT 'category',
    parent_id VARCHAR(36) NULL,
    is_parent TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_cat_slug (slug),
    INDEX idx_cat_active (is_active, sort_order),
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(36) PRIMARY KEY,
    category_id VARCHAR(36) NULL,
    subcategory_id VARCHAR(36) NULL,
    
    slug VARCHAR(255) NOT NULL UNIQUE,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,

    -- Simplified Pricing Architecture
    regular_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,  -- Base MRP
    sale_price DECIMAL(10, 2) NULL,                      -- Store Offer Price (optional)
    flash_sale_price DECIMAL(10, 2) NULL,                -- Flash Sale Price (optional)
    flash_sale_ends_at TIMESTAMP NULL,                   -- Flash Sale timer
    clearance_price DECIMAL(10, 2) NULL,                 -- Final stock clearance
    discount_badge VARCHAR(50) NULL,

    -- Inventory & Visibility
    stock_quantity INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    in_stock TINYINT(1) NOT NULL DEFAULT 1,

    -- Variants Configuration (Multi-option e.g. Color + Size)
    has_variants TINYINT(1) NOT NULL DEFAULT 0,
    options JSON NULL,

    -- Promotion Flags
    is_featured TINYINT(1) NOT NULL DEFAULT 0,
    is_best_seller TINYINT(1) NOT NULL DEFAULT 0,
    is_flash_sale TINYINT(1) NOT NULL DEFAULT 0,
    is_combo TINYINT(1) NOT NULL DEFAULT 0,
    is_clearance TINYINT(1) NOT NULL DEFAULT 0,

    -- Affiliate Support
    is_affiliate TINYINT(1) NOT NULL DEFAULT 0,
    affiliate_url TEXT NULL,
    affiliate_partner VARCHAR(100) NULL,
    affiliate_button_text VARCHAR(100) NULL,

    -- Details & Specs
    short_description TEXT NULL,
    description TEXT NULL,
    care_guide TEXT NULL,
    material VARCHAR(100) NULL,
    dimensions VARCHAR(100) NULL,
    
    -- Dynamic JSON Storage
    features JSON NULL,
    specifications JSON NULL,

    -- Cached Rating Aggregates
    rating DECIMAL(3, 2) NOT NULL DEFAULT 5.00,
    review_count INT NOT NULL DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_prod_slug (slug),
    INDEX idx_prod_sku (sku),
    INDEX idx_prod_active_cat (is_active, category_id),
    INDEX idx_prod_active_subcat (is_active, subcategory_id),
    INDEX idx_prod_active_price (is_active, regular_price, sale_price),
    INDEX idx_prod_active_created (is_active, created_at),
    INDEX idx_prod_featured (is_active, is_featured),
    INDEX idx_prod_flash (is_active, is_flash_sale),
    INDEX idx_prod_bestseller (is_active, is_best_seller),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (subcategory_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. PRODUCT VARIANTS TABLE (For Multi-Option combinations e.g. Color + Size)
CREATE TABLE IF NOT EXISTS product_variants (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,                          -- e.g. "Red / L"
    regular_price DECIMAL(10, 2) NULL,                   -- If NULL, inherits parent product's regular_price
    sale_price DECIMAL(10, 2) NULL,                      -- If NULL, inherits parent product's sale_price
    stock_quantity INT NOT NULL DEFAULT 0,
    image_url TEXT NULL,
    options JSON NULL,                                   -- e.g. {"color": "Red", "size": "L"}
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_pvar_lookup (product_id, is_active),
    INDEX idx_var_sku (sku),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. PRODUCT IMAGES TABLE
CREATE TABLE IF NOT EXISTS product_images (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    url TEXT NOT NULL,
    alt VARCHAR(255) NULL,
    is_primary TINYINT(1) NOT NULL DEFAULT 0,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pimg_lookup (product_id, is_primary, sort_order),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. PRODUCT REVIEWS TABLE
CREATE TABLE IF NOT EXISTS product_reviews (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    author_name VARCHAR(150) NOT NULL,
    author_location VARCHAR(150) NULL,
    rating INT NOT NULL,
    comment TEXT NOT NULL,
    is_verified_purchase TINYINT(1) NOT NULL DEFAULT 1,
    status VARCHAR(20) NOT NULL DEFAULT 'approved',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_prev_lookup (product_id, status, created_at),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
