"use client";

import Link from "next/navigation";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Inbox,
  ShieldCheck,
  Menu,
  X,
  ExternalLink,
  ChevronLeft,
} from "lucide-react";
import { AdminLogoutButton } from "./AdminLogoutButton";
import { AdminUser } from "@/lib/supabase/admin-auth";

export function AdminSidebar({
  admin,
  newRequestsCount = 0,
}: {
  admin: AdminUser;
  newRequestsCount?: number;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      href: "/admin/dashboard",
      label: "لوحة المؤشرات",
      labelEn: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      href: "/admin/requests",
      label: "طلبات الخدمات",
      labelEn: "Service Requests",
      icon: Inbox,
      badge: newRequestsCount > 0 ? newRequestsCount : null,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F2036] text-white select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[#244976] to-[#12253E] border border-white/15 flex items-center justify-center font-serif text-white font-black text-lg shadow-inner">
            UP
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight text-white truncate">
              مجموعة بارك المتحدة
            </h1>
            <p className="text-[11px] font-mono text-slate-400 tracking-wider uppercase">
              Admin Portal
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-5 px-3 space-y-1.5 overflow-y-auto overscroll-contain">
        <p className="px-3 pb-2 text-[10px] font-semibold text-slate-400 tracking-wider uppercase font-mono">
          الإدارة الرئيسية
        </p>

        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex min-h-[44px] items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                isActive
                  ? "bg-[#244976] text-white shadow-sm font-semibold"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {item.badge !== null && (
                  <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white">
                    {item.badge}
                  </span>
                )}
                <ChevronLeft className="h-3 w-3 opacity-40" />
              </div>
            </a>
          );
        })}

        <div className="pt-6 pb-2 px-3">
          <p className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase font-mono">
            روابط سريعة
          </p>
        </div>

        <a
          href="/ar"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] items-center justify-between px-3.5 py-2 rounded-lg text-xs text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
        >
          <div className="flex items-center gap-3">
            <ExternalLink className="h-4 w-4 text-slate-500" />
            <span>عرض موقع الشركة العام</span>
          </div>
        </a>
      </div>

      {/* Admin User Profile & Sign Out */}
      <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] border-t border-white/10 bg-[#0B1829]/70">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-8 w-8 rounded-full bg-[#244976] flex items-center justify-center text-white text-xs font-bold border border-white/20">
            {admin.full_name ? admin.full_name.charAt(0) : "A"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{admin.full_name}</p>
            <p className="text-[11px] text-slate-400 truncate font-mono">{admin.email}</p>
          </div>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-800/40">
            {admin.role === "super_admin" ? "Super" : "Admin"}
          </span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>قاعدة البيانات متصلة</span>
          </div>
          <AdminLogoutButton />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar toggle */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between bg-[#0F2036] px-4 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-3 text-white border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded bg-[#244976] flex items-center justify-center font-bold text-xs">
            UP
          </div>
          <span className="text-xs font-bold">لوحة تحكم بارك المتحدة</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-white/10 text-white"
          aria-label="القائمة"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="fixed inset-y-0 right-0 h-dvh w-72 max-w-[85vw] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Desktop static sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-l border-slate-200 shadow-xs h-dvh sticky top-0">
        {sidebarContent}
      </aside>
    </>
  );
}
