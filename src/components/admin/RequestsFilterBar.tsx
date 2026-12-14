"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, Filter, ArrowUpDown, X, Loader2 } from "lucide-react";

export function RequestsFilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentSearch = searchParams.get("search") || "";
  const currentStatus = searchParams.get("status") || "all";
  const currentCategory = searchParams.get("category") || "all";
  const currentSort = searchParams.get("sort") || "newest";

  const [searchTerm, setSearchTerm] = useState(currentSearch);

  function updateQuery(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1"); // Reset to page 1 on filter/search change

    for (const [key, value] of Object.entries(updates)) {
      if (!value || value === "all" || (key === "sort" && value === "newest")) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateQuery({ search: searchTerm.trim() || null });
  }

  function handleReset() {
    setSearchTerm("");
    startTransition(() => {
      router.push(pathname);
    });
  }

  const hasActiveFilters =
    Boolean(currentSearch) ||
    currentStatus !== "all" ||
    currentCategory !== "all" ||
    currentSort !== "newest";

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-xs">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Search input */}
        <form onSubmit={handleSearchSubmit} className="md:col-span-5 relative">
          <div className="relative">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              enterKeyHint="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="البحث برقم الطلب، اسم العميل، الشركة، البريد..."
              className="w-full min-h-[44px] text-base md:text-xs rounded-lg border border-slate-300 pr-9 pl-11 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#244976]/30 focus:border-[#244976]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  updateQuery({ search: null });
                }}
                className="inline-flex h-10 w-10 items-center justify-center absolute left-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </form>

        {/* Status filter */}
        <div className="md:col-span-2">
          <select
            value={currentStatus}
            onChange={(e) => updateQuery({ status: e.target.value })}
            className="w-full min-h-[44px] text-base md:text-xs rounded-lg border border-slate-300 px-3 py-2.5 text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#244976]/30 focus:border-[#244976] cursor-pointer"
          >
            <option value="all">جميع الحالات</option>
            <option value="new">جديد (New)</option>
            <option value="in_progress">قيد المعالجة (In Progress)</option>
            <option value="completed">مكتمل (Completed)</option>
          </select>
        </div>

        {/* Sector filter */}
        <div className="md:col-span-3">
          <select
            value={currentCategory}
            onChange={(e) => updateQuery({ category: e.target.value })}
            className="w-full min-h-[44px] text-base md:text-xs rounded-lg border border-slate-300 px-3 py-2.5 text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#244976]/30 focus:border-[#244976] cursor-pointer"
          >
            <option value="all">جميع القطاعات</option>
            <option value="park-pumps">01. بارك للمضخات</option>
            <option value="park-contracting">02. بارك للمقاولات</option>
            <option value="park-real-estate">03. بارك للعقار</option>
          </select>
        </div>

        {/* Sort + Actions */}
        <div className="md:col-span-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => updateQuery({ sort: currentSort === "newest" ? "oldest" : "newest" })}
            className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
            title="تبديل الترتيب الزمني"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
            <span>{currentSort === "newest" ? "الأحدث أولاً" : "الأقدم أولاً"}</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-1 px-2.5 py-2.5 rounded-lg text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 active:scale-[0.98] transition-all cursor-pointer"
              title="إعادة تعيين الفلاتر"
            >
              <X className="h-3.5 w-3.5" />
              <span>مسح</span>
            </button>
          )}

          {isPending && <Loader2 className="h-4 w-4 animate-spin text-[#244976]" />}
        </div>
      </div>
    </div>
  );
}
