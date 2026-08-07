# OrbitDine — Full Project Context for AI Assistants

## What is OrbitDine?

OrbitDine is a **multi-tenant SaaS platform** where:
- **Multiple restaurant owners** sign up, each creating their own restaurant with menu, staff, and order management
- **Customers** browse restaurants by city/cuisine, view menus, and place orders
- Think of it as a **marketplace** connecting many restaurants and many customers (like Uber Eats / DoorDash but restaurant-owned)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16.2.12, React 19, Tailwind CSS v4 |
| Animations | Framer Motion |
| Icons | Lucide React |
| UI Components | Radix UI primitives, class-variance-authority, cmdk |
| Toast | react-hot-toast |
| Tables | @tanstack/react-table |
| Maps | Leaflet (map picker for restaurant location) |
| Auth | **Firebase Auth** (Google popup + Email/Password with EmailJS OTP) |
| Database | **Supabase JS Client** (PostgreSQL via HTTPS port 443 only — ports 5432/6543 are blocked) |
| Image Uploads | **Cloudinary** (unsigned preset, direct browser-to-Cloudinary) |
| OTP Email | EmailJS |
| Build | Must use `--webpack` flag: `next dev --webpack` (Turbopack unsupported on win32/x64) |

### Environment
- OS: Windows (win32/x64)
- SWC binary warning (`@next/swc-win32-x64-msvc not valid Win32 application`) — non-blocking, falls back to WASM

---

## Architecture Decisions

1. **No Prisma** — fully removed. All DB access via Supabase JS Client (HTTPS only)
2. **Firebase UID** is the primary key linking users → restaurants
3. **Cloudinary unsigned preset** for uploads (browser → Cloudinary directly, no server roundtrip)
4. **Next.js API route** (`/api/upload`) only handles DELETE (needs API secret server-side)
5. **`mediaService` abstraction layer** allows swapping Cloudinary for S3/R2/Supabase Storage later
6. **`public_id` stored alongside URLs** for Cloudinary deletion
7. **SQL aggregations** for dashboard (not JS computation)
8. **`orderService.subscribeToOrders()`** stubbed for Sprint 3 realtime

---

## Config Values

### Firebase
- Project: `orbitdine-****`
- Google Auth: enabled
- Email/Password: enabled

### Supabase
- URL: `https://*****.supabase.co`
- Anon Key: `*****` (see .env.local)

### EmailJS
- Service ID: `service_*****`
- Template ID: `template_*****`
- Public Key: `*****`

### Cloudinary
- Cloud Name: `*****`
- API Key: `*****`
- API Secret: `*****` (server-side only)
- Upload Preset: `orbitdine_uploads` (unsigned) — **must be created in Cloudinary Dashboard → Settings → Upload → Upload Presets** (Signing Mode: Unsigned, Folder: `orbitdine`, Resource Type: Image)

---

## Auth Flow

- **Firebase Auth** handles all authentication
- **Google Sign-In**: popup with account chooser, returns Firebase UID
- **Email/Password**: with EmailJS OTP verification
- Auth context (`auth-context.tsx`) stores: `user: { uid, name, email, restaurantName?, restaurantId? }`, `role`, `clearAuth()` in localStorage
- `User.uid` = Firebase UID (primary key for user-restaurant link)

---

## Location System

- **LocationFetcher** component (`src/components/ui/location-fetcher.tsx`)
- Auto-fetches GPS via browser geolocation
- Reverse geocoding via Nominatim (OpenStreetMap)
- Replaces the old map-picker.tsx (deleted)

---

## Theme

