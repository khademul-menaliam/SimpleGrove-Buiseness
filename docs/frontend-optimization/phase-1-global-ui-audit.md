# Frontend Optimization — Phase 1: Global UI Audit

**Date:** 2026-10-02  
**Brand:** SimpleGrove  
**Scope:** Navbar, Footer, Navigation & Redirects, Search, Wishlist/Favorites, Cart/Account Navigation, Informational Pages, Product History / Recently Viewed, Product Cards, Responsive Behavior, Accessibility, and States.

---

## 1. Executive Summary
This audit provides a comprehensive baseline analysis of the SimpleGrove e-commerce storefront before implementing Phase 1 optimizations. SimpleGrove is an artisanal e-commerce brand selling handcrafted bamboo lampshades, decor, and living accessories in Bangladesh.

---

## 2. Existing Route & Navigation Audit

| Route | Status / File | Notes & Identified Issues |
|---|---|---|
| `/` | `src/app/page.tsx` | Home page renders; has hero, category shortcuts, featured items, artisan story, and CTA sections. |
| `/shop` | `src/app/shop/page.tsx` | Shop catalog with category filter, search query filter, price slider, variety filter, and product grid. |
| `/products/[slug]` | `src/app/products/[slug]/page.tsx` | Product detail page with gallery, rating, specs, quantity stepper, add to cart, and direct checkout. |
| `/cart` | `src/app/cart/page.tsx` | Cart summary page with items list, price breakdown, and checkout CTA. |
| `/checkout` | `src/app/checkout/page.tsx` | Multi-step checkout with delivery area selection and order placement. |
| `/contact` | `src/app/contact/page.tsx` | Contact page with verified hotline, WhatsApp, email, address, and custom order request form. |
| `/delivery-and-payment` | `src/app/delivery-and-payment/page.tsx` | Explains delivery fees (inside/outside Dhaka) and payment methods (Cash on Delivery, bKash, etc.). |
| `/privacy-policy` | `src/app/privacy-policy/page.tsx` | Privacy policy page. |
| `/return-and-refund` | `src/app/return-and-refund/page.tsx` | Return policy page (7-day replacement, refund). |
| `/terms-and-conditions` | `src/app/terms-and-conditions/page.tsx` | Terms of service page. |
| `/wishlist` / `/favorites` | **MISSING** | Header wishlist icon currently points to `/shop` (`href="/shop"`), which is a broken navigation UX. Needs a dedicated Wishlist page. |
| `/recently-viewed` / `/history` | **MISSING** | No dedicated browsing history page exists. Needs safe localStorage tracking and dedicated UI. |
| `/search` | **MISSING** | Header search form executes a hard page reload with `window.location.href = /shop?search=...`. Needs smooth client navigation & instant search suggestion modal. |
| `/return-refund-policy` | **MISSING ALIAS** | Standard alias mentioned in specs; needs redirect/alias to `/return-and-refund`. |
| `/terms` | **MISSING ALIAS** | Standard alias mentioned in specs; needs redirect/alias to `/terms-and-conditions`. |
| `/delivery-payment` | **MISSING ALIAS** | Standard alias mentioned in specs; needs redirect/alias to `/delivery-and-payment`. |

---

## 3. Navbar Structure & Issues Audit

### Identified Navbar Issues:
1. **Wishlist Navigation:** Header wishlist button links to `href="/shop"` instead of a dedicated `/wishlist` route.
2. **Search Experience:**
   - Submitting search causes a hard browser navigation (`window.location.href = ...`) instead of Next.js client-side navigation (`router.push`).
   - No instant search suggestions, query clearing button, or recent search tags in the header search overlay.
   - Search bar lacks keyboard focus trapping and ARIA accessibility labels.
3. **Active Link State:**
   - Active route detection uses `pathname.startsWith(item.href)`, which fails to match category query URLs like `/shop?category=lampshade` because `usePathname()` returns only `/shop`.
4. **Mobile Navigation:**
   - Mobile menu overlay does not prevent background scroll on certain mobile browser viewports.
   - Missing direct quick access to Wishlist and Search inside the mobile menu drawer.
   - Touch target sizes need verification across small screens (360px - 430px).
5. **Brand Logo Consistency:**
   - Desktop and Mobile headers use `/brand/SimpleGrove.png` but need explicit dimension constraints to prevent layout shift.

---

## 4. Search UI/UX Audit
- **Current Behavior:** Toggling the search icon opens a basic text input. Submitting executes full page reload to `/shop?search=query`.
- **Issues:**
  - Lack of live instant search suggestions as the user types.
  - No empty state, loading indicator, or clear button in the search input.
  - Lack of search history / trending quick tags.
  - No dedicated `/search` page route for direct navigation.

