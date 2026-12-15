export default function DashboardLoading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل لوحة المؤشرات">
      {/* Header skeleton */}
      <div className="bg-white border-b border-[#DCE1E8] px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3 animate-pulse motion-reduce:animate-none">
          <div className="space-y-2">
            <div className="h-6 w-56 rounded-sm bg-slate-200" />
            <div className="h-4 w-72 rounded-sm bg-slate-100" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block h-8 w-44 rounded-md bg-slate-100" />
            <div className="h-8 w-28 rounded-md bg-slate-100" />
          </div>
        </div>
      </div>

      {/* Body skeleton */}
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-pulse motion-reduce:animate-none">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-white rounded-md border border-[#DCE1E8] p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 rounded-sm bg-slate-200" />
                <div className="h-10 w-10 rounded-full bg-slate-100" />
              </div>
              <div className="flex items-end justify-between">
                <div className="h-8 w-16 rounded-sm bg-slate-200" />
                <div className="h-8 w-24 rounded-sm bg-slate-100" />
              </div>
              <div className="h-3.5 w-32 rounded-sm bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-md border border-[#DCE1E8] p-5 space-y-4">
            <div className="h-5 w-40 rounded-sm bg-slate-200" />
            <div className="mx-auto h-44 w-44 rounded-full border-[14px] border-slate-100" />
            <div className="space-y-2.5 pt-2">
              <div className="h-4 w-full rounded-sm bg-slate-100" />
              <div className="h-4 w-full rounded-sm bg-slate-100" />
              <div className="h-4 w-full rounded-sm bg-slate-100" />
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-md border border-[#DCE1E8] p-5 space-y-4">
            <div className="h-5 w-44 rounded-sm bg-slate-200" />
            <div className="space-y-3 pt-2">
              {[0, 1, 2, 3, 4].map((row) => (
                <div key={row} className="h-12 w-full rounded-sm bg-slate-100" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
