# FreshBazaar – Online Supermarket

> A full-stack production-grade Indian online grocery & supermarket web application built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, **Supabase**, and deployable on **Vercel**.

---

## 🛒 Features

### Customer Features
- **Home Page** – Hero banners, category navigation, promotional offers with countdown timers, featured/best-seller product sections
- **Product Catalog** – Browse by category, search, filter by price/discount/availability, sort options
- **Product Details** – Images, description, stock status, quantity controls
- **Shopping Cart** – Persistent cart (localStorage), coupon codes, smart pricing summary
- **Checkout** – Delivery address form, COD or Mock Payment, server-side price validation
- **Order Management** – View orders, track status, request cancellation or returns
- **User Account** – Profile management, saved addresses

### Admin Dashboard
- **Analytics** – Revenue, orders, customer counts, top-selling products, daily sales chart
- **Product Management** – CRUD with stock control, image upload URL support
- **Inventory Management** – Stock adjustments, movement history, low-stock alerts
- **Order Management** – Status updates, cancellation/return approvals with stock restoration
- **Offer Management** – Create/edit promotional offers with time limits and usage caps

---

## 🏗 Project Structure

```
freshbazaar/
├── src/
│   ├── app/
│   │   ├── (store)/          # Customer-facing pages
│   │   │   ├── page.tsx      # Homepage
│   │   │   ├── products/     # Product listing & details
│   │   │   ├── cart/         # Cart page
│   │   │   ├── checkout/     # Checkout flow
│   │   │   ├── orders/       # Order history & details
│   │   │   ├── account/      # User profile
│   │   │   ├── auth/         # Login & signup
│   │   │   ├── privacy/      # Privacy policy
│   │   │   └── terms/        # Terms of service
│   │   ├── (admin)/          # Admin dashboard (protected)
│   │   │   ├── admin/
│   │   │   │   ├── page.tsx  # Dashboard overview
│   │   │   │   ├── products/ # Product CRUD
│   │   │   │   ├── orders/   # Order management
│   │   │   │   ├── inventory/# Stock management
│   │   │   │   ├── offers/   # Promotion management
│   │   │   │   └── customers/# Customer list
│   │   └── api/
│   │       ├── products/     # Product endpoints
│   │       ├── orders/       # Order endpoints
│   │       ├── offers/       # Offer validation
│   │       ├── payment/      # Payment endpoints
│   │       └── admin/        # Admin-only endpoints
│   ├── components/
│   │   ├── ui/               # Reusable UI components
│   │   ├── layout/           # Navbar, Footer, CartDrawer
│   │   ├── products/         # Product cards and grids
│   │   └── home/             # Homepage sections
│   ├── context/
│   │   ├── CartContext.tsx   # Cart state management
│   │   └── AuthContext.tsx   # Auth state management
│   ├── lib/
│   │   ├── supabase/         # Supabase client/server/admin
│   │   ├── db-service.ts     # Database abstraction layer
│   │   ├── mock-data.ts      # In-memory DB for demo mode
│   │   ├── cart-utils.ts     # Cart calculation business logic
│   │   ├── validations.ts    # Zod validation schemas
│   │   └── utils.ts          # Utilities (formatting, etc.)
│   ├── types/
│   │   └── index.ts          # TypeScript type definitions
│   └── __tests__/            # Unit tests
├── supabase/
│   ├── migrations/           # PostgreSQL schema migrations
│   └── seed.sql              # Sample data for seeding
├── .env.example              # Environment variable template
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ (v20 LTS recommended)
- **npm** v9+
- A **Supabase** account (free tier works)
- A **Vercel** account (for deployment)

### 1. Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/freshbazaar.git
cd freshbazaar
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

Fill in your values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
NEXT_PUBLIC_PAYMENT_MODE=mock
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

**Demo Credentials (no Supabase needed):**
- Customer: Click "Login as Customer" on the login page
- Admin: Click "Login as Admin" on the login page  
- Or visit `/account` and click the "Switch to Admin Mode" button

---

## 🗄 Supabase Setup

### Step 1: Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign up
2. Click "New Project" and give it a name (e.g., `freshbazaar`)
3. Set a strong database password and note it down
4. Choose the region closest to your users (e.g., `ap-southeast-1` for India)
5. Wait for the project to be created (~1-2 minutes)

### Step 2: Get Your API Keys
1. In the Supabase dashboard, go to **Settings → API**
2. Copy the **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
3. Copy the **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Copy the **service_role secret** key → `SUPABASE_SERVICE_ROLE_KEY`

### Step 3: Run Database Migrations
1. Go to **SQL Editor** in the Supabase dashboard
2. Open `supabase/migrations/20261023_init_schema.sql`
3. Copy the entire contents and paste into the SQL Editor
4. Click **Run**
5. Then do the same for `supabase/seed.sql` to populate sample data

### Step 4: Configure Authentication
1. Go to **Authentication → Settings** in Supabase
2. Enable **Email** sign-in provider
3. Disable "Confirm email" for development (optional)
4. Set your **Site URL** to `http://localhost:3000` for dev or your Vercel URL for production

