# System Architecture

## Overview

The application is architected as a modern, unified Next.js 16 full-stack e-commerce system that eliminates the need for separate standalone backends. Next.js handles server rendering, API routing, server-side data mutations, and authoritative business logic.

```
                    NEXT.JS (App Router)
        ┌────────────────────────────────────────┐
        │                                        │
        │        Storefront (RSC + Client)       │
        │                                        │
        │        Admin Panel                     │
        │                                        │
        │        SEO & JSON-LD Engine            │
        │                                        │
        │        Meta Pixel Analytics Layer      │
        │                                        │
        │        Route Handlers (/api/*)         │
        │                                        │
        └───────────────────┬────────────────────┘
                            │
               ┌────────────┴────────────┐
               │                         │
            Supabase                 Cloudinary
          (PostgreSQL)             (Media Assets)
               │                         │
         Business Data             Image Delivery
               │
               ↓
        Firebase Hosting
```

## Directory Structure

```text
src/
├── app/
│   ├── (store)/
│   │   ├── page.tsx               # Home Page
│   │   ├── shop/page.tsx          # Shop Catalog & Filters
│   │   ├── products/[slug]/       # Dynamic Product Detail
│   │   ├── checkout/              # Express 1-Page Checkout
│   │   ├── cart/                  # Shopping Cart
│   │   └── contact/               # Contact & Custom Quote
│   │
│   ├── admin/
│   │   └── page.tsx               # Admin Dashboard
│   │
│   ├── api/
│   │   ├── products/route.ts      # Product Query API
│   │   └── orders/route.ts        # Authoritative Order API
│   │
│   ├── return-and-refund/         # Return Policy
│   ├── delivery-and-payment/      # Delivery Info
│   ├── privacy-policy/            # Privacy Policy
│   ├── terms-and-conditions/      # Terms & Conditions
│   │
│   ├── sitemap.ts                 # Dynamic XML Sitemap
│   ├── robots.ts                  # Dynamic Robots.txt
│   ├── layout.tsx                 # Root Storefront Layout
│   └── globals.css                # Design Tokens & Styles
│
├── components/
│   ├── layout/ (Header, Footer, WhatsApp Bubble)
│   ├── product/ (ProductCard, ProductGallery, ProductTabs)
│   ├── shop/ (ShopCatalogClient)
│   ├── cart/ (CartDrawer)
│   ├── checkout/ (CheckoutClient)
│   ├── contact/ (CustomOrderForm)
│   └── seo/ (StructuredData JSON-LD)
│
├── context/
│   └── cart-context.tsx           # Cart & Wishlist State
│
├── services/
│   ├── product-service.ts         # Product & Category Queries
│   └── order-service.ts           # Order Calculations & Creation
│
├── config/
│   ├── site.ts                    # Centralized Brand & Site Config
│   ├── navigation.ts              # Menu Structure
│   └── seo.ts                     # Global SEO Definitions
│
├── data/
│   ├── products.ts                # Structured Mock Products
│   └── categories.ts              # Structured Mock Categories
│
├── types/
│   ├── product.ts
│   ├── category.ts
│   ├── cart.ts
│   └── order.ts
│
└── lib/
    ├── supabase/ (client.ts, server.ts)
    ├── cloudinary/ (index.ts)
    ├── analytics/ (meta-pixel.ts, events.ts)
    └── utils.ts
```
