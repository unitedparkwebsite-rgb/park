import { Suspense } from "react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { SidebarNewRequestsBadge } from "@/components/admin/SidebarNewRequestsBadge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Enforces active admin session on all sub-routes (request-memoized via React.cache)
  const admin = await requireAdmin();

  return (
    <div className="min-h-dvh bg-[#F7F8FA] text-[#0F2036] flex flex-col lg:flex-row antialiased">
      <AdminSidebar
        admin={admin}
        requestsBadge={
          <Suspense fallback={null}>
            <SidebarNewRequestsBadge />
          </Suspense>
        }
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