- Dark mode default with orange accent (#f97316)
- Light mode support via `html.light`/`html.dark` classes

---

## Sprint Status

### Sprint 1 ✅ COMPLETE
- Prisma fully removed
- Supabase schema created (9 tables)
- All services migrated to Supabase
- Auth context updated
- All pages migrated
- Stale files deleted
- `tsc --noEmit` clean
- `next build --webpack` succeeds (30 routes)

### Sprint 2 ✅ COMPLETE
- Schema migration (new columns for images, financial fields, etc.)
- Seed data created
- Cloudinary integration (upload, delete, transformations)
- Image upload component built
- All services updated with new fields
- Settings page: logo + cover upload
- Menu page: CRUD with image upload
- Customer pages: real images (with fallbacks)
- Dashboard: live Supabase data, SQL aggregations
- CSV export from dashboard
- Build clean

### Sprint 3 — NEXT
- Supabase Realtime for live order updates
- Notifications system (realtime)
- Kitchen Display System
- Payment integration

---

## Database Schema

### Tables (9 total)

#### 1. users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'restaurant', 'admin')),
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

#### 2. restaurants
```sql
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_uid TEXT NOT NULL REFERENCES users(firebase_uid),
  name TEXT NOT NULL,
  description TEXT,
  cuisines TEXT[] DEFAULT '{}',
  city TEXT,
  address TEXT,
  latitude FLOAT,
  longitude FLOAT,
  phone TEXT,
  hours TEXT,
  logo_url TEXT,
  logo_public_id TEXT,
  cover_url TEXT,
  cover_public_id TEXT,
  is_open BOOLEAN DEFAULT true,
  rating FLOAT DEFAULT 0,
  total_orders INT DEFAULT 0,
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

#### 3. categories
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INT DEFAULT 0
);
```

#### 4. menu_items
```sql
CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  category_name TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price FLOAT NOT NULL,
  image_url TEXT,
  image_public_id TEXT,
  veg BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  preparation_time INT,
  available BOOLEAN DEFAULT true,
  orders INT DEFAULT 0
);
```

#### 5. staff
```sql
CREATE TABLE staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  shift TEXT,
  phone TEXT,
  email TEXT,
  orders_handled INT DEFAULT 0,
  rating FLOAT DEFAULT 0,
  status TEXT DEFAULT 'active'
);
```

#### 6. orders
```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id),
  customer_uid TEXT REFERENCES users(firebase_uid),
  customer_name TEXT,
  table_number TEXT,
  total FLOAT NOT NULL,
  subtotal FLOAT,
  tax FLOAT,
  delivery_fee FLOAT DEFAULT 0,
  discount FLOAT DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'preparing', 'ready', 'delivered', 'cancelled')),
  payment_status TEXT DEFAULT 'pending',
  payment_method TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

#### 7. order_items
```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id UUID REFERENCES menu_items(id),
  name TEXT NOT NULL,
  qty INT NOT NULL DEFAULT 1,
  price FLOAT NOT NULL,
  notes TEXT
);
```

#### 8. reviews
```sql
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  customer_uid TEXT REFERENCES users(firebase_uid),
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  images TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);
```

#### 9. notifications
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(firebase_uid),
  restaurant_id UUID REFERENCES restaurants(id),
  title TEXT NOT NULL,
  message TEXT,
  type TEXT DEFAULT 'info',
  read BOOLEAN DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## TypeScript Interfaces

### Core Types (`src/types/database.ts`)

```typescript
export interface DbUser {
  id: string;
  firebase_uid: string;
  email: string;
  name: string;
  role: 'customer' | 'restaurant' | 'admin';
  phone?: string;
  created_at: string;
}

export interface DbRestaurant {
  id: string;
  owner_uid: string;
  name: string;
  description?: string;
  cuisines: string[];
  city?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  hours?: string;
  logo_url?: string;
  logo_public_id?: string;
  cover_url?: string;
  cover_public_id?: string;
  is_open: boolean;
  rating: number;
  total_orders: number;
  verified: boolean;
  created_at: string;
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
  category_name: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  image_public_id?: string;
  veg: boolean;
  featured: boolean;
  preparation_time?: number;
  available: boolean;
  orders: number;
}

export interface DbStaff {
  id: string;
  restaurant_id: string;
  name: string;
  role: string;
  shift?: string;
  phone?: string;
  email?: string;
  orders_handled: number;
  rating: number;
  status: string;
}

