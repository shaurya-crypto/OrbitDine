# OrbitDine

**Multi-tenant restaurant management SaaS** — digital QR ordering, kitchen display, analytics, and more.

Restaurant owners get a full dashboard to manage menus, staff, orders, and operations. Customers browse restaurants by city/cuisine, view digital menus, and place orders — all without a third-party aggregator.

---

## Tech Stack

| Layer        | Technology                                                              |
| ------------ | ----------------------------------------------------------------------- |
| Framework    | Next.js 16 (App Router) + React 19                                     |
| Language     | TypeScript                                                              |
| Styling      | Tailwind CSS v4, SCSS modules, `class-variance-authority` + `tailwind-merge` |
| Animation    | Framer Motion 12, GSAP 3, Lenis 1, OGL                                 |
| UI           | Radix UI primitives, Swiper 14, Lucide React, react-icons              |
| Database     | Supabase (PostgreSQL via JS Client — no direct DB connection)          |
| Auth         | Firebase (Google Sign-In + Email/Password with EmailJS OTP)            |
| Media        | Cloudinary (direct browser upload, server-side delete)                 |
| Maps         | Leaflet + react-leaflet                                                |
| Charts       | Recharts, TanStack React Table                                         |
| Payments     | Stripe / Razorpay *(planned)*                                          |

---

## Features

### Landing / Marketing
- Animated landing page with hero, problem/solution, ecosystem, features, founder cards, FAQ, and partner waitlist
- SEO-optimized pages: `/digital-menu-software`, `/kitchen-display-system`, `/restaurant-analytics`, `/restaurant-pos-alternative`, `/restaurant-qr-ordering-system`, `/restaurant-software/[city]`, `/compare/[competitor]`
- Dark-first theme with full light mode support
- Partner waitlist modal → Google Sheets via Apps Script + auto-confirmation email

### Restaurant Dashboard
- Revenue forecast, order metrics, staff activity, table grid
- Menu management with Cloudinary image uploads
- Staff management, customer views, settings
- Kitchen Display System *(in progress)*

### Customer Portal
- Browse restaurants by city/cuisine
- Digital menu with cart
- Order history and profile management

---

## Getting Started

### Prerequisites
- Node.js 20+
- npm
- Supabase account
- Firebase project
- Cloudinary account

### Environment Variables

Create a `.env.local` file:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id

# EmailJS (for OTP)
NEXT_PUBLIC_EMAILJS_SERVICE_ID=your-service-id
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=your-template-id
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=your-public-key

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-preset

# Google Sheets webhook (partner waitlist)
NEXT_PUBLIC_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** Turbopack is not supported on win32/x64. The dev server uses `--webpack` automatically.

### Build

```bash
npm run build
npm start
```

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Login / signup
│   ├── (dashboard)/        # Restaurant owner dashboard (menu, staff, orders, etc.)
│   ├── (customer)/         # Customer portal (browse, order, history)
│   ├── api/                # API routes
│   └── *.tsx               # Marketing / landing pages
├── components/
│   ├── landing/            # Marketing sections (hero, features, founders, etc.)
│   ├── dashboard/          # Dashboard widgets
│   ├── layout/             # Sidebar, topbar
│   ├── charts/             # Recharts wrappers
│   └── ui/                 # Shared primitives (SpecularButton, TiltedCard, CurvedInput, etc.)
├── lib/                    # Supabase client, Firebase config, auth/theme context, utils
├── services/               # CRUD service layer (one per DB table)
├── types/                  # TypeScript interfaces matching DB schema
├── data/                   # Mock data
└── styles/                 # SCSS modules
scripts/
└── partner-waitlist.gs     # Google Apps Script for waitlist → Sheet + email
supabase/
├── migrations/             # SQL schema migrations
└── csv/                    # Seed data CSV files
```

---

## Partner Waitlist

The partner signup flow works via a hidden iframe POST to a Google Apps Script web app:

```
Modal → hidden iframe POST → Apps Script → Google Sheet row + confirmation email
```

The Apps Script lives at `scripts/partner-waitlist.gs`. To set it up:
1. Create a Google Sheet with headers: `Timestamp`, `Name`, `Restaurant`, `Email`, `Phone`
2. Open Extensions → Apps Script → paste `partner-waitlist.gs`
3. Deploy as Web App (Execute as "Me", Anyone access)
4. Set the URL as `NEXT_PUBLIC_SHEETS_WEBHOOK_URL` in `.env.local`

---

## Database

The Supabase schema includes tables for:
- `users`, `restaurants`, `menu_items`, `staff`, `orders`, `order_items`, `reviews`, `notifications`

All access is through the Supabase JS Client (HTTPS). Direct PostgreSQL connections are not used.

CSV seed files are available in `supabase/csv/` for local development.

---

## Scripts

| Command           | Description                |
| ----------------- | -------------------------- |
| `npm run dev`     | Start dev server (webpack) |
| `npm run build`   | Production build (webpack) |
| `npm start`       | Start production server    |
| `npm run lint`    | Run ESLint                 |

---

## License

Private — all rights reserved.
