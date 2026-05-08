-- =============================================
-- Data Migration: menu.json → Supabase Tables
-- Run this after creating the schema (supabase-schema.sql)
-- =============================================

-- =============================================
-- 1. INSERT CATEGORIES
-- =============================================
INSERT INTO categories (name) VALUES
  ('المقبلات'),
  ('الأطباق الرئيسية'),
  ('السندويتشات'),
  ('البرجر'),
  ('البيتزا'),
  ('الباستا'),
  ('السلطات'),
  ('المشروبات'),
  ('الحلويات'),
  ('الإفطار'),
  ('وجبات الأطفال'),
  ('الأطباق الخاصة')
ON CONFLICT (name) DO NOTHING;

-- =============================================
-- 2. INSERT MENU ITEMS
-- =============================================
INSERT INTO menu_items (id, name, category, description, price, image, tags, available) VALUES
  (1, 'حمص بالطحينة', 'المقبلات', 'حمص كريمي مع طحينة، يقدم مع خبز بيتا دافئ', 12.99, 'assets/images/appetizers/hummus.jpg', ARRAY['vegetarian', 'gluten-free'], true),
  (2, 'متبل باذنجان', 'المقبلات', 'متبل باذنجان مشوي مع ثوم وليمون', 14.99, 'assets/images/appetizers/baba-ganoush.jpg', ARRAY['vegetarian', 'vegan'], true),
  (3, 'شيش طاووق', 'الأطباق الرئيسية', 'قطع دجاج متبلة مشوية، تقدم مع أرز وبطاطا', 32.99, 'assets/images/main-courses/shish-tawook.jpg', ARRAY['grilled', 'popular'], true),
  (4, 'كسكس بالخضار', 'الأطباق الرئيسية', 'كسكس مغربي مع خضروات موسمية ولحم ضأن', 38.99, 'assets/images/main-courses/couscous.jpg', ARRAY['traditional'], true),
  (5, 'ساندويتش شاورما دجاج', 'السندويتشات', 'شاورما دجاج مع ثومية وخضروات في خبز عربي', 18.99, 'assets/images/sandwiches/chicken-shawarma.jpg', ARRAY['best-seller'], true),
  (6, 'برجر لحم فاخر', 'البرجر', 'برجر لحم بقري 200 جرام مع جبن شيدر وصلصة خاصة', 28.99, 'assets/images/burgers/premium-beef.jpg', ARRAY['premium', 'popular'], true),
  (7, 'بيتزا مارجريتا', 'البيتزا', 'بيتزا مع صلصة طماطم وجبن موزاريلا طازجة', 24.99, 'assets/images/pizza/margherita.jpg', ARRAY['vegetarian'], true),
  (8, 'باستا كاربونارا', 'الباستا', 'باستا مع صلصة كاربونارا وبيكون ولبن رومي', 26.99, 'assets/images/pasta/carbonara.jpg', ARRAY['creamy'], true),
  (9, 'سلطة يونانية', 'السلطات', 'خضروات طازجة مع جبن فتي وزيتون وزيت زيتون', 16.99, 'assets/images/salads/greek.jpg', ARRAY['vegetarian', 'healthy'], true),
  (10, 'عصير ليمون نعناع', 'المشروبات', 'عصير ليمون طازج مع نعناع وبسيلي', 8.99, 'assets/images/drinks/lemon-mint.jpg', ARRAY['refreshing', 'sugar-free-option'], true),
  (11, 'كنافة بالجبن', 'الحلويات', 'كنافة كلاسيكية مع جبن نابلسي دافئ', 19.99, 'assets/images/desserts/kanafeh.jpg', ARRAY['traditional', 'hot'], true),
  (12, 'بيض شكشوكة', 'الإفطار', 'بيض مطهو مع طماطم وبصل وفلفل، يقدم مع خبز', 22.99, 'assets/images/breakfast/shakshuka.jpg', ARRAY['hearty', 'spicy-option'], true),
  (13, 'وجبة أطفال دجاج', 'وجبات الأطفال', 'قطع دجاج مقلي مع بطاطا مقرمشة وعصير صغير', 24.99, 'assets/images/kids-meals/chicken-nuggets.jpg', ARRAY['kids', 'fun'], true),
  (14, 'سمك مشوي مع صلصة ليمون', 'الأطباق الخاصة', 'سمك قاروص مشوي طازج مع صلصة ليمون وأعشاب', 42.99, 'assets/images/specials/grilled-fish.jpg', ARRAY['chef-special', 'healthy'], true)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 3. RESET SEQUENCE (if needed)
-- =============================================
SELECT setval('menu_items_id_seq', (SELECT MAX(id) FROM menu_items));
