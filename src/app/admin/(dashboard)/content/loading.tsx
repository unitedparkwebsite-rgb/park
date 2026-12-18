export default function AdminContentLoading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل إدارة المحتوى">
      {/* Header skeleton */}
      <div className="bg-white border-b border-[#DCE1E8] px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3 animate-pulse motion-reduce:animate-none">
          <div className="space-y-2">
            <div className="h-6 w-48 rounded-sm bg-slate-200" />
            <div className="h-4 w-80 rounded-sm bg-slate-100" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block h-8 w-40 rounded-md bg-slate-100" />
            <div className="h-8 w-28 rounded-md bg-slate-100" />
            <div className="h-11 w-28 rounded-md bg-slate-100" />
          </div>
        </div>
      </div>

      {/* 5 Cards grid skeleton */}
      <div className="p-4 sm:p-6 max-w-7xl mx-auto animate-pulse motion-reduce:animate-none">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="bg-white rounded-md border border-[#DCE1E8] p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-full bg-slate-100" />
                <div className="h-6 w-16 rounded-full bg-slate-100" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-32 rounded-sm bg-slate-200" />
                <div className="h-3.5 w-full rounded-sm bg-slate-100" />
                <div className="h-3.5 w-4/5 rounded-sm bg-slate-100" />
              </div>
              <div className="pt-3 border-t border-[#DCE1E8]/80 space-y-2">
                <div className="h-3.5 w-full rounded-sm bg-slate-100" />
                <div className="h-3.5 w-full rounded-sm bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
