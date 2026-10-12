-- ================================================================
-- SIMPLEGROVE - MYSQL PRODUCTION SEED DATA
-- Run after database/mysql-schema.sql
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET NAMES utf8mb4;

-- 1. Categories
INSERT INTO `categories` (`id`, `slug`, `name`, `description`, `image_url`, `item_count`, `featured`) VALUES
('cat-1', 'baby-care', 'Baby Care & Feeding', '100% food-grade and BPA-free essentials for your child\'s nutrition and safety.', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 6, 1),
('cat-2', 'drinkware', 'Hydration & Drinkware', 'Healthy thermal borosilicate bottles and travel tumblers.', 'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80', 5, 1),
('cat-3', 'trending', 'Smart Lifestyle Gadgets', 'Innovative organizers and gadgets that simplify daily life.', 'https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80', 4, 1)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 2. Products
INSERT INTO `products` (`id`, `slug`, `sku`, `name`, `category_id`, `category_slug`, `short_description`, `description`, `price`, `compare_at_price`, `discount_badge`, `rating`, `review_count`, `in_stock`, `stock_quantity`, `bamboo_variety`, `is_featured`, `is_best_seller`) VALUES
('prod-1', 'anti-colic-thermal-glass-baby-bottle', 'BC-101', 'Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)', 'cat-1', 'baby-care', '100% BPA-free and thermal-resistant borosilicate glass with anti-colic silicone nipple.', 'Made from premium borosilicate glass, this feeding bottle withstands high temperatures and is easy to sterilize in boiling water.', 1250.00, 1650.00, 'Save ৳400!', 4.90, 38, 1, 45, 'Medical Grade Glass & Silicone', 1, 1),
('prod-2', 'ergonomic-suction-baby-bowl-spoon', 'BC-102', 'Ergonomic Suction Baby Feeding Bowl with Spoon', 'cat-1', 'baby-care', 'High-quality food-grade silicone with strong suction base to prevent tipping.', 'Helps toddlers learn self-feeding safely. The strong suction base firmly sticks to high-chairs and tables.', 890.00, 1150.00, 'Save ৳260!', 4.85, 24, 1, 30, '100% Food-Grade Silicone', 1, 1),
('prod-3', 'borosilicate-glass-tumbler-bamboo-lid', 'DW-201', 'Insulated Borosilicate Tumbler with Bamboo Lid & Straw (500ml)', 'cat-2', 'drinkware', 'Heat-resistant borosilicate glass, eco-friendly bamboo lid, and reusable straw.', 'Modern aesthetic glass tumbler for smoothies, iced coffee, juices, or infused water on the go.', 790.00, 990.00, 'Save ৳200!', 4.90, 42, 1, 50, 'Borosilicate & Natural Bamboo', 1, 1),
('prod-4', 'multi-compartment-drawer-storage-box', 'LG-301', 'Multi-Compartment Expandable Storage Organizer Box', 'cat-3', 'trending', 'Durable lightweight drawer organizer for desk, vanity, and kitchen utensils.', 'Keep your everyday essentials orderly and accessible with this versatile organizer box.', 650.00, 850.00, 'Save ৳200!', 4.75, 19, 1, 25, 'BPA-Free Premium Acrylic', 1, 0)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 3. Product Images
INSERT INTO `product_images` (`id`, `product_id`, `url`, `alt`, `sort_order`, `is_primary`) VALUES
('img-1-1', 'prod-1', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 'Thermal Glass Baby Feeding Bottle', 0, 1),
('img-2-1', 'prod-2', 'https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80', 'Silicone Baby Feeding Bowl and Spoon', 0, 1),
('img-3-1', 'prod-3', 'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80', 'Glass Tumbler with Bamboo Lid', 0, 1),
('img-4-1', 'prod-4', 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80', 'Home Organizer Box', 0, 1)
ON DUPLICATE KEY UPDATE `url`=VALUES(`url`);

-- 4. Initial Sample Order
INSERT INTO `orders` (`id`, `order_number`, `customer_name`, `customer_phone`, `customer_address`, `delivery_area`, `special_notes`, `subtotal`, `discount_amount`, `delivery_fee`, `total_amount`, `payment_method`, `payment_status`, `order_status`) VALUES
('ord-498210', 'SG-498210', 'Tanvir Hasan', '01712345678', 'House #12, Road #4, Dhanmondi, Dhaka', 'inside_dhaka', 'Please deliver in the afternoon', 2500.00, 0.00, 60.00, 2560.00, 'cash_on_delivery', 'pending', 'confirmed')
ON DUPLICATE KEY UPDATE `customer_name`=VALUES(`customer_name`);

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `product_image`, `price`, `quantity`, `total`) VALUES
('item-1', 'ord-498210', 'prod-1', 'Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 1250.00, 2, 2500.00)
ON DUPLICATE KEY UPDATE `price`=VALUES(`price`);

-- 5. Users Seed Data (Admin and Customer Accounts)
INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password_hash`, `role`, `status`, `default_address`) VALUES
-- Admin (Email: admin@simplegrove.com | Password: admin123456 | Phone: 01700000000)
('u0000000-0000-0000-0000-000000000000', 'Store Administrator', 'admin@simplegrove.com', '01700000000', 'b7a6bdfd941d261dbd88f6bf92869143:ecfc17b3cfe5eaaadf28bd1c6871cbac37a9b5762a44920cfc003b854ef600ece65b89e9465776bbd91eb89699210c4bcc28ef95eec82d97602012fe62006138', 'admin', 'active', 'SimpleGrove HQ, Dhaka, Bangladesh'),
-- Customer 1 (Email: tanvir.hasan@gmail.com | Password: tanvir123 | Phone: 01712345678)
('u0000000-0000-0000-0000-000000000001', 'Tanvir Hasan', 'tanvir.hasan@gmail.com', '01712345678', '5b9b8d5e6891b3c362b972d83dfba24b:d6e14088a0ee20c90eca7dee569ccc9adb0b48c790a972d8eebc2933bba9178a6530ea9785bca16184fa5a59b00674379b21897ea476bda4ef291465b224541a', 'customer', 'active', 'House #12, Road #4, Dhanmondi, Dhaka')
ON DUPLICATE KEY UPDATE `role`=VALUES(`role`), `password_hash`=VALUES(`password_hash`);

SET FOREIGN_KEY_CHECKS = 1;

