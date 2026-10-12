-- ==============================================================================
-- SIMPLEGROVE E-COMMERCE PRODUCTION SEED DATA (MySQL / MariaDB Version)
-- Normalized, English-Only, Simplified Pricing
-- Run this AFTER executing supabase/mysql_schema.sql
-- ==============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. CATEGORIES SEED DATA
-- ------------------------------------------------------------------------------
INSERT INTO categories (id, slug, name, description, image_url, icon, is_parent, sort_order, is_active) VALUES
('a0000000-0000-0000-0000-000000000001', 'baby-care', 'Baby Care & Feeding', '100% Food-grade safe, BPA-free baby essentials and feeding accessories.', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 'child_care', 1, 1, 1),
('a0000000-0000-0000-0000-000000000002', 'drinkware', 'Hydration & Drinkware', 'Eco-friendly borosilicate thermal tumblers, glass bottles, and travel mugs.', 'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80', 'water_bottle', 1, 2, 1),
('a0000000-0000-0000-0000-000000000003', 'smart-living', 'Smart Lifestyle Gadgets', 'Modern ergonomic home essentials, kitchen organizers, and smart accessories.', 'https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80', 'home_iot_device', 1, 3, 1)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- ------------------------------------------------------------------------------
-- 2. SUBCATEGORIES SEED DATA
-- ------------------------------------------------------------------------------
INSERT INTO categories (id, slug, name, description, parent_id, is_parent, sort_order, is_active) VALUES
('a0000000-0000-0000-0000-000000000011', 'feeding-bottles', 'Feeding Bottles', 'Anti-colic and thermal glass feeding bottles.', 'a0000000-0000-0000-0000-000000000001', 0, 1, 1),
('a0000000-0000-0000-0000-000000000012', 'bowls-spoons', 'Bowls & Cutlery', 'Ergonomic suction bowls and soft silicone baby spoons.', 'a0000000-0000-0000-0000-000000000001', 0, 2, 1),
('a0000000-0000-0000-0000-000000000021', 'tumblers', 'Glass Tumblers', 'Double-wall insulated glass tumblers with bamboo lids.', 'a0000000-0000-0000-0000-000000000002', 0, 1, 1)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- ------------------------------------------------------------------------------
-- 3. PRODUCTS SEED DATA (Clean & Simplified Pricing)
-- ------------------------------------------------------------------------------
INSERT INTO products (
    id, slug, sku, name, category_id, subcategory_id,
    regular_price, sale_price, stock_quantity, in_stock, is_active,
    has_variants, is_featured, is_best_seller, is_flash_sale, is_combo, is_clearance,
    short_description, description, care_guide, material, dimensions,
    features, specifications, rating, review_count
) VALUES
(
    'b0000000-0000-0000-0000-000000000001',
    'anti-colic-thermal-glass-baby-bottle',
    'SG-BC-101',
    'Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)',
    'a0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000011',
    1650.00,
    1250.00,
    45,
    1,
    1,
    1,
    1,
    1,
    0,
    0,
    0,
    '100% BPA-free borosilicate thermal glass bottle with anti-colic silicone nipple.',
    'Engineered for maximum baby comfort and safety. Made from high-grade borosilicate glass that resists sudden thermal shocks from freezing to boiling temperatures. Easily sterilizable.',
    'Boil in hot water for 3-5 minutes or wash with warm soapy water using a bottle brush.',
    'Borosilicate Glass & Medical Grade Silicone',
    '6.5 x 18 cm (240ml)',
    '["100% BPA-Free & Non-Toxic", "Anti-Colic Air Valve System", "Thermal Shock Resistant (-20°C to 150°C)", "Wide Neck for Easy Cleaning"]',
    '[{"label": "Capacity", "value": "240ml / 8oz"}, {"label": "Nipple Flow", "value": "Medium (3m+)"}, {"label": "Sterilization", "value": "Boiling / UV Safe"}]',
    4.90,
    38
),
(
    'b0000000-0000-0000-0000-000000000002',
    'ergonomic-suction-baby-bowl-spoon',
    'SG-BC-102',
    'Ergonomic Suction Baby Feeding Bowl with Soft Spoon Set',
    'a0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000012',
    1150.00,
    890.00,
    30,
    1,
    1,
    0,
    1,
    1,
    0,
    0,
    0,
    'Food-grade silicone suction bowl with strong table grip to prevent messy spills.',
    'Helps your baby transition to independent self-feeding. The powerful suction base secures firmly to high chairs and flat surfaces. Comes with a soft gum-friendly silicone spoon.',
    'Dishwasher safe on top rack or hand wash with mild baby-safe soap.',
    '100% Food-Grade Platinum Silicone',
    '12 x 8.5 cm',
    '["Powerful Non-Slip Suction Base", "Soft Gum-Friendly Spoon Tip", "Microwave & Dishwasher Safe", "BPA, PVC & Phthalate Free"]',
    '[{"label": "Age Group", "value": "6 Months+"}, {"label": "Temperature Range", "value": "-40°C to 220°C"}]',
    4.85,
    24
),
(
    'b0000000-0000-0000-0000-000000000003',
    'insulated-borosilicate-tumbler-bamboo-lid',
    'SG-DW-201',
    'Insulated Borosilicate Glass Tumbler with Bamboo Lid & Straw (500ml)',
    'a0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000021',
    990.00,
    790.00,
    50,
    1,
    1,
    1,
    1,
    1,
    0,
    0,
    0,
    'Eco-friendly thermal borosilicate glass tumbler with natural bamboo lid and reusable straw.',
    'A sleek and stylish beverage companion for iced coffee, smoothies, detox water, and fresh juices. Features a silicone sealing ring for leak prevention.',
    'Hand wash the bamboo lid and dry thoroughly. Glass tumbler and straw are dishwasher safe.',
    'Borosilicate Glass, Natural Bamboo & Silicone',
    '7.5 x 16.5 cm (500ml)',
    '["Eco-Friendly Natural Bamboo Lid", "Double Wall Thermal Insulation", "Includes Reusable Silicone Straw", "Odor & Stain Resistant Glass"]',
    '[{"label": "Volume", "value": "500ml / 17oz"}, {"label": "Lid Type", "value": "Bamboo with Silicone Seal"}]',
    4.92,
    42
)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- ------------------------------------------------------------------------------
-- 4. PRODUCT VARIANTS SEED DATA (Size & Color Combinations)
-- ------------------------------------------------------------------------------
INSERT INTO product_variants (id, product_id, sku, name, regular_price, sale_price, stock_quantity, image_url, options, is_active) VALUES
(
    'd0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    'SG-BC-101-PINK-240ML',
    'Pastel Pink / 240ml',
    1650.00,
    1250.00,
    20,
    'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
    '{"Color": "Pastel Pink", "Size": "240ml"}',
    1
),
(
    'd0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000001',
    'SG-BC-101-MINT-240ML',
    'Mint Green / 240ml',
    1650.00,
    1250.00,
    25,
    'https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80',
    '{"Color": "Mint Green", "Size": "240ml"}',
    1
),
(
    'd0000000-0000-0000-0000-000000000003',
    'b0000000-0000-0000-0000-000000000003',
    'SG-DW-201-CLEAR-500ML',
    'Crystal Clear / 500ml',
    990.00,
    790.00,
    30,
    'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80',
    '{"Color": "Crystal Clear", "Size": "500ml"}',
    1
),
(
    'd0000000-0000-0000-0000-000000000004',
    'b0000000-0000-0000-0000-000000000003',
    'SG-DW-201-AMBER-500ML',
    'Warm Amber / 500ml',
    990.00,
    790.00,
    20,
    'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80',
    '{"Color": "Warm Amber", "Size": "500ml"}',
    1
)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- ------------------------------------------------------------------------------
-- 5. PRODUCT GALLERY IMAGES SEED DATA
-- ------------------------------------------------------------------------------
INSERT INTO product_images (id, product_id, url, alt, sort_order, is_primary) VALUES
('c0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 'Anti-Colic Thermal Glass Baby Feeding Bottle', 0, 1),
('c0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80', 'Ergonomic Suction Baby Feeding Bowl with Spoon', 0, 1),
('c0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80', 'Insulated Borosilicate Glass Tumbler with Bamboo Lid', 0, 1)
ON DUPLICATE KEY UPDATE url = VALUES(url);

-- ------------------------------------------------------------------------------
-- 6. PRODUCT REVIEWS SEED DATA
-- ------------------------------------------------------------------------------
INSERT INTO product_reviews (id, product_id, author_name, author_location, rating, comment, is_verified_purchase, status) VALUES
('e0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Tania Ahmed', 'Dhaka, Bangladesh', 5, 'Exceptional quality feeding bottle. The borosilicate glass is durable and thermal resistant. Highly recommend for new mothers.', 1, 'approved'),
('e0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002', 'Sadia Rahman', 'Chittagong, Bangladesh', 5, 'The suction base is very strong and my baby can no longer toss the bowl around. The silicone spoon is very soft on baby gums.', 1, 'approved'),
('e0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000003', 'Farhan Kabir', 'Sylhet, Bangladesh', 5, 'Super aesthetic tumbler! Keeps cold drinks fresh for hours and the bamboo lid looks premium.', 1, 'approved')
ON DUPLICATE KEY UPDATE comment = VALUES(comment);

-- ------------------------------------------------------------------------------
-- 7. USERS SEED DATA (Store Administrator & Customers)
-- ------------------------------------------------------------------------------
INSERT INTO users (id, name, email, phone, password_hash, role, status, default_address) VALUES
-- Admin Account (Email: admin@simplegrove.com | Password: admin123456 | Phone: 01700000000)
(
    'u0000000-0000-0000-0000-000000000000',
    'Store Administrator',
    'admin@simplegrove.com',
    '01700000000',
    'b7a6bdfd941d261dbd88f6bf92869143:ecfc17b3cfe5eaaadf28bd1c6871cbac37a9b5762a44920cfc003b854ef600ece65b89e9465776bbd91eb89699210c4bcc28ef95eec82d97602012fe62006138',
    'admin',
    'active',
    'SimpleGrove HQ, Dhaka, Bangladesh'
),
-- Customer Account 1 (Email: tanvir.hasan@gmail.com | Password: tanvir123 | Phone: 01712345678)
(
    'u0000000-0000-0000-0000-000000000001',
    'Tanvir Hasan',
    'tanvir.hasan@gmail.com',
    '01712345678',
    '5b9b8d5e6891b3c362b972d83dfba24b:d6e14088a0ee20c90eca7dee569ccc9adb0b48c790a972d8eebc2933bba9178a6530ea9785bca16184fa5a59b00674379b21897ea476bda4ef291465b224541a',
    'customer',
    'active',
    'House #12, Road #4, Dhanmondi, Dhaka'
),
-- Customer Account 2 (Email: sadia.islam@yahoo.com | Password: sadia123 | Phone: 01812345678)
(
    'u0000000-0000-0000-0000-000000000002',
    'Sadia Islam',
    'sadia.islam@yahoo.com',
    '01812345678',
    '5b9b8d5e6891b3c362b972d83dfba24b:d6e14088a0ee20c90eca7dee569ccc9adb0b48c790a972d8eebc2933bba9178a6530ea9785bca16184fa5a59b00674379b21897ea476bda4ef291465b224541a',
    'customer',
    'active',
    'Flat 4B, Banasree Block C, Rampura, Dhaka'
)
ON DUPLICATE KEY UPDATE 
    role = VALUES(role),
    password_hash = VALUES(password_hash);

SET FOREIGN_KEY_CHECKS = 1;
