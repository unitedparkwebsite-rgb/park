import { getNewRequestsCount } from "@/lib/supabase/admin-queries";

export async function SidebarNewRequestsBadge() {
  const count = await getNewRequestsCount();
  if (count <= 0) {
    return null;
  }

  return (
    <span className="inline-flex items-center justify-center min-w-[22px] px-1.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white tabular-nums">
      {count}
    </span>
  );
}
