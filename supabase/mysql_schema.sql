-- ==============================================================================
-- SIMPLEGROVE E-COMMERCE FULL DATABASE SCHEMA (MySQL / MariaDB Version)
-- Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- Normalized Architecture:
-- 1. USERS
-- 2. CATEGORIES
-- 3. PRODUCTS
-- 4. PRODUCT VARIANTS (Multi-Option Size & Color)
-- 5. PRODUCT IMAGES (Gallery)
-- 6. PRODUCT REVIEWS
-- 7. ORDERS
-- 8. ORDER ITEMS
-- 9. SITE SETTINGS
-- ==============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. USERS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'customer',
    status VARCHAR(30) NOT NULL DEFAULT 'active',
    default_address TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_phone (phone),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. CATEGORIES TABLE (Hierarchical Parent & Subcategories)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(36) PRIMARY KEY,
    slug VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    image_url TEXT NULL,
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

-- ------------------------------------------------------------------------------
-- 3. PRODUCTS TABLE (Simplified Pricing & Normalized Structure)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(36) PRIMARY KEY,
    category_id VARCHAR(36) NULL,
    subcategory_id VARCHAR(36) NULL,
    
    slug VARCHAR(255) NOT NULL UNIQUE,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,

    -- Simplified Pricing Architecture
    regular_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,  -- Base MRP Price (e.g. ৳ 1,250)
    sale_price DECIMAL(10, 2) NULL,                      -- Store Offer Price (optional). If NULL, regular_price is used.
    flash_sale_price DECIMAL(10, 2) NULL,                -- Flash Sale Price (optional)
    flash_sale_ends_at TIMESTAMP NULL,                   -- Countdown timer expiry
    clearance_price DECIMAL(10, 2) NULL,                 -- Final stock clearance price
    discount_badge VARCHAR(50) NULL,                     -- Optional custom badge (e.g. "HOT DEAL")

    -- Inventory & Visibility
    stock_quantity INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,             -- 1 = Live on store, 0 = Hidden draft
    in_stock TINYINT(1) NOT NULL DEFAULT 1,

    -- Variant Configuration
    has_variants TINYINT(1) NOT NULL DEFAULT 0,
    options JSON NULL,                                   -- e.g. [{"name": "Color", "values": ["Pink", "Green"]}]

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

    -- Details & Specifications
    short_description TEXT NULL,
    description TEXT NULL,
    care_guide TEXT NULL,
    material VARCHAR(100) NULL,
    dimensions VARCHAR(100) NULL,
    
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

-- ------------------------------------------------------------------------------
-- 4. PRODUCT VARIANTS TABLE (Multi-Option Size & Color Combinations)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_variants (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,                          -- e.g. "Pastel Pink / 500ml"
    regular_price DECIMAL(10, 2) NULL,                   -- If NULL, inherits parent product's regular_price
    sale_price DECIMAL(10, 2) NULL,                      -- If NULL, inherits parent product's sale_price
    stock_quantity INT NOT NULL DEFAULT 0,
    image_url TEXT NULL,
    options JSON NULL,                                   -- e.g. {"Color": "Pastel Pink", "Size": "500ml"}
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_pvar_lookup (product_id, is_active),
    INDEX idx_pvar_sku (sku),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 5. PRODUCT IMAGES TABLE (1-to-Many Gallery)
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 6. PRODUCT REVIEWS TABLE (1-to-Many Customer Reviews)
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 7. ORDERS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(36) PRIMARY KEY,
    order_number VARCHAR(64) NOT NULL UNIQUE,
    user_id VARCHAR(36) NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(50) NOT NULL,
    customer_email VARCHAR(255) NULL,
    customer_address TEXT NOT NULL,
    delivery_area VARCHAR(50) NOT NULL,                  -- 'inside_dhaka' or 'outside_dhaka'
    special_notes TEXT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    delivery_fee DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL DEFAULT 'cash_on_delivery',
    payment_status VARCHAR(50) NOT NULL DEFAULT 'pending',
    order_status VARCHAR(50) NOT NULL DEFAULT 'confirmed',
    applied_coupon VARCHAR(50) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_orders_user (user_id, created_at),
    INDEX idx_orders_number (order_number),
    INDEX idx_orders_status (order_status),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 8. ORDER ITEMS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) NOT NULL,
    product_id VARCHAR(36) NULL,
    variant_id VARCHAR(36) NULL,
    product_name VARCHAR(255) NOT NULL,
    variant_name VARCHAR(150) NULL,
    product_image TEXT NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    total DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_oi_order (order_id),
    INDEX idx_oi_product (product_id),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 9. SITE SETTINGS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS site_settings (
    `key` VARCHAR(100) PRIMARY KEY,
    `value` JSON NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
