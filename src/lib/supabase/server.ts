import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder";

/**
 * Check if live Database is configured with real non-placeholder credentials
 */
export const isDbConfigured = (): boolean => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  if (url.includes("placeholder") || url.includes("your-project") || url.includes("example.com")) return false;
  if (key.includes("placeholder") || key.includes("your-supabase")) return false;
  return url.startsWith("https://") && url.includes(".supabase.co");
};

/**
 * Server-side Supabase client with admin/service-role capabilities
 * NEVER import this into Client Components
 */
export const supabaseServer = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
  },
});