export interface DbOrder {
  id: string;
  restaurant_id: string;
  customer_uid: string;
  customer_name?: string;
  table_number?: string;
  total: number;
  subtotal?: number;
  tax?: number;
  delivery_fee: number;
  discount: number;
  status: 'new' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  payment_status: string;
  payment_method?: string;
  notes?: string;
  created_at: string;
}

export interface DbOrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  name: string;
  qty: number;
  price: number;
  notes?: string;
}

export interface DbReview {
  id: string;
  restaurant_id: string;
  customer_uid: string;
  rating: number;
  comment?: string;
  images: string[];
  created_at: string;
}

export interface DbNotification {
  id: string;
  user_id: string;
  restaurant_id?: string;
  title: string;
  message?: string;
  type: string;
  read: boolean;
  action_url?: string;
  created_at: string;
}
```

---

## Services (src/services/)

### Supabase Client
```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### Auth Context (`src/lib/auth-context.tsx`)
- Stores `user: { uid, name, email, restaurantName?, restaurantId? }`
- Stores `role` in localStorage
- Provides `clearAuth()` method
- `User.uid` = Firebase UID

### Media Service (`src/services/media.service.ts`)
```typescript
// Upload directly to Cloudinary via unsigned preset
uploadImage(file: File): Promise<{ url: string; public_id: string }>

// Delete via Next.js API route (server-side, uses API secret)
deleteImage(publicId: string): Promise<void>

// Get transformation URLs
getThumbnailUrl(url: string): string
getCardUrl(url: string): string
```

### Restaurant Service (`src/services/restaurant.service.ts`)
```typescript
create(data): Promise<DbRestaurant>  // includes logo_url, cover_url, is_open
update(id, data): Promise<void>       // includes image fields
toggleOpen(id): Promise<void>
delete(id): Promise<void>             // cleans up Cloudinary images
getByOwnerUid(uid): Promise<DbRestaurant | null>
getAll(): Promise<DbRestaurant[]>
getById(id): Promise<DbRestaurant | null>
search(query): Promise<DbRestaurant[]>
getByCity(city): Promise<DbRestaurant[]>
```

### Menu Service (`src/services/menu.service.ts`)
```typescript
addItem(data): Promise<DbMenuItem>    // includes image_url, veg, featured, preparation_time
updateItem(id, data): Promise<void>
deleteItem(id): Promise<void>        // cleans up Cloudinary image
toggleFeatured(id): Promise<void>
getByRestaurant(restaurantId): Promise<DbMenuItem[]>
getTopSelling(restaurantId): Promise<DbMenuItem[]>
getCategoryBreakdown(restaurantId): Promise<{ name: string; total: number }[]>
```

### Order Service (`src/services/order.service.ts`)
```typescript
placeOrder(data): Promise<DbOrder>   // includes subtotal, tax, delivery_fee, discount
getByRestaurant(restaurantId): Promise<DbOrder[]>
getCustomerOrders(customerUid): Promise<DbOrder[]>
updateStatus(orderId, status): Promise<void>
getTodayStats(restaurantId): Promise<{ revenue: number; orders: number; avgOrder: number; activeStaff: number }>
getRevenueByPeriod(restaurantId, days): Promise<{ date: string; revenue: number }[]>
getRecentOrders(restaurantId, limit): Promise<DbOrder[]>
subscribeToOrders(restaurantId, callback): () => void  // stubbed for Sprint 3
```

### Staff Service (`src/services/staff.service.ts`)
```typescript
create(data): Promise<DbStaff>
update(id, data): Promise<void>
delete(id): Promise<void>
getByRestaurant(restaurantId): Promise<DbStaff[]>
toggleStatus(id): Promise<void>
```

### Review Service (`src/services/review.service.ts`)
```typescript
create(data): Promise<DbReview>
getByRestaurant(restaurantId): Promise<DbReview[]>
```

### Notification Service (`src/services/notification.service.ts`)
```typescript
create(data): Promise<DbNotification>
getByUser(userId): Promise<DbNotification[]>
markAsRead(id): Promise<void>
```

