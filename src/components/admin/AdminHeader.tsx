import { AdminUser } from "@/lib/supabase/admin-auth";
import { ShieldCheck, Database, Calendar } from "lucide-react";

export function AdminHeader({
  title,
  subtitle,
  admin,
  actions,
}: {
  title: string;
  subtitle?: string;
  admin: AdminUser;
  actions?: React.ReactNode;
}) {
  const currentDate = new Date().toLocaleDateString("ar-SA", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{currentDate}</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-mono text-emerald-700">
            <Database className="h-3.5 w-3.5 text-emerald-600" />
            <span>cxnliixmojcbvnmfzpwz</span>
          </div>

          {actions}
        </div>
      </div>
    </header>
  );
}
