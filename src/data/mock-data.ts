export type KitchenOrder = {
  id: string;
  table: string;
  time: string;
  elapsed: number;
  status: "new" | "preparing" | "ready" | "delivered";
  items: { name: string; qty: number; notes: string }[];
};

export type MenuItem = {
  id: number;
  name: string;
  category: string;
  price: number;
  available: boolean;
  orders: number;
  image: string;
  description?: string;
};

export type StaffMember = {
  id: number;
  name: string;
  role: string;
  shift: string;
  ordersHandled: number;
  rating: number;
  avatar: string;
  status: "active" | "break" | "off";
  phone?: string;
  email?: string;
};

export type CustomerRecord = {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  visits: number;
  totalSpent: number;
  lastVisit: string;
  frequency: string;
  satisfaction: number;
  favoriteItems?: string[];
};

export const revenueData = [
  { name: "Mon", revenue: 4200, orders: 84, avgTicket: 50 },
  { name: "Tue", revenue: 3800, orders: 76, avgTicket: 50 },
  { name: "Wed", revenue: 5100, orders: 102, avgTicket: 50 },
  { name: "Thu", revenue: 4700, orders: 94, avgTicket: 50 },
  { name: "Fri", revenue: 6300, orders: 126, avgTicket: 50 },
  { name: "Sat", revenue: 7800, orders: 156, avgTicket: 50 },
  { name: "Sun", revenue: 6900, orders: 138, avgTicket: 50 },
];

export const hourlyOrders = [
  { hour: "9AM", orders: 5 }, { hour: "10AM", orders: 12 }, { hour: "11AM", orders: 28 },
  { hour: "12PM", orders: 45 }, { hour: "1PM", orders: 52 }, { hour: "2PM", orders: 38 },
  { hour: "3PM", orders: 15 }, { hour: "4PM", orders: 10 }, { hour: "5PM", orders: 22 },
  { hour: "6PM", orders: 48 }, { hour: "7PM", orders: 62 }, { hour: "8PM", orders: 55 },
  { hour: "9PM", orders: 30 }, { hour: "10PM", orders: 12 },
];

export const categoryBreakdown = [
  { name: "Main Course", value: 42, color: "#f97316" },
  { name: "Appetizers", value: 22, color: "#3b82f6" },
  { name: "Beverages", value: 18, color: "#10b981" },
  { name: "Desserts", value: 12, color: "#8b5cf6" },
  { name: "Sides", value: 6, color: "#f59e0b" },
];

export const topItems = [
  { name: "Grilled Salmon", orders: 156, revenue: 3900, trend: 12 },
  { name: "Truffle Pasta", orders: 134, revenue: 3350, trend: 8 },
  { name: "Caesar Salad", orders: 128, revenue: 1664, trend: -3 },
  { name: "Wagyu Burger", orders: 112, revenue: 3360, trend: 15 },
  { name: "Margherita Pizza", orders: 98, revenue: 1960, trend: 5 },
  { name: "Tom Yum Soup", orders: 87, revenue: 1305, trend: -1 },
  { name: "Tiramisu", orders: 76, revenue: 1140, trend: 22 },
  { name: "Mojito", orders: 72, revenue: 1080, trend: 9 },
];

export type RecentOrder = {
  id: string;
  table: string;
  items: number;
  total: number;
  status: "new" | "preparing" | "ready" | "delivered";
  time: string;
};

export const recentOrders: RecentOrder[] = [
  { id: "ORD-2847", table: "T12", items: 4, total: 89, status: "delivered", time: "2 min ago" },
  { id: "ORD-2846", table: "T05", items: 2, total: 45, status: "preparing", time: "5 min ago" },
  { id: "ORD-2845", table: "T23", items: 6, total: 134, status: "ready", time: "8 min ago" },
  { id: "ORD-2844", table: "T08", items: 3, total: 67, status: "new", time: "10 min ago" },
  { id: "ORD-2843", table: "T15", items: 5, total: 112, status: "delivered", time: "12 min ago" },
  { id: "ORD-2842", table: "T31", items: 2, total: 38, status: "preparing", time: "15 min ago" },
];