### User Service (`src/services/user.service.ts`)
```typescript
create(data): Promise<DbUser>
getByFirebaseUid(uid): Promise<DbUser | null>
update(uid, data): Promise<void>
```

---

## UI Components

### ImageUpload (`src/components/ui/image-upload.tsx`)
- Drag-and-drop / click to upload
- Preview with replace/remove
- Supports aspect ratios: square (1:1), banner (16:9), wide (21:9)
- Uses `mediaService.uploadImage()` for direct Cloudinary upload

### StatusBadge (`src/components/ui/status-badge.tsx`)
- Accepts: `new`, `preparing`, `ready`, `delivered`, `accepted`, `out_for_delivery`, `cancelled`
- Color-coded per status

### LocationFetcher (`src/components/ui/location-fetcher.tsx`)
- Auto-fetches GPS via browser geolocation
- Reverse geocoding via Nominatim

### GoogleSignIn (`src/components/ui/google-signin.tsx`)
- Returns `uid` on success

---

## Pages Structure

### Auth Pages (`src/app/(auth)/`)
- `/login` — uses `restaurantService.getByOwnerUid(uid)`
- `/signup` — creates user via `userService.create({ firebase_uid })`

### Dashboard Pages (`src/app/(dashboard)/`)
- `/dashboard` — live Supabase data, KPIs, charts, CSV export, view mode switcher (charts/tables/split)
- `/menu` — full CRUD with image upload, veg/featured toggles, grid/list view
- `/settings` — logo + cover image upload via ImageUpload, saves to Supabase
- `/staff` — staffService.* with real DB data
- `/kitchen` — order display (Sprint 3)

### Customer Pages (`src/app/(customer)/`)
- `/c/home` — shows cover_url/logo_url with fallbacks
- `/c/menu/[restaurantId]` — shows restaurant logo_url and item image_url
- `/c/orders` — real Supabase data via `orderService.getCustomerOrders()`, status progress bar
- `/c/profile` — fixed setUser to include uid
- `/c/checkout` — order placement

### Onboarding (`src/app/onboarding/`)
- Uses LocationFetcher
- Creates restaurant + seeds menu/staff

---

## Build & Run Commands

```bash
# Development (MUST use --webpack)
next dev --webpack

# Build (MUST use --webpack)
next build --webpack

# Type check
npx tsc --noEmit
```

---

## Sprint 2 CSV Data Files

Located in `supabase/csv/`:

| # | Table | File | Records |
|---|-------|------|---------|
| 1 | users | `01_users.csv` | 3 (2 owners, 1 customer) |
| 2 | restaurants | `02_restaurants.csv` | 2 (Spice Route Kitchen in Delhi, CoastalCatch in Mumbai) |
| 3 | categories | `03_categories.csv` | 10 |
| 4 | menu_items | `04_menu_items.csv` | 29 |
| 5 | staff | `05_staff.csv` | 9 |
| 6 | orders | `06_orders.csv` | 6 |
| 7 | order_items | `07_order_items.csv` | 7 |
| 8 | reviews | `08_reviews.csv` | 3 |
| 9 | notifications | `09_notifications.csv` | 3 |

### Import Order (foreign key dependencies):
1. users → 2. restaurants → 3. categories → 4. menu_items → 5. staff → 6. orders → 7. order_items → 8. reviews → 9. notifications

### Import Steps:
1. Supabase Dashboard → Table Editor
2. Click table → Insert → Import data from CSV
3. Upload the .csv file
4. Map columns (should auto-match)
5. Click Save

---

## Common Issues & Fixes

### Build Errors
- **SWC binary warning**: Non-blocking, falls back to WASM
- **Turbopack unsupported**: Use `--webpack` flag
- **TypeScript errors**: Run `npx tsc --noEmit` to check

### Supabase Errors
- **Ports 5432/6543 blocked**: Must use HTTPS (port 443) via Supabase JS Client
- **RLS policies**: Ensure policies are created for all tables
- **Foreign key violations**: Import CSVs in correct order (users first, then restaurants, etc.)

