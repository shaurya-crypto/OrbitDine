-- OrbitDine Sprint 3 Migration
-- Run in Supabase SQL Editor AFTER Sprint 2 migration

-- ============================================
-- 1. RESTAURANTS: Add slug, expanded address, structured hours, soft delete
-- ============================================
ALTER TABLE restaurants
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS state TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'India',
  ADD COLUMN IF NOT EXISTS postal_code TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS opening_time TIME,
  ADD COLUMN IF NOT EXISTS closing_time TIME,
  ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'Asia/Kolkata',
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- Auto-generate slug from restaurant name
UPDATE restaurants
SET slug = LOWER(REGEXP_REPLACE(REGEXP_REPLACE(name, '[^a-zA-Z0-9\s-]', '', 'g'), '\s+', '-', 'g'))
WHERE slug IS NULL;

CREATE INDEX IF NOT EXISTS idx_restaurants_slug ON restaurants(slug);

-- ============================================
-- 2. MENU ITEMS: Fix category_id reference, add soft delete
-- ============================================
ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- Backfill category_id from category_name where missing
UPDATE menu_items mi
SET category_id = c.id
FROM categories c
WHERE mi.restaurant_id = c.restaurant_id
  AND mi.category_name = c.name
  AND mi.category_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_menu_items_deleted ON menu_items(deleted_at);

-- ============================================
-- 3. ORDER STATUS HISTORY: Track every status change
-- ============================================
CREATE TABLE IF NOT EXISTS order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  changed_by TEXT,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_osh_order ON order_status_history(order_id);

ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read order_status_history" ON order_status_history
  FOR SELECT USING (true);

CREATE POLICY "Insert order_status_history" ON order_status_history
  FOR INSERT WITH CHECK (true);

-- ============================================
-- 4. RESTAURANT MEDIA: Gallery, banners, promos
-- ============================================
CREATE TABLE IF NOT EXISTS restaurant_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'gallery' CHECK (type IN ('logo', 'cover', 'gallery', 'banner', 'promo')),
  url TEXT NOT NULL,
  public_id TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rm_restaurant ON restaurant_media(restaurant_id);

ALTER TABLE restaurant_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read restaurant_media" ON restaurant_media
  FOR SELECT USING (true);

CREATE POLICY "Insert restaurant_media" ON restaurant_media
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Update restaurant_media" ON restaurant_media
  FOR UPDATE USING (true);

CREATE POLICY "Delete restaurant_media" ON restaurant_media
  FOR DELETE USING (true);

-- ============================================
-- 5. RLS POLICIES for new/existing tables
-- ============================================

-- Restaurants
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read restaurants" ON restaurants;
CREATE POLICY "Public read restaurants" ON restaurants
  FOR SELECT USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "Insert restaurants" ON restaurants;
CREATE POLICY "Insert restaurants" ON restaurants
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Update restaurants" ON restaurants;
CREATE POLICY "Update restaurants" ON restaurants
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Delete restaurants" ON restaurants;
CREATE POLICY "Delete restaurants" ON restaurants
  FOR DELETE USING (true);

-- Menu Items (exclude soft-deleted)
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read menu_items" ON menu_items;
CREATE POLICY "Public read menu_items" ON menu_items
  FOR SELECT USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "Insert menu_items" ON menu_items;
CREATE POLICY "Insert menu_items" ON menu_items
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Update menu_items" ON menu_items;
CREATE POLICY "Update menu_items" ON menu_items
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Delete menu_items" ON menu_items;
CREATE POLICY "Delete menu_items" ON menu_items
  FOR DELETE USING (true);

-- Categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read categories" ON categories;
CREATE POLICY "Public read categories" ON categories
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Insert categories" ON categories;
CREATE POLICY "Insert categories" ON categories
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Update categories" ON categories;
CREATE POLICY "Update categories" ON categories
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Delete categories" ON categories;
CREATE POLICY "Delete categories" ON categories
  FOR DELETE USING (true);

-- Staff
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read staff" ON staff;
CREATE POLICY "Public read staff" ON staff
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Insert staff" ON staff;
CREATE POLICY "Insert staff" ON staff
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Update staff" ON staff;
CREATE POLICY "Update staff" ON staff
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Delete staff" ON staff;
CREATE POLICY "Delete staff" ON staff
  FOR DELETE USING (true);

-- Orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read orders" ON orders;
CREATE POLICY "Public read orders" ON orders
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Insert orders" ON orders;
CREATE POLICY "Insert orders" ON orders
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Update orders" ON orders;
CREATE POLICY "Update orders" ON orders
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Delete orders" ON orders;
CREATE POLICY "Delete orders" ON orders
  FOR DELETE USING (true);

-- Order Items
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read order_items" ON order_items;
CREATE POLICY "Public read order_items" ON order_items
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Insert order_items" ON order_items;
CREATE POLICY "Insert order_items" ON order_items
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Update order_items" ON order_items;
CREATE POLICY "Update order_items" ON order_items
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Delete order_items" ON order_items;
CREATE POLICY "Delete order_items" ON order_items
  FOR DELETE USING (true);

-- Reviews
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read reviews" ON reviews;
CREATE POLICY "Public read reviews" ON reviews
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Insert reviews" ON reviews;
CREATE POLICY "Insert reviews" ON reviews
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Update reviews" ON reviews;
CREATE POLICY "Update reviews" ON reviews
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Delete reviews" ON reviews;
CREATE POLICY "Delete reviews" ON reviews
  FOR DELETE USING (true);

-- Notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read notifications" ON notifications;
CREATE POLICY "Public read notifications" ON notifications
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Insert notifications" ON notifications;
CREATE POLICY "Insert notifications" ON notifications
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Update notifications" ON notifications;
CREATE POLICY "Update notifications" ON notifications
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Delete notifications" ON notifications;
CREATE POLICY "Delete notifications" ON notifications
  FOR DELETE USING (true);

-- Users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read users" ON users;
CREATE POLICY "Public read users" ON users
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Insert users" ON users;
CREATE POLICY "Insert users" ON users
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Update users" ON users;
CREATE POLICY "Update users" ON users
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Delete users" ON users;
CREATE POLICY "Delete users" ON users
  FOR DELETE USING (true);
