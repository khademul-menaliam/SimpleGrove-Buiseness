-- ================================================================
-- SIMPLEGROVE - SUPABASE POSTGRESQL PRODUCTION SEED DATA
-- Run in Supabase SQL Editor after supabase/schema.sql
-- ================================================================

-- 1. Categories
INSERT INTO public.categories (id, slug, name, name_bn, description_bn, image_url, item_count, featured) VALUES
('a0000000-0000-0000-0000-000000000001', 'baby-care', 'Baby Care & Feeding', 'বেবি কেয়ার ও ফিডিং', 'শিশুর পুষ্টি ও নিরাপদের জন্য ১০০% ফুড-গ্রেড ও বিপিএ-মুক্ত পণ্য।', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 6, true),
('a0000000-0000-0000-0000-000000000002', 'drinkware', 'Hydration & Drinkware', 'প্রিমিয়াম ওয়াটার বোতল', 'স্বাস্থ্যসম্মত থার্মাল বোরোসিলিকেট বোতল ও ট্র্যাভেল মগ।', 'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80', 5, true),
('a0000000-0000-0000-0000-000000000003', 'trending', 'Smart Lifestyle Gadgets', 'স্মার্ট লাইফস্টাইল গ্যাজেট', 'দৈনন্দিন জীবনকে সহজ করার উদ্ভাবনী অর্গানাইজার ও গ্যাজেট।', 'https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80', 4, true)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name;

-- 2. Products
INSERT INTO public.products (id, slug, sku, name, name_bn, category_id, category_slug, category_name_bn, short_description_bn, description_bn, price, compare_at_price, discount_badge, rating, review_count, in_stock, stock_quantity, bamboo_variety, is_featured, is_best_seller) VALUES
('b0000000-0000-0000-0000-000000000001', 'anti-colic-thermal-glass-baby-bottle', 'BC-101', 'Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)', 'অ্যান্টি-কোলিক থার্মাল গ্লাস বেবি ফিডিং বোতল (২৪০ মিলি)', 'a0000000-0000-0000-0000-000000000001', 'baby-care', 'বেবি কেয়ার ও ফিডিং', '১০০% বিপিএ-মুক্ত ও থার্মাল-রেজিস্ট্যান্ট বোরোসিলিকেট গ্লাস। অ্যান্টি-কোলিক সিলিকন নিপল ও সহজ স্টেরিলাইজেশন।', 'শিশুর নিরাপদ পুষ্টি ও স্বাস্থ্য নিশ্চিত করতে প্রিমিয়াম বোরোসিলিকেট গ্লাসে তৈরি এই অ্যান্টি-কোলিক ফিডিং বোতল। এটি অতিরিক্ত তাপ ও ঠান্ডা উভয়ই সহ্য করতে পারে এবং ফুটন্ত পানিতে সহজেই জীবাণুমুক্ত করা যায়।', 1250.00, 1650.00, 'ছাড় ৳৪০০!', 4.90, 38, true, 45, 'মেডিকেল গ্রেড গ্লাস ও সিলিকন', true, true),
('b0000000-0000-0000-0000-000000000002', 'ergonomic-suction-baby-bowl-spoon', 'BC-102', 'Ergonomic Suction Baby Feeding Bowl with Spoon', 'অ্যান্টি-স্লিপ সাকশন বেবি ফিডিং বাটি ও নরম সিলিকন চামচ', 'a0000000-0000-0000-0000-000000000001', 'baby-care', 'বেবি কেয়ার ও ফিডিং', 'উচ্চমানের ফুড-গ্রেড সিলিকন তৈরি শক্তিশালী সাকশন বেস যা বাটি উল্টে ফেলা রোধ করে।', 'শিশুকে নিজে নিজে খাওয়ার অভ্যাস গড়ে তুলতে এই বিশেষ অ্যান্টি-স্লিপ সাকশন বাটি অত্যন্ত কার্যকরী। এর নিচের শক্তিশালী সাকশন গ্রিপ খাবার টেবিল বা হাই-চেয়ারে শক্তভাবে আটকে থাকে।', 890.00, 1150.00, 'ছাড় ৳২৬০!', 4.85, 24, true, 30, '১০০% ফুড-গ্রেড সিলিকন', true, true),
('b0000000-0000-0000-0000-000000000003', 'borosilicate-glass-tumbler-bamboo-lid', 'DW-201', 'Insulated Borosilicate Tumbler with Bamboo Lid & Straw (500ml)', 'ব্যাম্বু ঢাকনা ও স্ট্র সহ গ্লাস টাম্বলার (৫০০ মিলি)', 'a0000000-0000-0000-0000-000000000002', 'drinkware', 'প্রিমিয়াম ওয়াটার বোতল', 'তাপরোধী বোরোসিলিকেট গ্লাস, পরিবেশবান্ধব বাঁশের ঢাকনা ও পুনঃব্যবহারযোগ্য সিলিকন স্ট্র।', 'স্মার্ট লাইফস্টাইলের জন্য আধুনিক ও নান্দনিক কাঁচের টাম্বলার। স্মুদি, কফি, জুস বা ডিটক্স ওয়াটারের জন্য আদর্শ সঙ্গী।', 790.00, 990.00, 'ছাড় ৳২০০!', 4.90, 42, true, 50, 'বোরোসিলিকেট ও প্রাকৃতিক বাঁশ', true, true)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name;

-- 3. Product Images
INSERT INTO public.product_images (id, product_id, url, alt, sort_order, is_primary) VALUES
('c0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 'থার্মাল গ্লাস বেবি ফিডিং বোতল', 0, true),
('c0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80', 'সিলিকন বেবি ফিডিং বাটি ও চামচ', 0, true),
('c0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80', 'গ্লাস টাম্বলার বাঁশের ঢাকনা সহ', 0, true)
ON CONFLICT (id) DO UPDATE SET url = EXCLUDED.url;
