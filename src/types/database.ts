export type UserRole = "restaurant" | "customer" | "admin";

export interface DbUser {
  id: string;
  firebase_uid: string;
  email: string;
  name: string;
  role: UserRole;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface DbRestaurant {
  id: string;
  owner_uid: string;
  name: string;
  slug: string | null;
  description: string;
  cuisines: string[];
  city: string;
  state: string;
  country: string;
  postal_code: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  hours: string;
  opening_time: string | null;
  closing_time: string | null;
  timezone: string;
  logo_url: string;
  logo_public_id: string;
  cover_url: string;
  cover_public_id: string;
  is_open: boolean;
  delivery_radius_km: number;
  rating: number;
  total_orders: number;
  verified: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbCategory {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
}

export interface DbMenuItem {
  id: string;
  restaurant_id: string;
  category_id: string | null;
  category_name: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  image_public_id: string;
  veg: boolean;
  featured: boolean;
  preparation_time: number;
  available: boolean;
  orders: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbStaff {
  id: string;
  restaurant_id: string;
  name: string;
  role: string;
  shift: string;
  phone: string;
  email: string;
  avatar: string;
  orders_handled: number;
  rating: number;
  status: "active" | "break" | "off";
  created_at: string;
  updated_at: string;
}

export interface DbOrder {
  id: string;
  restaurant_id: string;
  customer_uid: string | null;
  customer_name: string;
  table_number: string;
  total: number;
  subtotal: number;
  tax: number;
  delivery_fee: number;
  discount: number;
  status: "new" | "accepted" | "preparing" | "ready" | "out_for_delivery" | "delivered" | "cancelled";
  payment_status: "pending" | "paid" | "failed" | "refunded";
  payment_method: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface DbOrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  name: string;
  qty: number;
  price: number;
  notes: string;
}

export interface DbOrderStatusHistory {
  id: string;
  order_id: string;
  status: string;
  changed_by: string | null;
  notes: string;
  created_at: string;
}

export interface DbRestaurantMedia {
  id: string;
  restaurant_id: string;
  type: "logo" | "cover" | "gallery" | "banner" | "promo";
  url: string;
  public_id: string;
  caption: string;
  sort_order: number;
  created_at: string;
}

export interface DbReview {
  id: string;
  restaurant_id: string;
  customer_uid: string;
  rating: number;
  comment: string;
  images: string[];
  created_at: string;
}

export interface DbOtp {
  id: string;
  email: string;
  otp: string;
  expires_at: string;
  used: boolean;
  created_at: string;
}

export interface DbNotification {
  id: string;
  user_id: string | null;
  restaurant_id: string | null;
  title: string;
  message: string;
  type: "info" | "order" | "warning" | "success";
  read: boolean;
  action_url: string;
  created_at: string;
}
