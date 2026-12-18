export default function AdminSectionLoading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل الصفحة">
      {/* Header skeleton */}
      <div className="bg-white border-b border-[#DCE1E8] px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3 animate-pulse motion-reduce:animate-none">
          <div className="space-y-2">
            <div className="h-6 w-52 rounded-sm bg-slate-200" />
            <div className="h-4 w-72 rounded-sm bg-slate-100" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block h-8 w-40 rounded-md bg-slate-100" />
            <div className="h-8 w-28 rounded-md bg-slate-100" />
          </div>
        </div>
      </div>

      {/* Content skeleton */}
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5 animate-pulse motion-reduce:animate-none">
        <div className="bg-white rounded-md border border-[#DCE1E8] p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="h-10 w-24 rounded-md bg-slate-100" />
            ))}
          </div>
          <div className="h-11 w-full rounded-md bg-slate-100" />
        </div>

        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 space-y-3">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="h-12 w-full rounded-sm bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
