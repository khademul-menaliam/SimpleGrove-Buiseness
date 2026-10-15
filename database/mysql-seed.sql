-- ================================================================
-- SIMPLEGROVE - MYSQL PRODUCTION SEED DATA
-- Run after database/mysql-schema.sql
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET NAMES utf8mb4;

-- 1. Categories
INSERT INTO `categories` (`id`, `slug`, `name`, `name_bn`, `description_bn`, `image_url`, `item_count`, `featured`) VALUES
('cat-1', 'baby-care', 'Baby Care & Feeding', 'বেবি কেয়ার ও ফিডিং', 'শিশুর পুষ্টি ও নিরাপদের জন্য ১০০% ফুড-গ্রেড ও বিপিএ-মুক্ত পণ্য।', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 6, 1),
('cat-2', 'drinkware', 'Hydration & Drinkware', 'প্রিমিয়াম ওয়াটার বোতল', 'স্বাস্থ্যসম্মত থার্মাল বোরোসিলিকেট বোতল ও ট্র্যাভেল মগ।', 'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80', 5, 1),
('cat-3', 'trending', 'Smart Lifestyle Gadgets', 'স্মার্ট লাইফস্টাইল গ্যাজেট', 'দৈনন্দিন জীবনকে সহজ করার উদ্ভাবনী অর্গানাইজার ও গ্যাজেট।', 'https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80', 4, 1)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 2. Products
INSERT INTO `products` (`id`, `slug`, `sku`, `name`, `name_bn`, `category_id`, `category_slug`, `category_name_bn`, `short_description_bn`, `description_bn`, `price`, `compare_at_price`, `discount_badge`, `rating`, `review_count`, `in_stock`, `stock_quantity`, `bamboo_variety`, `is_featured`, `is_best_seller`) VALUES
('prod-1', 'anti-colic-thermal-glass-baby-bottle', 'BC-101', 'Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)', 'অ্যান্টি-কোলিক থার্মাল গ্লাস বেবি ফিডিং বোতল (২৪০ মিলি)', 'cat-1', 'baby-care', 'বেবি কেয়ার ও ফিডিং', '১০০% বিপিএ-মুক্ত ও থার্মাল-রেজিস্ট্যান্ট বোরোসিলিকেট গ্লাস। অ্যান্টি-কোলিক সিলিকন নিপল ও সহজ স্টেরিলাইজেশন।', 'শিশুর নিরাপদ পুষ্টি ও স্বাস্থ্য নিশ্চিত করতে প্রিমিয়াম বোরোসিলিকেট গ্লাসে তৈরি এই অ্যান্টি-কোলিক ফিডিং বোতল। এটি অতিরিক্ত তাপ ও ঠান্ডা উভয়ই সহ্য করতে পারে এবং ফুটন্ত পানিতে সহজেই জীবাণুমুক্ত করা যায়।', 1250.00, 1650.00, 'ছাড় ৳৪০০!', 4.90, 38, 1, 45, 'মেডিকেল গ্রেড গ্লাস ও সিলিকন', 1, 1),
('prod-2', 'ergonomic-suction-baby-bowl-spoon', 'BC-102', 'Ergonomic Suction Baby Feeding Bowl with Spoon', 'অ্যান্টি-স্লিপ সাকশন বেবি ফিডিং বাটি ও নরম সিলিকন চামচ', 'cat-1', 'baby-care', 'বেবি কেয়ার ও ফিডিং', 'উচ্চমানের ফুড-গ্রেড সিলিকন তৈরি শক্তিশালী সাকশন বেস যা বাটি উল্টে ফেলা রোধ করে।', 'শিশুকে নিজে নিজে খাওয়ার অভ্যাস গড়ে তুলতে এই বিশেষ অ্যান্টি-স্লিপ সাকশন বাটি অত্যন্ত কার্যকরী। এর নিচের শক্তিশালী সাকশন গ্রিপ খাবার টেবিল বা হাই-চেয়ারে শক্তভাবে আটকে থাকে।', 890.00, 1150.00, 'ছাড় ৳২৬০!', 4.85, 24, 1, 30, '১০০% ফুড-গ্রেড সিলিকন', 1, 1),
('prod-3', 'borosilicate-glass-tumbler-bamboo-lid', 'DW-201', 'Insulated Borosilicate Tumbler with Bamboo Lid & Straw (500ml)', 'ব্যাম্বু ঢাকনা ও স্ট্র সহ গ্লাস টাম্বলার (৫০০ মিলি)', 'cat-2', 'drinkware', 'প্রিমিয়াম ওয়াটার বোতল', 'তাপরোধী বোরোসিলিকেট গ্লাস, পরিবেশবান্ধব বাঁশের ঢাকনা ও পুনঃব্যবহারযোগ্য সিলিকন স্ট্র।', 'স্মার্ট লাইফস্টাইলের জন্য আধুনিক ও নান্দনিক কাঁচের টাম্বলার। স্মুদি, কফি, জুস বা ডিটক্স ওয়াটারের জন্য আদর্শ সঙ্গী।', 790.00, 990.00, 'ছাড় ৳২০০!', 4.90, 42, 1, 50, 'বোরোসিলিকেট ও প্রাকৃতিক বাঁশ', 1, 1),
('prod-4', 'multi-compartment-drawer-storage-box', 'LG-301', 'Multi-Compartment Expandable Storage Organizer Box', 'মাল্টি-কম্পার্টমেন্ট হোম অর্গানাইজার বক্স', 'cat-3', 'trending', 'স্মার্ট লাইফস্টাইল গ্যাজেট', 'টেকসই ও হালকা ওজনের ড্রয়ার অর্গানাইজার। ড্রেসিং টেবিল ও কিচেন পরিপাটি রাখার সহজ সমাধান।', 'আপনার বাড়ির প্রয়োজনীয় জিনিসপত্র সুন্দর ও সুশৃঙ্খলভাবে সাজিয়ে রাখতে এই আধুনিক অর্গানাইজার বক্স অতুলনীয়।', 650.00, 850.00, 'ছাড় ৳২০০!', 4.75, 19, 1, 25, 'বিপিএ-মুক্ত প্রিমিয়াম এক্রিলিক', 1, 0)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 3. Product Images
INSERT INTO `product_images` (`id`, `product_id`, `url`, `alt`, `sort_order`, `is_primary`) VALUES
('img-1-1', 'prod-1', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 'থার্মাল গ্লাস বেবি ফিডিং বোতল', 0, 1),
('img-2-1', 'prod-2', 'https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80', 'সিলিকন বেবি ফিডিং বাটি ও চামচ', 0, 1),
('img-3-1', 'prod-3', 'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80', 'গ্লাস টাম্বলার বাঁশের ঢাকনা সহ', 0, 1),
('img-4-1', 'prod-4', 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80', 'হোম অর্গানাইজার বক্স', 0, 1)
ON DUPLICATE KEY UPDATE `url`=VALUES(`url`);

-- 4. Initial Sample Order
INSERT INTO `orders` (`id`, `order_number`, `customer_name`, `customer_phone`, `customer_address`, `delivery_area`, `special_notes`, `subtotal`, `discount_amount`, `delivery_fee`, `total_amount`, `payment_method`, `payment_status`, `order_status`) VALUES
('ord-498210', 'SG-498210', 'তাসনিম আহমেদ', '01712345678', 'বাসা # ১২, রোড # ৪, ধানমন্ডি, ঢাকা', 'inside_dhaka', 'বিকালের দিকে ডেলিভারি দিলে ভালো হয়', 2500.00, 0.00, 60.00, 2560.00, 'cash_on_delivery', 'pending', 'confirmed')
ON DUPLICATE KEY UPDATE `customer_name`=VALUES(`customer_name`);

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `product_name_bn`, `product_image`, `price`, `quantity`, `total`) VALUES
('item-1', 'ord-498210', 'prod-1', 'Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)', 'অ্যান্টি-কোলিক থার্মাল গ্লাস বেবি ফিডিং বোতল (২৪০ মিলি)', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 1250.00, 2, 2500.00)
ON DUPLICATE KEY UPDATE `price`=VALUES(`price`);

SET FOREIGN_KEY_CHECKS = 1;
