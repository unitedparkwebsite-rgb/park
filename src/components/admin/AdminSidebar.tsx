"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Inbox,
  BarChart3,
  FileEdit,
  KeyRound,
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
  requestsBadge,
}: {
  admin: AdminUser;
  newRequestsCount?: number;
  requestsBadge?: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const navItems = [
    {
      href: "/admin/dashboard",
      label: "لوحة المؤشرات",
      icon: LayoutDashboard,
      badge: null as number | null,
    },
    {
      href: "/admin/requests",
      label: "طلبات الخدمات",
      icon: Inbox,
      badge: newRequestsCount > 0 ? newRequestsCount : null,
    },
    {
      href: "/admin/analytics",
      label: "إحصاءات الزوار",
      icon: BarChart3,
      badge: null as number | null,
    },
    {
      href: "/admin/content",
      label: "المحتوى",
      icon: FileEdit,
      badge: null as number | null,
    },
    {
      href: "/admin/settings",
      label: "إعدادات الحساب",
      icon: KeyRound,
      badge: null as number | null,
    },
  ];

  const roleLabel =
    admin.role === "super_admin"
      ? "Super"
      : admin.role === "viewer"
        ? "Viewer"
        : "Admin";

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F2036] text-white select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-[#244976] border border-white/20 flex items-center justify-center font-serif text-white font-black text-base shadow-inner shrink-0">
            UP
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white truncate">
              مجموعة بارك المتحدة
            </h1>
            <p className="text-xs font-mono text-slate-300 tracking-wider uppercase">
              Admin Portal
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="التنقل الإداري"
        className="flex-1 py-5 px-3 space-y-1.5 overflow-y-auto overscroll-contain"
      >
        <p className="px-3 pb-2 text-xs font-semibold text-slate-300">
          الإدارة الرئيسية
        </p>

        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex min-h-[44px] items-center justify-between px-3.5 py-2.5 rounded-md text-xs transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isActive
                  ? "bg-[#244976] border-s-[3px] border-sky-300 text-white font-semibold shadow-xs"
                  : "text-slate-200 hover:bg-white/10 hover:text-white font-medium border-s-[3px] border-transparent"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-white" : "text-slate-300"
                  }`}
                />
                <span>{item.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {item.href === "/admin/requests" && requestsBadge !== undefined
                  ? requestsBadge
                  : item.badge !== null && (
                      <span className="inline-flex items-center justify-center min-w-[22px] px-1.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white tabular-nums">
                        {item.badge}
                      </span>
                    )}
                <ChevronLeft className="h-3.5 w-3.5 opacity-60" />
              </div>
            </Link>
          );
        })}

        <div className="pt-6 pb-2 px-3">
          <p className="text-xs font-semibold text-slate-300">روابط سريعة</p>
        </div>

        <a
          href="/ar"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] items-center justify-between px-3.5 py-2.5 rounded-md text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <div className="flex items-center gap-3">
            <ExternalLink className="h-4 w-4 text-slate-300 shrink-0" />
            <span>عرض موقع الشركة العام</span>
          </div>
        </a>
      </nav>

      {/* Admin User Profile & Sign Out */}
      <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] border-t border-white/10 bg-[#0B1829]/80">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-8 w-8 rounded-full bg-[#244976] flex items-center justify-center text-white text-xs font-bold border border-white/20 shrink-0">
            {admin.full_name ? admin.full_name.charAt(0) : "م"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {admin.full_name}
            </p>
            <p className="text-xs text-slate-300 truncate font-mono" dir="ltr">
              {admin.email}
            </p>
          </div>
          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-950 text-emerald-200 border border-emerald-700/60 shrink-0">
            {roleLabel}
          </span>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse motion-reduce:animate-none shrink-0"
            />
            <span>النظام متصل</span>
          </div>
          <AdminLogoutButton />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile & tablet top bar */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between bg-[#0F2036] px-4 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-3 text-white border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-md bg-[#244976] border border-white/20 flex items-center justify-center font-bold text-xs shrink-0">
            UP
          </div>
          <span className="text-xs font-bold truncate">
            لوحة تحكم بارك المتحدة
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="القائمة"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-white/10 text-white transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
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
            role="dialog"
            aria-modal="true"
            aria-label="قائمة لوحة التحكم"
            className="fixed inset-y-0 right-0 h-dvh w-72 max-w-[85vw] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Desktop static sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-l border-[#DCE1E8] shadow-xs h-dvh sticky top-0">
        {sidebarContent}
      </aside>
    </>
  );
}
