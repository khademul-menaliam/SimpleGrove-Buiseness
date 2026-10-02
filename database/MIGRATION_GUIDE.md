# Database Architecture & MySQL Migration Guide

This project is built using a **Clean Service Layer Architecture** (`src/services/product-service.ts`, `src/services/order-service.ts`, `src/services/cms-service.ts`).

All API endpoints, Admin Panel views, and storefront components communicate exclusively through these services rather than issuing direct vendor-specific SQL queries in UI components. This guarantees **100% database portability**.

---

## 1. Current State vs. Future MySQL Migration

| Aspect | Supabase (Current) | MySQL (Future Target) | Portability Status |
|---|---|---|---|
| **Driver / Protocol** | `@supabase/supabase-js` (PostgreSQL) | `mysql2` / `Prisma` / `Drizzle` | Fully abstracted in service layer |
| **Character Set** | UTF-8 | `utf8mb4_unicode_ci` (Bangla + Emojis) | Schema provided in [`database/mysql-schema.sql`](file:///c:/Users/khademul/Herd/fahim-adde/database/mysql-schema.sql) |
| **Primary Keys** | `UUID` (36 chars) | `VARCHAR(36)` / `INT AUTO_INCREMENT` | Identical string IDs |
| **CMS Dynamic Config** | JSONB (`site_settings`) | `JSON` column type (`site_settings`) | 1-to-1 compatible |
| **Fulfillment Status** | Enum (`pending`, `shipped`, etc.) | MySQL `ENUM(...)` | 1-to-1 compatible |

---

## 2. Steps to Switch to MySQL in Future

When you are ready to switch your database from Supabase to MySQL (e.g. Hostinger, cPanel MySQL, AWS RDS, DigitalOcean, or PlanetScale):

### Step 1: Import the MySQL Schema
Execute the SQL script located in [`database/mysql-schema.sql`](file:///c:/Users/khademul/Herd/fahim-adde/database/mysql-schema.sql) on your MySQL database (via phpMyAdmin, MySQL Workbench, or CLI):
```bash
mysql -u username -p database_name < database/mysql-schema.sql
```

### Step 2: Install the MySQL Driver
Install `mysql2` in your project:
```bash
npm install mysql2
```

### Step 3: Configure Environment Variables
In your `.env.local` or production environment, configure:
```env
# Database Mode
DB_PROVIDER=mysql

# MySQL Connection Details
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=your_user
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=simplegrove_db

# Or standard connection URL:
DATABASE_URL=mysql://your_user:your_password@localhost:3306/simplegrove_db
```

### Step 4: Zero Changes Required in UI or Admin Panel
Because the Admin Panel and Storefront routes consume only `@/services/*` methods (`getAllProducts`, `getAllOrders`, `getCmsData`, `updateCmsData`), you do not need to rewrite any frontend or admin components.

---

## 3. Database Schema Overview

The MySQL schema is fully normalized and includes:
1. **`site_settings`**: Stores full bilingual CMS configurations (Hero, Announcement, Trust cards, FAQ, Policies).
2. **`categories`**: Catalog category taxonomy with Bangla names and SEO slugs.
3. **`products`**: Full product details, Bangla titles, dual pricing (regular/compare), stock counts, variety specs.
4. **`product_images`**: Cloudinary URLs, alt texts, display order.
5. **`orders`**: Nationwide orders with phone numbers, delivery area (`inside_dhaka` / `outside_dhaka`), payment statuses.
6. **`order_items`**: Individual line items associated with orders (`ON DELETE CASCADE`).
7. **`reviews`**: Real star ratings (1–5★), verified buyer badges, and featured toggles.
