-- OrbitDine Seed Data (clean ASCII - safe to run)
-- Run in Supabase SQL Editor AFTER migration-sprint2.sql

-- 1. USERS
INSERT INTO users (firebase_uid, email, name, role, phone) VALUES
  ('owner_alpha_001', 'chef.raj@orbitdine.com', 'Chef Raj Kumar', 'restaurant', '+91 98765 43210'),
  ('owner_beta_002', 'priya.spice@orbitdine.com', 'Priya Sharma', 'restaurant', '+91 87654 32109'),
  ('cust_test_001', 'customer@orbitdine.com', 'Arjun Mehta', 'customer', '+91 76543 21098');

-- 2. RESTAURANTS
INSERT INTO restaurants (owner_uid, name, description, cuisines, city, address, latitude, longitude, phone, hours, logo_url, cover_url, is_open, rating, total_orders, verified) VALUES
  ('owner_alpha_001', 'Spice Route Kitchen', 'Authentic Indian cuisine with a modern twist.', ARRAY['Indian', 'Mughlai', 'Tandoori'], 'Delhi', '42 Connaught Place, New Delhi 110001', 28.6315, 77.2167, '+91 11 2345 6789', '11:00 AM - 11:00 PM', '', '', true, 4.7, 234, true),
  ('owner_beta_002', 'CoastalCatch', 'Fresh seafood sourced daily from the coast.', ARRAY['Seafood', 'Coastal', 'South Indian'], 'Mumbai', '15 Marine Drive, Mumbai 400001', 18.9432, 72.8234, '+91 22 6789 0123', '12:00 PM - 10:30 PM', '', '', true, 4.5, 187, true);

-- 3. CATEGORIES - Spice Route Kitchen
INSERT INTO categories (restaurant_id, name, sort_order) VALUES
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Starters', 1),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Main Course', 2),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Breads', 3),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Desserts', 4),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Beverages', 5);

-- CATEGORIES - CoastalCatch
INSERT INTO categories (restaurant_id, name, sort_order) VALUES
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Starters', 1),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Grills and Tandoor', 2),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Curries', 3),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Rice and Breads', 4),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Desserts', 5);

-- 4. MENU ITEMS - Spice Route Kitchen
INSERT INTO menu_items (restaurant_id, category_name, name, description, price, image_url, veg, featured, preparation_time, available, orders) VALUES
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Starters', 'Paneer Tikka', 'Smoky grilled cottage cheese with bell peppers', 12.99, '', true, false, 15, true, 89),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Starters', 'Chicken Malai Kebab', 'Creamy yogurt-marinated chicken, charcoal grilled', 15.99, '', false, true, 18, true, 142),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Starters', 'Samosa Chaat', 'Crispy samosas topped with chutneys and yogurt', 8.99, '', true, false, 10, true, 67),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Starters', 'Tandoori Wings', 'Spicy chicken wings with tandoori masala', 13.99, '', false, false, 20, true, 54),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Main Course', 'Butter Chicken', 'Classic creamy tomato-based curry with tender chicken', 18.99, '', false, true, 25, true, 203),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Main Course', 'Paneer Makhani', 'Rich and creamy paneer in a buttery tomato gravy', 16.99, '', true, false, 22, true, 156),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Main Course', 'Lamb Rogan Josh', 'Slow-cooked lamb in aromatic Kashmiri spices', 22.99, '', false, false, 30, true, 98),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Main Course', 'Dal Makhani', 'Creamy black lentils slow-cooked overnight', 14.99, '', true, false, 15, true, 124),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Main Course', 'Chole Bhature', 'Spiced chickpea curry with fluffy fried bread', 11.99, '', true, false, 18, true, 87),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Breads', 'Garlic Naan', 'Soft naan bread with garlic butter, baked in tandoor', 3.99, '', true, false, 8, true, 312),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Breads', 'Butter Roti', 'Whole wheat roti brushed with butter', 2.99, '', true, false, 5, true, 245),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Desserts', 'Gulab Jamun', 'Soft dumplings soaked in rose-cardamom syrup', 7.99, '', true, false, 5, true, 178),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Desserts', 'Rasmalai', 'Cottage cheese patties in saffron-pistachio milk', 8.99, '', true, true, 8, true, 134),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Beverages', 'Masala Chai', 'Freshly brewed spiced tea with ginger and cardamom', 3.99, '', true, false, 5, true, 456),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Beverages', 'Mango Lassi', 'Creamy yogurt blended with Alphonso mango pulp', 5.99, '', true, false, 3, true, 289);

