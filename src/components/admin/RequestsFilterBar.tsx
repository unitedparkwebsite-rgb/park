"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, ArrowUpDown, X, Loader2, Archive } from "lucide-react";
import type { RequestsTabCounts } from "@/lib/supabase/admin-phase-b";

export function RequestsFilterBar({
  counts,
}: {
  counts?: RequestsTabCounts;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentSearch = searchParams.get("search") || "";
  const currentArchived = searchParams.get("archived") === "1";
  const currentStatus = currentArchived
    ? "all"
    : searchParams.get("status") || "all";
  const currentCategory = searchParams.get("category") || "all";
  const currentSort = searchParams.get("sort") || "newest";

  const [searchTerm, setSearchTerm] = useState(currentSearch);

  useEffect(() => {
    setSearchTerm(currentSearch);
  }, [currentSearch]);

  function updateQuery(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");

    for (const [key, value] of Object.entries(updates)) {
      if (
        !value ||
        value === "all" ||
        (key === "sort" && value === "newest")
      ) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    startTransition(() => {
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    });
  }

  function selectQuickChip(
    chipId: "all" | "new" | "in_progress" | "completed" | "archived"
  ) {
    if (chipId === "archived") {
      updateQuery({ archived: "1", status: null });
      return;
    }
    if (chipId === "all") {
      updateQuery({ archived: null, status: null });
      return;
    }
    updateQuery({ archived: null, status: chipId });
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
    currentArchived ||
    currentStatus !== "all" ||
    currentCategory !== "all" ||
    currentSort !== "newest";

  const chips: Array<{
    id: "all" | "new" | "in_progress" | "completed" | "archived";
    label: string;
    count: number | null;
    active: boolean;
    isArchivedChip?: boolean;
  }> = [
    {
      id: "all",
      label: "الكل",
      count: counts ? counts.all : null,
      active: !currentArchived && currentStatus === "all",
    },
    {
      id: "new",
      label: "جديد",
      count: counts ? counts.newCount : null,
      active: !currentArchived && currentStatus === "new",
    },
    {
      id: "in_progress",
      label: "قيد المعالجة",
      count: counts ? counts.inProgressCount : null,
      active: !currentArchived && currentStatus === "in_progress",
    },
    {
      id: "completed",
      label: "مكتمل",
      count: counts ? counts.completedCount : null,
      active: !currentArchived && currentStatus === "completed",
    },
    {
      id: "archived",
      label: "المؤرشفة",
      count: counts ? (counts.archiveSupported ? counts.archivedCount : null) : null,
      active: currentArchived,
      isArchivedChip: true,
    },
  ];

  return (
    <div className="bg-white rounded-md border border-[#DCE1E8] p-4 sm:p-5 mb-6 shadow-xs space-y-4">
      {/* Quick Status & Archive Chips */}
      <div
        role="tablist"
        aria-label="تصفية سريعة لحالة الطلبات"
        className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#DCE1E8]/80"
      >
        {chips.map((chip) => {
          return (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={chip.active}
              onClick={() => selectQuickChip(chip.id)}
              className={`inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] ${
                chip.active
                  ? chip.isArchivedChip
                    ? "bg-[#0F2036] text-white border-[#0F2036] shadow-xs"
                    : "bg-[#244976] text-white border-[#244976] shadow-xs"
                  : "bg-[#F7F8FA] text-[#0F2036] border-[#DCE1E8] hover:border-[#244976]/40 hover:bg-[#EEF3F8]"
              }`}
            >
              {chip.isArchivedChip && <Archive className="h-3.5 w-3.5 shrink-0" />}
              <span>{chip.label}</span>
              {chip.count !== null && (
                <span
                  className={`inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-xs font-mono font-bold tabular-nums ${
                    chip.active
                      ? "bg-white/20 text-white"
                      : "bg-white text-[#0F2036] border border-[#DCE1E8]"
                  }`}
                >
                  {chip.count}
                </span>
              )}
            </button>
          );
        })}

        {isPending && (
          <span className="inline-flex items-center gap-1.5 text-xs text-[#244976] ms-auto">
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
            <span>جاري التحديث...</span>
          </span>
        )}
      </div>

      {/* Search & Dropdown Filters */}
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
              className="w-full min-h-[44px] text-base md:text-xs rounded-md border border-[#DCE1E8] bg-white pr-10 pl-11 py-2.5 text-[#0F2036] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976]"
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="مسح نص البحث"
                onClick={() => {
                  setSearchTerm("");
                  updateQuery({ search: null });
                }}
                className="inline-flex h-10 w-10 items-center justify-center absolute left-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0F2036]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>

        {/* Status filter */}
        <div className="md:col-span-2">
          <select
            aria-label="تصفية حسب الحالة"
            value={currentArchived ? "all" : currentStatus}
            onChange={(e) =>
              updateQuery({ archived: null, status: e.target.value })
            }
            disabled={currentArchived}
            className="w-full min-h-[44px] text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2.5 text-[#0F2036] bg-white focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] cursor-pointer disabled:bg-[#F7F8FA] disabled:text-slate-500 disabled:cursor-not-allowed"
          >
            <option value="all">جميع الحالات</option>
            <option value="new">جديد</option>
            <option value="in_progress">قيد المعالجة</option>
            <option value="completed">مكتمل</option>
          </select>
        </div>

        {/* Sector filter */}
        <div className="md:col-span-3">
          <select
            aria-label="تصفية حسب القطاع"
            value={currentCategory}
            onChange={(e) => updateQuery({ category: e.target.value })}
            className="w-full min-h-[44px] text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2.5 text-[#0F2036] bg-white focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] cursor-pointer"
          >
            <option value="all">جميع القطاعات</option>
            <option value="park-pumps">01. بارك للمضخات</option>
            <option value="park-contracting">02. بارك للمقاولات</option>
            <option value="park-real-estate">03. بارك للعقار</option>
          </select>
        </div>

        {/* Sort + Reset */}
        <div className="md:col-span-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() =>
              updateQuery({
                sort: currentSort === "newest" ? "oldest" : "newest",
              })
            }
            className="inline-flex min-h-[44px] flex-1 md:flex-initial items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[#DCE1E8] text-xs font-semibold text-[#0F2036] bg-white hover:bg-[#F7F8FA] hover:border-[#244976]/40 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
            title="تبديل الترتيب الزمني"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#244976]" />
            <span>{currentSort === "newest" ? "الأحدث" : "الأقدم"}</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center justify-center gap-1 px-3 py-2 rounded-md border border-rose-200 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
              title="إعادة تعيين الفلاتر"
            >
              <X className="h-3.5 w-3.5" />
              <span>مسح</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