export const kitchenOrders: KitchenOrder[] = [
  { id: "ORD-2847", table: "T12", time: "2 min ago", elapsed: 120, status: "new", items: [{ name: "Grilled Salmon", qty: 1, notes: "No butter" }, { name: "Caesar Salad", qty: 2, notes: "Extra dressing" }, { name: "Mojito", qty: 1, notes: "" }] },
  { id: "ORD-2846", table: "T05", time: "5 min ago", elapsed: 300, status: "preparing", items: [{ name: "Truffle Pasta", qty: 2, notes: "Al dente" }, { name: "Tiramisu", qty: 1, notes: "" }] },
  { id: "ORD-2845", table: "T23", time: "8 min ago", elapsed: 480, status: "preparing", items: [{ name: "Wagyu Burger", qty: 3, notes: "Medium rare" }, { name: "Margherita Pizza", qty: 1, notes: "Extra cheese" }, { name: "Tom Yum Soup", qty: 2, notes: "Spicy" }] },
  { id: "ORD-2844", table: "T08", time: "10 min ago", elapsed: 600, status: "ready", items: [{ name: "Caesar Salad", qty: 1, notes: "" }, { name: "Mojito", qty: 2, notes: "No sugar" }] },
  { id: "ORD-2843", table: "T15", time: "12 min ago", elapsed: 720, status: "new", items: [{ name: "Grilled Salmon", qty: 1, notes: "Lemon on side" }, { name: "Truffle Pasta", qty: 1, notes: "" }, { name: "Tiramisu", qty: 2, notes: "" }] },
];

export const staffData: StaffMember[] = [
  { id: 1, name: "Alex Rivera", role: "Head Chef", shift: "10AM - 6PM", ordersHandled: 42, rating: 4.9, avatar: "AR", status: "active", phone: "+1 234 567 8901", email: "alex@restaurant.com" },
  { id: 2, name: "Maria Santos", role: "Sous Chef", shift: "10AM - 6PM", ordersHandled: 38, rating: 4.7, avatar: "MS", status: "active", phone: "+1 234 567 8902", email: "maria@restaurant.com" },
  { id: 3, name: "James Wilson", role: "Line Cook", shift: "12PM - 8PM", ordersHandled: 31, rating: 4.5, avatar: "JW", status: "active", phone: "+1 234 567 8903", email: "james@restaurant.com" },
  { id: 4, name: "Sarah Chen", role: "Server", shift: "11AM - 7PM", ordersHandled: 28, rating: 4.8, avatar: "SC", status: "active", phone: "+1 234 567 8904", email: "sarah@restaurant.com" },
  { id: 5, name: "Mike Johnson", role: "Server", shift: "2PM - 10PM", ordersHandled: 24, rating: 4.6, avatar: "MJ", status: "break", phone: "+1 234 567 8905", email: "mike@restaurant.com" },
  { id: 6, name: "Emma Davis", role: "Bartender", shift: "4PM - 12AM", ordersHandled: 35, rating: 4.9, avatar: "ED", status: "active", phone: "+1 234 567 8906", email: "emma@restaurant.com" },
  { id: 7, name: "David Park", role: "Line Cook", shift: "2PM - 10PM", ordersHandled: 29, rating: 4.4, avatar: "DP", status: "off", phone: "+1 234 567 8907", email: "david@restaurant.com" },
  { id: 8, name: "Lisa Thompson", role: "Hostess", shift: "11AM - 7PM", ordersHandled: 0, rating: 4.8, avatar: "LT", status: "active", phone: "+1 234 567 8908", email: "lisa@restaurant.com" },
];

