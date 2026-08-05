-- OrbitDine Sprint 2 Migration (idempotent — safe to re-run)
-- Run this in Supabase SQL Editor AFTER the initial schema

-- ============================================
-- 1. RESTAURANTS: Add image columns, status
-- ============================================
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS logo_url TEXT DEFAULT '';
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS logo_public_id TEXT DEFAULT '';
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS cover_url TEXT DEFAULT '';
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS cover_public_id TEXT DEFAULT '';
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS is_open BOOLEAN DEFAULT TRUE;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS delivery_radius_km INT DEFAULT 5;

-- Drop old emoji column if it still exists
DO $$ BEGIN
  ALTER TABLE restaurants DROP COLUMN IF EXISTS cover_emoji;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- ============================================
-- 2. MENU ITEMS: Image URLs, flags
-- ============================================
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '';
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS image_public_id TEXT DEFAULT '';
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS veg BOOLEAN DEFAULT FALSE;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT FALSE;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS preparation_time INT DEFAULT 15;

-- ============================================
-- 3. ORDERS: Financial breakdown + status check
-- ============================================
ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal DOUBLE PRECISION DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tax DOUBLE PRECISION DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_fee DOUBLE PRECISION DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount DOUBLE PRECISION DEFAULT 0;

-- CHECK constraint for valid order statuses
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check
  CHECK (status IN ('new', 'accepted', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'));

-- ============================================
-- 4. REVIEWS: Image support
-- ============================================
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}';

-- ============================================
-- 5. NOTIFICATIONS: Action URL
-- ============================================
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS action_url TEXT DEFAULT '';

-- ============================================
-- 6. ROW LEVEL SECURITY
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 7. RLS POLICIES (drop + recreate = idempotent)
-- ============================================

-- USERS
DROP POLICY IF EXISTS "Users can view own profile" ON users;
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (firebase_uid = current_setting('request.jwt.claims', true)::json->>'sub');

DROP POLICY IF EXISTS "Users can update own profile" ON users;
CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (firebase_uid = current_setting('request.jwt.claims', true)::json->>'sub');

-- RESTAURANTS
DROP POLICY IF EXISTS "Anyone can view restaurants" ON restaurants;
CREATE POLICY "Anyone can view restaurants"
  ON restaurants FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Restaurant owners can insert own restaurant" ON restaurants;
CREATE POLICY "Restaurant owners can insert own restaurant"
  ON restaurants FOR INSERT
  WITH CHECK (owner_uid = current_setting('request.jwt.claims', true)::json->>'sub');

DROP POLICY IF EXISTS "Restaurant owners can update own restaurant" ON restaurants;
CREATE POLICY "Restaurant owners can update own restaurant"
  ON restaurants FOR UPDATE
  USING (owner_uid = current_setting('request.jwt.claims', true)::json->>'sub');

DROP POLICY IF EXISTS "Restaurant owners can delete own restaurant" ON restaurants;
CREATE POLICY "Restaurant owners can delete own restaurant"
  ON restaurants FOR DELETE
  USING (owner_uid = current_setting('request.jwt.claims', true)::json->>'sub');

-- CATEGORIES
DROP POLICY IF EXISTS "Anyone can view categories" ON categories;
CREATE POLICY "Anyone can view categories"
  ON categories FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Restaurant owners can manage categories" ON categories;
CREATE POLICY "Restaurant owners can manage categories"
  ON categories FOR ALL
  USING (restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_uid = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

-- MENU ITEMS
DROP POLICY IF EXISTS "Anyone can view menu items" ON menu_items;
CREATE POLICY "Anyone can view menu items"
  ON menu_items FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Restaurant owners can manage menu items" ON menu_items;
CREATE POLICY "Restaurant owners can manage menu items"
  ON menu_items FOR ALL
  USING (restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_uid = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

-- STAFF
DROP POLICY IF EXISTS "Restaurant owners can view own staff" ON staff;
CREATE POLICY "Restaurant owners can view own staff"
  ON staff FOR SELECT
  USING (restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_uid = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

DROP POLICY IF EXISTS "Restaurant owners can manage staff" ON staff;
CREATE POLICY "Restaurant owners can manage staff"
  ON staff FOR ALL
  USING (restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_uid = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

-- ORDERS
DROP POLICY IF EXISTS "Restaurant owners can view own orders" ON orders;
CREATE POLICY "Restaurant owners can view own orders"
  ON orders FOR SELECT
  USING (restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_uid = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

DROP POLICY IF EXISTS "Customers can view own orders" ON orders;
CREATE POLICY "Customers can view own orders"
  ON orders FOR SELECT
  USING (customer_uid = current_setting('request.jwt.claims', true)::json->>'sub');

DROP POLICY IF EXISTS "Authenticated users can place orders" ON orders;
CREATE POLICY "Authenticated users can place orders"
  ON orders FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Restaurant owners can update own orders" ON orders;
CREATE POLICY "Restaurant owners can update own orders"
  ON orders FOR UPDATE
  USING (restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_uid = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

-- ORDER ITEMS
DROP POLICY IF EXISTS "Anyone can view order items" ON order_items;
CREATE POLICY "Anyone can view order items"
  ON order_items FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert order items" ON order_items;
CREATE POLICY "Authenticated users can insert order items"
  ON order_items FOR INSERT
  WITH CHECK (true);

-- REVIEWS
DROP POLICY IF EXISTS "Anyone can view reviews" ON reviews;
CREATE POLICY "Anyone can view reviews"
  ON reviews FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Customers can create reviews" ON reviews;
CREATE POLICY "Customers can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (customer_uid = current_setting('request.jwt.claims', true)::json->>'sub');

-- NOTIFICATIONS
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (user_id::text = (
    SELECT id::text FROM users WHERE firebase_uid = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

DROP POLICY IF EXISTS "System can insert notifications" ON notifications;
CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (user_id::text = (
    SELECT id::text FROM users WHERE firebase_uid = current_setting('request.jwt.claims', true)::json->>'sub'
  ));