-- 5. MENU ITEMS - CoastalCatch
INSERT INTO menu_items (restaurant_id, category_name, name, description, price, image_url, veg, featured, preparation_time, available, orders) VALUES
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Starters', 'Fish Amritsari', 'Crispy battered pomfret with tangy tamarind chutney', 16.99, '', false, true, 15, true, 112),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Starters', 'Prawn Koliwada', 'Spicy deep-fried prawns with Koliwada masala', 18.99, '', false, false, 12, true, 89),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Starters', 'Crab Cake', 'Sweet crab meat cakes served with sriracha mayo', 19.99, '', false, false, 18, true, 67),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Starters', 'Coconut Prawn Tempura', 'Prawns in light coconut batter with lime dip', 17.99, '', false, false, 12, true, 78),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Grills and Tandoor', 'Tandoori Pomfret', 'Whole pomfret marinated in coastal spices', 24.99, '', false, true, 25, true, 156),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Grills and Tandoor', 'Grilled Kingfish Steak', 'Thick-cut kingfish with lemon-butter glaze', 28.99, '', false, false, 22, true, 98),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Grills and Tandoor', 'Tandoori Squid', 'Tender squid rings in smoky tandoori marinade', 16.99, '', false, false, 15, true, 54),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Curries', 'Goan Fish Curry', 'Tangy coconut-based curry with fresh sea bass', 19.99, '', false, true, 20, true, 187),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Curries', 'Prawn Malabari', 'Kerala-style prawn curry with curry leaves', 21.99, '', false, false, 18, true, 134),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Curries', 'Crab Xec Xec', 'Goan crab in roasted coconut and red chili paste', 26.99, '', false, false, 25, true, 76),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Rice and Breads', 'Fish Biryani', 'Fragrant basmati rice layered with spiced fish', 17.99, '', false, false, 30, true, 213),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Rice and Breads', 'Coconut Rice', 'Steamed rice with fresh coconut and mustard seeds', 9.99, '', true, false, 10, true, 145),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Desserts', 'Coconut Payasam', 'Warm coconut milk pudding with jaggery and cashews', 7.99, '', true, false, 8, true, 98),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Desserts', 'Bebinca', 'Traditional Goan layered cake with coconut', 8.99, '', true, false, 10, true, 76);

-- 6. STAFF - Spice Route Kitchen
INSERT INTO staff (restaurant_id, name, role, shift, phone, email, orders_handled, rating, status) VALUES
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Amit Singh', 'Head Chef', '10:00 AM - 10:00 PM', '+91 98765 11111', 'amit@spiceroute.com', 189, 4.8, 'active'),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Neha Gupta', 'Sous Chef', '10:00 AM - 10:00 PM', '+91 98765 22222', 'neha@spiceroute.com', 156, 4.6, 'active'),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Vikram Joshi', 'Server', '11:00 AM - 11:00 PM', '+91 98765 33333', 'vikram@spiceroute.com', 234, 4.7, 'active'),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Riya Patel', 'Server', '11:00 AM - 11:00 PM', '+91 98765 44444', 'riya@spiceroute.com', 198, 4.5, 'break'),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Deepak Verma', 'Cashier', '11:00 AM - 11:00 PM', '+91 98765 55555', 'deepak@spiceroute.com', 312, 4.9, 'active');

-- STAFF - CoastalCatch
INSERT INTO staff (restaurant_id, name, role, shift, phone, email, orders_handled, rating, status) VALUES
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Suresh Nair', 'Head Chef', '11:00 AM - 10:00 PM', '+91 87654 11111', 'suresh@coastalcatch.com', 167, 4.7, 'active'),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Ananya Rao', 'Sous Chef', '11:00 AM - 10:00 PM', '+91 87654 22222', 'ananya@coastalcatch.com', 134, 4.5, 'active'),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Karthik Menon', 'Server', '12:00 PM - 10:30 PM', '+91 87654 33333', 'karthik@coastalcatch.com', 189, 4.6, 'active'),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'Meera Desai', 'Server', '12:00 PM - 10:30 PM', '+91 87654 44444', 'meera@coastalcatch.com', 156, 4.4, 'off');

