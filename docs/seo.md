# SEO Implementation Guide

## Next.js Metadata Architecture

1. **Global Root Metadata** (`src/config/seo.ts` & `src/app/layout.tsx`):
   - Canonical URL generation
   - Multilingual Open Graph (`bn_BD` + `en_US`)
   - Twitter Summary Large Image cards
   - Custom viewport and crawl rules

2. **Dynamic Product Metadata** (`src/app/products/[slug]/page.tsx`):
   - `generateMetadata()` dynamically extracts product name, price, stock status, and gallery images.

3. **Structured Data (JSON-LD)** (`src/components/seo/structured-data.tsx`):
   - `schema.org/OnlineStore` on root layout
   - `schema.org/Product` with live offer, aggregate rating, brand, and SKU on product pages

4. **Sitemap & Robots**:
   - `src/app/sitemap.ts`: Generates dynamic `/sitemap.xml` for all static, category, and product routes.
   - `src/app/robots.ts`: Generates `/robots.txt` disallowing `/admin` and `/api/` endpoints while referencing the sitemap.
