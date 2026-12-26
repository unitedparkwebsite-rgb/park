export default function AdminAnalyticsLoading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل إحصاءات الزوار">
      <div className="bg-white border-b border-[#DCE1E8] px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3 animate-pulse motion-reduce:animate-none">
          <div className="space-y-2">
            <div className="h-6 w-44 rounded-sm bg-slate-200" />
            <div className="h-4 w-72 rounded-sm bg-slate-100" />
          </div>
          <div className="h-8 w-36 rounded-md bg-slate-100" />
        </div>
      </div>

      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-pulse motion-reduce:animate-none">
        <div className="h-14 rounded-md bg-white border border-[#DCE1E8]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-28 rounded-md bg-white border border-[#DCE1E8]"
            />
          ))}
        </div>
        <div className="h-72 rounded-md bg-white border border-[#DCE1E8]" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-48 rounded-md bg-white border border-[#DCE1E8]" />
          <div className="h-48 rounded-md bg-white border border-[#DCE1E8]" />
        </div>
      </div>
    </div>
  );
}