---

## 5. Favorite / Wishlist UI/UX Audit
- **Current Behavior:** ProductCard has a wishlist button stored in `CartContext` (`localStorage.getItem("bhd_wishlist")`).
- **Issues:**
  - No dedicated `/wishlist` or `/favorites` page to view saved items.
  - Clicking the wishlist button on `ProductCard` needs explicit event propagation prevention (`e.stopPropagation()`) so it never accidentally navigates into product detail.
  - `ProductDetailClient` lacks a wishlist toggle button.
  - Missing empty state with "Continue Shopping" CTA.

---

## 6. Cart & Account Navigation Audit
- **Cart Badge:** Cart button in header displays item count and subtotal.
- **Cart Drawer:** Displays items, stepper, discount coupons, and checkout button.
- **Issues:**
  - Need to verify responsive layout of the cart drawer and cart page on viewports from 360px to 1440px.
  - Ensure zero hydration mismatches when loading cart/wishlist from `localStorage`.

---

## 7. Footer Audit
- **Branding:** SimpleGrove branding and tagline.
- **Contact Info:**
  - Verified Hotline: `01640305021` (Display: `০১৬৪০৩০৫০২১`)
  - Verified WhatsApp: `8801640305021` (`https://wa.me/8801640305021`)
  - Verified Email: `khadimulmanaliam@gmail.com`
  - Verified Address: `40 Feet Road, Future Town, Bosila, Mohammadpur, Dhaka, Bangladesh`
- **Social Links:** Configured with empty strings by default; social icons are conditionally rendered only when valid non-empty URLs exist.
- **Navigation Links:** All category and customer service links need validation against active routes and alias support.

---

## 8. Informational Pages Audit
1. **`/contact`:** Exists with custom order quote form, hotline, WhatsApp, and workshop location.
2. **`/delivery-and-payment`:** Exists with inside/outside Dhaka shipping fees and payment terms.
3. **`/return-and-refund`:** Exists with 7-day replacement and refund policy.
4. **`/privacy-policy`:** Exists with customer privacy protections.
5. **`/terms-and-conditions`:** Exists with handcrafted product variance and pricing rules.

---

## 9. Product History / Recently Viewed Audit
- **Current Status:** Not yet implemented in context or pages.
- **Requirements:**
  - Add `recentlyViewed` tracking in `CartContext` or a dedicated hook with safe `localStorage` operations.
  - Create `/recently-viewed` page with product cards, empty state, and clear history action.
  - Add "Recently Viewed" section on product details / shop pages when viewing history exists.

---

## 10. Product Card Consistency Audit
- `ProductCard` currently features: image, discount badge, wishlist heart, title, rating stars, price, compareAt price, order button, and add to cart button.
- **Refinements Needed:**
  - Stop event propagation on all nested action buttons.
  - Standardize focus ring and hover elevation.
  - Add explicit `aria-label` attributes to icon buttons.

---

## 11. Action Plan for Phase 1
1. **Site Config & Branding:** Maintain centralized configuration in `src/config/site.ts`.
2. **Navigation Config:** Update `src/config/navigation.ts` with `/wishlist`, `/recently-viewed`, `/search`, and policy links.
3. **Route Aliases & Missing Pages:**
   - Create `/wishlist/page.tsx` (and `/favorites/page.tsx` alias/redirect).
   - Create `/recently-viewed/page.tsx` (and `/history/page.tsx` alias/redirect).
   - Create `/search/page.tsx`.
   - Create redirect/alias routes: `/return-refund-policy`, `/terms`, `/delivery-payment`.
4. **Navbar & Header Enhancement:**
   - Fix active state handling for query params.
   - Implement live search modal / bar with instant debounced results, keyboard shortcuts (`Esc`), and clear query.
   - Point wishlist button to `/wishlist` with live count badge.
   - Enhance mobile drawer with quick wishlist & search access.
5. **Wishlist & Recently Viewed State:**
   - Expand `CartContext` to support wishlist item retrieval, recently viewed tracking with deduplication (limit: 12 items), and safe SSR hydration.
   - Add wishlist button to `ProductDetailClient`.
6. **Footer Optimization:**
   - Ensure all links resolve to valid routes.
   - Keep social media links conditionally rendered only when non-empty.
7. **Accessibility & Responsive Polish:**
   - Verify viewports: 360px, 390px, 430px, 768px, 1024px, 1280px, 1440px.
   - Ensure all icon buttons have accessible `aria-label` and visible focus rings.
8. **Testing & Quality Assurance:**
   - Run `npm run lint` and `npm run build`.
   - Compile comprehensive Phase 1 report.