### Cloudinary Errors
- **Upload preset not found**: Create `orbitdine_uploads` (unsigned) in Cloudinary Dashboard
- **API secret exposed**: Never put in client-side code; use `/api/upload` route for DELETE only

### Auth Errors
- **Firebase UID mismatch**: Ensure `firebase_uid` in users table matches Firebase Auth UID
- **Role not stored**: Check localStorage for `role` key

---

## Next Steps (Sprint 3)

1. **Supabase Realtime** — live order updates in kitchen/dashboard
2. **Notifications** — realtime push to restaurant owners
3. **Kitchen Display System** — order queue with status updates
4. **Payment Integration** — Stripe/Razorpay for online payments
5. **Customer Features** — order tracking, reorder, favorites
6. **Analytics** — advanced reporting, revenue forecasting

---

## File Tree (Key Files)

```
orbitdine/
├── .env.local                          # All API keys
├── package.json                        # Dependencies
├── supabase/
│   ├── schema.sql                      # Original 9-table schema
│   ├── migration-sprint2.sql           # Sprint 2 migration (idempotent)
│   ├── seed-data.sql                   # SQL seed (clean ASCII)
│   └── csv/                            # CSV files for direct import
│       ├── 01_users.csv
│       ├── 02_restaurants.csv
│       ├── 03_categories.csv
│       ├── 04_menu_items.csv
│       ├── 05_staff.csv
│       ├── 06_orders.csv
│       ├── 07_order_items.csv
│       ├── 08_reviews.csv
│       └── 09_notifications.csv
├── src/
│   ├── app/
│   │   ├── (auth)/login/page.tsx
│   │   ├── (auth)/signup/page.tsx
│   │   ├── (dashboard)/dashboard/page.tsx
│   │   ├── (dashboard)/menu/page.tsx
│   │   ├── (dashboard)/settings/page.tsx
│   │   ├── (dashboard)/staff/page.tsx
│   │   ├── (dashboard)/kitchen/page.tsx
│   │   ├── (customer)/c/home/page.tsx
│   │   ├── (customer)/c/menu/[restaurantId]/page.tsx
│   │   ├── (customer)/c/orders/page.tsx
│   │   ├── (customer)/c/profile/page.tsx
│   │   ├── (customer)/c/checkout/page.tsx
│   │   ├── onboarding/page.tsx
│   │   └── api/upload/route.ts        # DELETE-only Cloudinary handler
│   ├── components/ui/
│   │   ├── image-upload.tsx
│   │   ├── status-badge.tsx
│   │   ├── location-fetcher.tsx
│   │   └── google-signin.tsx
│   ├── lib/
│   │   ├── supabase.ts                # Supabase client singleton
│   │   ├── firebase.ts                # Firebase config + auth
│   │   └── auth-context.tsx           # Auth state management
│   ├── services/
│   │   ├── media.service.ts           # Cloudinary abstraction
│   │   ├── restaurant.service.ts
│   │   ├── menu.service.ts
│   │   ├── order.service.ts
│   │   ├── staff.service.ts
│   │   ├── review.service.ts
│   │   ├── notification.service.ts
│   │   └── user.service.ts
│   └── types/
│       └── database.ts                # All TypeScript interfaces
```

---

## How to Continue Development

1. **Paste this entire README** into ChatGPT
2. **Tell ChatGPT** what you want to build next (e.g., "Sprint 3: Realtime order updates")
3. **ChatGPT will understand** the full context and give you exact code changes needed

---

## Important Notes for AI Assistants

- **Do NOT suggest Prisma** — it's fully removed
- **Do NOT suggest direct PostgreSQL connections** — ports 5432/6543 are blocked
- **Always use Supabase JS Client** for database operations
- **Always use `--webpack` flag** for Next.js commands
- **Cloudinary uploads are client-side** via unsigned preset; only DELETE goes through API route
- **Firebase UID** is the primary key for user-restaurant relationships
- **Build command**: `next build --webpack` (not `next build`)
- **Dev command**: `next dev --webpack` (not `next dev`)
