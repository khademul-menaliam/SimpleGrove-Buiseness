# SimpleGrove

> **Smart Living, Electronics & Aesthetic Home Decor** — A modern full-stack e-commerce storefront and admin platform built with Next.js 16, Supabase, and Cloudinary.

**Live Demo:** [https://muqawillab.vercel.app/](https://muqawillab.vercel.app/)

---

## Overview

SimpleGrove is a full-stack e-commerce web application designed for curating and selling smart electronics, ambient home decor, baby & lifestyle essentials, and everyday digital gadgets. It combines a fast, SEO-optimized Next.js App Router storefront with an integrated admin panel, CMS, order management, and analytics.

---

## Features

- **Storefront & Discovery:** Home showcase, filterable shop catalog (`/shop`), dynamic product detail pages (`/products/[slug]`), search (`/search`), flash sales, best sellers, combo offers, trending items, wishlist, and recently viewed products.
- **Cart & Express Checkout:** Persistent shopping cart (`/cart`), 1-page express checkout (`/checkout`), coupon codes, and configurable inside/outside-Dhaka shipping rates.
- **Customer Accounts & Affiliate:** User accounts (`/account`), order history (`/history`), and affiliate portal (`/affiliate`).
- **Admin & CMS Panel:** Built-in admin dashboard (`/admin` / `/secure-panel`) for managing products, categories, orders, media assets, and dynamic CMS site settings.
- **SEO & Analytics:** Dynamic `sitemap.xml` and `robots.txt`, Open Graph / Twitter metadata, JSON-LD structured data, Google Analytics, and Meta Pixel integration.
- **Media & Notifications:** Cloudinary image optimization/delivery and transactional email support via Nodemailer / Mailjet.

---

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, React Server Components, Route Handlers)
- **Language & UI:** TypeScript 5, React 19, Tailwind CSS v4, Lucide Icons
- **Database & Auth:** [Supabase](https://supabase.com/) (PostgreSQL + SSR Auth), with MySQL schema support in `database/`
- **Media Storage:** [Cloudinary](https://cloudinary.com/)
- **Email:** Nodemailer / Mailjet
- **Deployment:** [Vercel](https://vercel.com/)

---

## Project Structure

```text
├── database/              # MySQL schemas, seed data, and migration guide
├── docs/                  # Architecture, API, design system, and audit docs
├── public/                # Static assets and brand logos
├── supabase/              # Supabase PostgreSQL schemas, seeds, and migrations
└── src/
    ├── app/               # Next.js App Router pages, layouts, and API routes
    ├── components/        # Reusable storefront, cart, checkout, and SEO components
    ├── config/            # Centralized site, navigation, and SEO configuration
    ├── context/           # Language, Auth, and Cart React contexts
    ├── data/              # Structured fallback/mock products and categories
    ├── lib/               # Supabase, Cloudinary, analytics, email, and crypto utilities
    ├── services/          # Product, order, CMS, user, media, and OTP services
    └── types/             # TypeScript domain definitions
```

---

## Getting Started

### Prerequisites

- Node.js `v18+` or `v20+`
- `npm` `v10+`
- A Supabase project and Cloudinary account

### 1. Clone the Repository

```bash
git clone --branch main --single-branch https://github.com/khademul-menaliam/SimpleGrove-Buiseness.git
cd SimpleGrove-Buiseness
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Key variables in `.env.local`:

- `NEXT_PUBLIC_SITE_URL` — Public site URL (e.g., `http://localhost:3000` or `https://muqawillab.vercel.app`)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — Supabase credentials
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary credentials
- `ADMIN_SECRET_PASSWORD` — Admin panel access password
- `NEXT_PUBLIC_META_PIXEL_ID` — Optional Meta Pixel ID

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production

```bash
npm run build
npm run start
```

---

## Documentation

Additional project documentation is available in [`docs/`](./docs):

- [Architecture](./docs/architecture.md)
- [Development Guide](./docs/development-guide.md)
- [API Reference](./docs/api.md)
- [Supabase Setup](./docs/supabase.md)
- [Cloudinary Setup](./docs/cloudinary.md)
- [SEO & Analytics](./docs/seo.md)