### Step 5: Storage Setup (for product images)
1. Go to **Storage** in Supabase
2. Create a new bucket called `product-images`
3. Set it to **Public** bucket access
4. Upload product images or use the Unsplash URLs already configured in seed data

### Step 6: Create Admin User
To assign admin role to a user:
1. Register a new user via `/auth/signup`
2. In Supabase SQL Editor, run:
```sql
UPDATE public.profiles 
SET role = 'admin' 
WHERE email = 'your-admin@email.com';
```

---

## 💳 Razorpay Setup (Test Mode)

By default the app uses **mock payment** (`NEXT_PUBLIC_PAYMENT_MODE=mock`). To enable real Razorpay test payments:

1. Create a free account at [razorpay.com](https://razorpay.com)
2. Go to Settings → API Keys
3. Generate test API keys
4. Set in `.env.local`:
   ```env
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_XXXXXXXX
   RAZORPAY_KEY_SECRET=your_secret
   NEXT_PUBLIC_PAYMENT_MODE=razorpay
   ```
5. Test cards: `4111 1111 1111 1111`, CVV: any 3 digits, Expiry: any future date

---

## 🌐 Vercel Deployment

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: FreshBazaar supermarket app"
git remote add origin https://github.com/YOUR_USERNAME/freshbazaar.git
git push -u origin main
```

### Step 2: Import to Vercel
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Vercel will auto-detect Next.js framework settings

### Step 3: Configure Environment Variables
In the Vercel project dashboard, go to **Settings → Environment Variables** and add:
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET
NEXT_PUBLIC_PAYMENT_MODE=mock
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### Step 4: Deploy
Click **Deploy**. Vercel will build and deploy automatically.

After deployment, update your Supabase auth settings:
1. Go to **Authentication → Settings** in Supabase
2. Add your Vercel URL to **Site URL** and **Redirect URLs**

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npx vitest watch

# Run with coverage report
npx vitest run --coverage
```

Tests cover:
- Cart calculations (MRP, discount, coupon, delivery fee)
- Offer validation (active status, date bounds, minimum order, caps)
- Stock deduction and restoration
- Order creation with server-side price validation
- Cancellation and return flows

---

## 🔒 Security Notes

- **Service role keys** are never exposed to the browser (server-only)
- **Prices are always computed server-side** – frontend totals are display-only
- **Coupons are validated on the server** before any discount is applied
- **Stock is atomically deducted** using row-level locking
- **RLS policies** restrict data access by authenticated user
- Admin routes check role on the server – role is never trusted from the client

---

## 🚀 Deployment Checklist

- [ ] All environment variables set in Vercel
- [ ] Database migrations run in Supabase
- [ ] Seed data loaded (or your own product data entered)
- [ ] Admin user created and role assigned in database
- [ ] Authentication redirect URLs configured in Supabase
- [ ] Storage bucket created for product images (optional)
- [ ] Razorpay keys configured (or mock mode enabled)
- [ ] `npm run build` passes without errors locally
- [ ] TypeScript check passes: `npx tsc --noEmit`
- [ ] All unit tests pass: `npm test`

---

## 🛠 Troubleshooting

### Build fails: Module not found
```bash
npm install --force
npm run build
```

### Supabase connection error
- Check your `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct
- The app falls back to in-memory demo mode if Supabase is not configured

### Products not showing
- Run the seed SQL in Supabase
- Or use the admin dashboard to add products manually

### Admin routes redirect to login
- Ensure your user's `role` is `admin` or `store_manager` in the `profiles` table
- Or use the "Login as Admin" demo button

### Vercel build timeout
- Increase the function timeout in `vercel.json` to 30 seconds

---

## 📄 License

MIT License. Built for educational and portfolio purposes. Not affiliated with or endorsed by DMart or Avenue Supermarts Ltd.

---

## 👨‍💻 Tech Stack

| Technology | Purpose |
|------------|---------|
| Next.js 14 | React framework with App Router |
| TypeScript | Type safety |
| Tailwind CSS | Utility-first styling |
| Supabase | PostgreSQL database + Auth |
| Lucide React | Icons |
| Zod | Runtime validation |
| Vitest | Unit testing |
| Vercel | Deployment |
