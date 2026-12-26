export default function AdminSettingsLoading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل إعدادات الحساب">
      <div className="bg-white border-b border-[#DCE1E8] px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3 animate-pulse motion-reduce:animate-none">
          <div className="space-y-2">
            <div className="h-6 w-44 rounded-sm bg-slate-200" />
            <div className="h-4 w-72 rounded-sm bg-slate-100" />
          </div>
          <div className="h-8 w-32 rounded-md bg-slate-100" />
        </div>
      </div>

      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 animate-pulse motion-reduce:animate-none">
        <div className="h-36 rounded-md bg-white border border-[#DCE1E8]" />
        <div className="h-80 rounded-md bg-white border border-[#DCE1E8]" />
      </div>
    </div>
  );
}