-- 7. ORDERS
INSERT INTO orders (restaurant_id, customer_uid, customer_name, table_number, total, subtotal, tax, status, payment_status, notes) VALUES
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'cust_test_001', 'Arjun Mehta', 'T05', 54.97, 50.48, 4.49, 'delivered', 'paid', 'Extra spicy'),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'cust_test_001', 'Arjun Mehta', 'T12', 33.98, 30.89, 3.09, 'ready', 'paid', 'No spice'),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'cust_test_001', 'Guest', 'T08', 22.98, 20.89, 2.09, 'preparing', 'paid', 'No onions'),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'cust_test_001', 'Arjun Mehta', 'T03', 41.97, 38.15, 3.82, 'new', 'pending', 'Birthday'),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'cust_test_001', 'Arjun Mehta', 'T02', 44.98, 40.89, 4.09, 'delivered', 'paid', 'No spice'),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'cust_test_001', 'Guest', 'T07', 53.98, 49.07, 4.91, 'preparing', 'paid', 'Extra lemon');

-- 8. ORDER ITEMS - Order 1 (Spice Route, delivered)
INSERT INTO order_items (order_id, menu_item_id, name, qty, price, notes) VALUES
  ((SELECT id FROM orders WHERE restaurant_id = (SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen') AND status = 'delivered' LIMIT 1),
   (SELECT id FROM menu_items WHERE name = 'Butter Chicken' AND restaurant_id = (SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen')),
   'Butter Chicken', 1, 18.99, 'Extra spicy'),
  ((SELECT id FROM orders WHERE restaurant_id = (SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen') AND status = 'delivered' LIMIT 1),
   (SELECT id FROM menu_items WHERE name = 'Garlic Naan' AND restaurant_id = (SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen')),
   'Garlic Naan', 2, 3.99, ''),
  ((SELECT id FROM orders WHERE restaurant_id = (SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen') AND status = 'delivered' LIMIT 1),
   (SELECT id FROM menu_items WHERE name = 'Masala Chai' AND restaurant_id = (SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen')),
   'Masala Chai', 3, 3.99, '');

-- ORDER ITEMS - Order 5 (CoastalCatch, delivered)
INSERT INTO order_items (order_id, menu_item_id, name, qty, price, notes) VALUES
  ((SELECT id FROM orders WHERE restaurant_id = (SELECT id FROM restaurants WHERE name = 'CoastalCatch') AND status = 'delivered' LIMIT 1),
   (SELECT id FROM menu_items WHERE name = 'Goan Fish Curry' AND restaurant_id = (SELECT id FROM restaurants WHERE name = 'CoastalCatch')),
   'Goan Fish Curry', 1, 19.99, ''),
  ((SELECT id FROM orders WHERE restaurant_id = (SELECT id FROM restaurants WHERE name = 'CoastalCatch') AND status = 'delivered' LIMIT 1),
   (SELECT id FROM menu_items WHERE name = 'Prawn Koliwada' AND restaurant_id = (SELECT id FROM restaurants WHERE name = 'CoastalCatch')),
   'Prawn Koliwada', 1, 18.99, '');

-- 9. REVIEWS
INSERT INTO reviews (restaurant_id, customer_uid, rating, comment) VALUES
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'cust_test_001', 5, 'Incredible butter chicken! The naan was perfect.'),
  ((SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'cust_test_001', 4, 'Great food, slightly slow delivery but worth the wait.'),
  ((SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'cust_test_001', 5, 'Best Goan fish curry I have had in Mumbai.');

-- 10. NOTIFICATIONS
INSERT INTO notifications (user_id, restaurant_id, title, message, type, action_url) VALUES
  ((SELECT id FROM users WHERE firebase_uid = 'owner_alpha_001'), (SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'New Order Received', 'Order from Arjun Mehta - $54.97', 'order', '/kitchen'),
  ((SELECT id FROM users WHERE firebase_uid = 'owner_alpha_001'), (SELECT id FROM restaurants WHERE name = 'Spice Route Kitchen'), 'Welcome to OrbitDine!', 'Your restaurant is live.', 'success', '/dashboard'),
  ((SELECT id FROM users WHERE firebase_uid = 'owner_beta_002'), (SELECT id FROM restaurants WHERE name = 'CoastalCatch'), 'New Order Received', 'Order from Arjun Mehta - $44.98', 'order', '/kitchen');
