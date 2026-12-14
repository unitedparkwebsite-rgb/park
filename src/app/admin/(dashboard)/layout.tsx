import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getDashboardStats } from "@/lib/supabase/admin-queries";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Enforces active admin session on all sub-routes
  const admin = await requireAdmin();

  // Fetch count of new requests for dynamic sidebar pill badge
  const stats = await getDashboardStats();

  return (
    <div className="min-h-dvh bg-[#F7F8FA] text-[#0F2036] flex flex-col lg:flex-row antialiased">
      <AdminSidebar admin={admin} newRequestsCount={stats.newCount} />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
