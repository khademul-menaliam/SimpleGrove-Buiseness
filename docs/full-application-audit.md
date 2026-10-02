# Comprehensive Application Audit & Optimization Roadmap

## 1. Executive Overview

This audit document assesses the state of the Next.js full-stack e-commerce project and details the required enhancements to transition into a dynamic, production-ready CMS application for **SimpleGrove**.

---

## 2. Findings & Identified Issues

### A. Branding & Assets
1. **Brand Identity**: The project previously used temporary/placeholder names. It must be updated to **SimpleGrove** across all configurations, SEO metadata, JSON-LD, and UI surfaces.
2. **Logo Asset**: The official logo asset `public/brand/SimpleGrove.png` exists in the repository and must be utilized with Next/Image optimization and responsive scaling.
3. **Tagline & Copy**: Tone must be authentic, botanical, and trustworthy without exaggerated claims.

### B. Contact & Social Media Information
1. **WhatsApp & Phone**: Must be set to `01640305021` (`https://wa.me/8801640305021`).
2. **Email**: Must be set to `khadimulmanaliam@gmail.com`.
3. **Address**: Must be set to `40 Feet Road, Future Town, Bosila, Mohammadpur, Dhaka`.
4. **Social Links**: Social icons must only render when active URLs are provided in `siteConfig.social`. Fake links or dead `#` placeholders must be eliminated.

### C. Navigation, Header & Mobile Menu
1. **Mobile Drawer**: Needs outside-click listener, Escape key handler, and auto-close on navigation to prevent stuck drawers.
2. **Active States**: Highlighting needs exact route match and category param match.
3. **Search Bar**: Needs smooth keyboard accessibility and instant dynamic routing.

### D. Footer
1. **Contact Information**: Must reflect the Bosila address, real email, and WhatsApp number.
2. **Social Icons**: Only show when configured in `siteConfig.social`.
3. **Navigation Links**: Must all resolve to working routes.

### E. Admin Functionality & Security
1. **Non-Obvious Route**: The public `/admin` entry must be moved to a non-obvious route (e.g. `/secure-panel`) with server-side authorization.
2. **Authentication**: Admin dashboard must be protected with secure session validation.
3. **Real Management**: Admin must allow full CRUD on products, categories, orders, store settings, and Cloudinary media uploads.

### F. Media & Cloudinary Storage
1. **Cloudinary SDK**: Tested and verified (`cfuyl8uk`). Media uploads must be routed through `/api/admin/upload` with server-side validation.

---

## 3. Implementation Plan

1. **Configuration**: Update `src/config/site.ts` with SimpleGrove, new contact info, clean social config, and `SimpleGrove.png`.
2. **Admin API & Security**: Implement `/secure-panel`, admin login/logout, session token validation, and Cloudinary image upload handler.
3. **Dynamic Store Service**: Implement persistent dynamic store engine with live Supabase synchronization and in-memory caching.
4. **Header & Footer Overhaul**: Refine responsive navigation, mobile drawer with outside-click handlers, and conditional social media rendering.
5. **Admin Management Suite**: Build Product CRUD, Category CRUD, Order Status Manager, and Store Settings forms in `/secure-panel`.
6. **SEO & Structured Data**: Update metadata and JSON-LD schema with SimpleGrove and Bosila location.
7. **Verification**: Run TypeScript checks and production builds.