export const customerData: CustomerRecord[] = [
  { id: 1, name: "John Smith", email: "john@email.com", phone: "+1 555 0001", visits: 24, totalSpent: 1840, lastVisit: "Today", frequency: "Weekly", satisfaction: 92, favoriteItems: ["Grilled Salmon", "Mojito"] },
  { id: 2, name: "Emily Brown", email: "emily@email.com", phone: "+1 555 0002", visits: 18, totalSpent: 1320, lastVisit: "2 days ago", frequency: "Bi-weekly", satisfaction: 88, favoriteItems: ["Truffle Pasta"] },
  { id: 3, name: "Robert Lee", email: "robert@email.com", phone: "+1 555 0003", visits: 32, totalSpent: 2560, lastVisit: "Yesterday", frequency: "Weekly", satisfaction: 95, favoriteItems: ["Wagyu Burger", "Tiramisu"] },
  { id: 4, name: "Anna Garcia", email: "anna@email.com", phone: "+1 555 0004", visits: 12, totalSpent: 890, lastVisit: "1 week ago", frequency: "Monthly", satisfaction: 78, favoriteItems: ["Caesar Salad"] },
  { id: 5, name: "Tom Anderson", email: "tom@email.com", phone: "+1 555 0005", visits: 8, totalSpent: 640, lastVisit: "3 days ago", frequency: "Monthly", satisfaction: 85, favoriteItems: ["Margherita Pizza"] },
  { id: 6, name: "Nina Patel", email: "nina@email.com", phone: "+1 555 0006", visits: 15, totalSpent: 1125, lastVisit: "Today", frequency: "Bi-weekly", satisfaction: 91, favoriteItems: ["Tom Yum Soup"] },
  { id: 7, name: "Chris Martinez", email: "chris@email.com", phone: "+1 555 0007", visits: 42, totalSpent: 3360, lastVisit: "Today", frequency: "Weekly", satisfaction: 97, favoriteItems: ["Grilled Salmon", "Truffle Pasta", "Espresso"] },
  { id: 8, name: "Sofia Kim", email: "sofia@email.com", phone: "+1 555 0008", visits: 6, totalSpent: 480, lastVisit: "2 weeks ago", frequency: "Monthly", satisfaction: 82, favoriteItems: ["Fresh Lemonade"] },
];

export const menuItems: MenuItem[] = [
  { id: 1, name: "Grilled Salmon", category: "Main Course", price: 25, available: true, orders: 156, image: "🐟", description: "Fresh Atlantic salmon with herbs" },
  { id: 2, name: "Truffle Pasta", category: "Main Course", price: 25, available: true, orders: 134, image: "🍝", description: "Handmade pasta with black truffle" },
  { id: 3, name: "Caesar Salad", category: "Appetizers", price: 13, available: true, orders: 128, image: "🥗", description: "Classic Caesar with parmesan crisps" },
  { id: 4, name: "Wagyu Burger", category: "Main Course", price: 30, available: true, orders: 112, image: "🍔", description: "Premium wagyu beef patty" },
  { id: 5, name: "Margherita Pizza", category: "Main Course", price: 20, available: true, orders: 98, image: "🍕", description: "Wood-fired with fresh mozzarella" },
  { id: 6, name: "Tom Yum Soup", category: "Appetizers", price: 15, available: false, orders: 87, image: "🍜", description: "Thai spicy and sour soup" },
  { id: 7, name: "Tiramisu", category: "Desserts", price: 15, available: true, orders: 76, image: "🍰", description: "Classic Italian coffee dessert" },
  { id: 8, name: "Mojito", category: "Beverages", price: 15, available: true, orders: 72, image: "🍹", description: "Fresh mint and lime cocktail" },
  { id: 9, name: "Espresso", category: "Beverages", price: 5, available: true, orders: 95, image: "☕", description: "Double shot espresso" },
  { id: 10, name: "Garlic Bread", category: "Sides", price: 8, available: true, orders: 68, image: "🍞", description: "Toasted with garlic butter" },
  { id: 11, name: "Creme Brulee", category: "Desserts", price: 12, available: true, orders: 54, image: "🍮", description: "Vanilla custard with caramelized sugar" },
  { id: 12, name: "Fresh Lemonade", category: "Beverages", price: 7, available: true, orders: 61, image: "🍋", description: "House-made with fresh lemons" },
];
