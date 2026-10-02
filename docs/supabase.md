# Supabase Integration Guide

## 1. Database Configuration

The application is structured to use Supabase PostgreSQL as its single source of truth for business data.

The SQL migration script is located at:
`supabase/schema.sql`

## 2. Server vs Client Security
- `src/lib/supabase/client.ts`: Uses `NEXT_PUBLIC_SUPABASE_ANON_KEY` for read queries respecting RLS.
- `src/lib/supabase/server.ts`: Uses `SUPABASE_SERVICE_ROLE_KEY` for server actions and privileged background processing.

## 3. Graceful Mock Fallback
`src/services/product-service.ts` gracefully falls back to structured mock datasets when Supabase environment credentials are not active.
