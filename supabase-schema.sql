-- =============================================
-- Supabase Schema for Restaurant Management System
-- =============================================

-- Enable UUID extension if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. CATEGORIES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS categories (
  id serial PRIMARY KEY,
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Public can read categories
CREATE POLICY "Public read categories"
  ON categories
  FOR SELECT
  USING (true);

-- Only authenticated users can manage categories
CREATE POLICY "Auth users can insert categories"
  ON categories
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Auth users can update categories"
  ON categories
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Auth users can delete categories"
  ON categories
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- =============================================
-- 2. MENU_ITEMS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS menu_items (
  id serial PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL REFERENCES categories(name) ON DELETE RESTRICT,
  description text NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  image text DEFAULT '',
  tags text[] DEFAULT '{}',
  available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

-- Public can read menu items (for the frontend)
CREATE POLICY "Public read menu_items"
  ON menu_items
  FOR SELECT
  USING (true);

-- Only authenticated users can insert menu items
CREATE POLICY "Auth users can insert menu_items"
  ON menu_items
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Only authenticated users can update menu items
CREATE POLICY "Auth users can update menu_items"
  ON menu_items
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Only authenticated users can delete menu items
CREATE POLICY "Auth users can delete menu_items"
  ON menu_items
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- =============================================
-- 3. INDEXES FOR PERFORMANCE
-- =============================================
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category);
CREATE INDEX IF NOT EXISTS idx_menu_items_available ON menu_items(available);
CREATE INDEX IF NOT EXISTS idx_menu_items_id ON menu_items(id);

-- =============================================
-- 4. STORAGE BUCKET FOR MENU IMAGES
-- =============================================
-- Note: Run this in Supabase Dashboard → Storage → Create bucket
-- Bucket name: menu-images
-- Public: true (for frontend to read images)
-- File size limit: 5MB
-- Allowed MIME types: image/*

-- RLS policies for storage (run in SQL editor after creating bucket):
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'menu-images',
  'menu-images',
  true,
  5242880, -- 5MB
  ARRAY['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for menu-images bucket
CREATE POLICY "Public can view menu images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'menu-images');

CREATE POLICY "Auth users can upload menu images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'menu-images'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Auth users can update menu images"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'menu-images'
    AND auth.role() = 'authenticated'
  )
  WITH CHECK (
    bucket_id = 'menu-images'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Auth users can delete menu images"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'menu-images'
    AND auth.role() = 'authenticated'
  );
