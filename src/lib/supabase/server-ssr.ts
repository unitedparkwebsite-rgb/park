import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

let cachedAdminServiceClient: SupabaseClient | null = null;
let cachedAdminServiceKey: string | null = null;

/**
 * Creates a Supabase client scoped to the current user's request cookies.
 * Uses the public anon key with the user's JWT session from cookies.
 */
export async function createServerClientSSR() {
  const cookieStore = await cookies();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Ignored if called from a Server Component (read-only cookie store)
        }
      },
    },
  });
}

/**
 * Returns a module-level singleton administrative client using the service role key.
 * Stateless (no cookies, persistSession=false, autoRefreshToken=false).
 * Used strictly on the server for verified admin operations and public cached reads.
 */
export function createAdminServiceClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }

  const cacheKey = `${supabaseUrl}::${serviceKey}`;
  if (cachedAdminServiceClient && cachedAdminServiceKey === cacheKey) {
    return cachedAdminServiceClient;
  }

  cachedAdminServiceClient = createClient(supabaseUrl, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  cachedAdminServiceKey = cacheKey;

  return cachedAdminServiceClient;
}
