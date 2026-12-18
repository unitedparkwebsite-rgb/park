import { cache } from "react";
import { redirect } from "next/navigation";
import { createServerClientSSR, createAdminServiceClient } from "@/lib/supabase/server-ssr";

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: "super_admin" | "admin" | "viewer";
  is_active: boolean;
  created_at: string;
}

const getAuthenticatedAdminCached = cache(async (): Promise<AdminUser | null> => {
  try {
    const supabase = await createServerClientSSR();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return null;
    }

    // Verify admin role in admin_users using service client to prevent client tampering
    const adminService = createAdminServiceClient();
    const { data: adminRecord, error: adminError } = await adminService
      .from("admin_users")
      .select("id, email, full_name, role, is_active, created_at")
      .eq("id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (adminError || !adminRecord) {
      return null;
    }

    return adminRecord as AdminUser;
  } catch (err) {
    console.error("[AdminAuth] Verification error:", err);
    return null;
  }
});

/**
 * Validates the current session and checks whether the authenticated user
 * is an authorized, active administrator in public.admin_users.
 * Memoized per request via React.cache to avoid duplicate Supabase network calls.
 */
export async function getAuthenticatedAdmin(): Promise<AdminUser | null> {
  return getAuthenticatedAdminCached();
}

/**
 * Route protection guard for server components and actions.
 * Redirects unauthorized visitors directly to /admin/login.
 */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}
