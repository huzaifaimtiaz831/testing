# Harvest & Home — Local Vegetable Delivery

React + Vite + Tailwind, with light/dark mode and a mobile-first responsive layout.

## Run it locally

```bash
npm install
npm run dev
```

Then open the printed localhost URL. Resize the browser (or open on your phone
on the same wifi network using the "Network" URL Vite prints) to check the
responsive layout — 2 columns on phone, 3 on tablet, 4 on desktop.

## Folder structure

```
src/
├── components/     Navbar, SearchBar, CategoryPills, ProductCard, CartDrawer
├── context/        ThemeContext, AuthContext, CartContext, VegetablesContext
├── lib/            supabaseClient.js
├── data/           vegetables.js — just the category filter labels now
├── pages/          AuthPage, Home, Checkout, Profile
├── admin/          AdminDashboard, AddProduct, ManageOrders, AdminHeader
├── routes/         ProtectedRoute — gates /shop, /checkout, /profile, /admin/*
├── App.jsx         all routing + provider nesting lives here
└── main.jsx        entry point, wraps App in BrowserRouter
```

## Connecting Supabase

1. **Create a project** at [supabase.com](https://supabase.com) (free tier is fine).
2. **Run the schema**: open your project's SQL Editor, paste in the contents
   of `schema.sql` (in this folder), and run it. This creates the
   `profiles`, `vegetables`, `orders`, and `order_items` tables, sets up
   row-level security so customers only see their own orders, and creates
   a public `vegetable-images` storage bucket.
3. **Get your credentials**: Project Settings → API → copy the Project URL
   and the `anon` `public` key.
4. **Set up your env file**:
   ```bash
   cp .env.example .env
   ```
   then paste your URL and anon key into `.env`.
5. **Install and run**:
   ```bash
   npm install
   npm run dev
   ```
6. **Sign up** through the running app with your own email — this creates
   your account as a `customer`.
7. **Promote yourself to admin**: back in the Supabase SQL Editor, run
   (swapping in your email):
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
   Log out and back in — you'll land on `/admin` instead of `/shop`.

Note: by default Supabase requires email confirmation before a new account
can log in. For local development you can turn this off under
Authentication → Providers → Email → "Confirm email" toggle, or just click
the confirmation link Supabase emails you.

## Auth flow

The app opens on a login/register screen (`/`). After logging in, you're
redirected based on your role in the `profiles` table:

- **admin** → `/admin` (dashboard, add vegetables, manage orders)
- **customer** → `/shop` (catalog, cart, checkout)

`src/context/AuthContext.jsx` wraps `supabase.auth` — every page reads
auth state through `useAuth()` rather than talking to Supabase directly.

## Where the Supabase calls live

- `src/lib/supabaseClient.js` — the client, reads `.env`
- `src/context/AuthContext.jsx` — login/register/logout
- `src/context/VegetablesContext.jsx` — live catalog fetch
- `src/pages/Checkout.jsx` — inserts `orders` + `order_items`
- `src/admin/AddProduct.jsx` — uploads to Storage, inserts a vegetable
- `src/admin/ManageOrders.jsx` — fetches and updates orders
- `src/routes/ProtectedRoute.jsx` — reads real auth/role state

## Theme system

`ThemeContext` toggles a `dark` class on `<html>` and persists the choice to
`localStorage`. All colors are defined once in `tailwind.config.js` (cream/
espresso/tomato for light, charcoal/moss/amber for dark) — components use
`dark:` variants rather than inline styles, so extending the palette only
means editing one file.
