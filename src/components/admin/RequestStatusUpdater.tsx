"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { parseSafeApiResponse } from "@/lib/http/safe-response";

interface Props {
  requestId: string;
  initialStatus: "new" | "in_progress" | "completed";
  userRole?: "super_admin" | "admin" | "viewer";
}

export function RequestStatusUpdater({ requestId, initialStatus, userRole }: Props) {
  const isViewer = userRole === "viewer";
  const [currentStatus, setCurrentStatus] = useState(initialStatus);
  const [selectedStatus, setSelectedStatus] = useState<"new" | "in_progress" | "completed">(initialStatus);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    if (selectedStatus === currentStatus && !notes.trim()) {
      return;
    }

    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/admin/requests/${requestId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: selectedStatus,
          notes: notes.trim() || undefined,
        }),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setErrorMsg(
          parsed.data?.message ||
            `فشل في تحديث حالة الطلب (HTTP ${parsed.status})`
        );
        setLoading(false);
        return;
      }

      setCurrentStatus(selectedStatus);
      setSuccessMsg("تم تحديث حالة الطلب وتسجيل العملية في سجل التدقيق بنجاح.");
      setNotes("");
      setLoading(false);
      router.refresh();

      setTimeout(() => {
        setSuccessMsg(null);
      }, 4000);
    } catch (err) {
      console.error("Status update error:", err);
      setErrorMsg("حدث خطأ في الاتصال بالسيرفر");
      setLoading(false);
    }
  }

  const statusOptions = [
    {
      value: "new" as const,
      label: "جديد (New)",
      description: "طلب وارد بانتظار المراجعة والتوزيع الأولي",
      activeBg: "bg-emerald-50 border-emerald-300 text-emerald-800",
      dot: "bg-emerald-500",
    },
    {
      value: "in_progress" as const,
      label: "قيد المعالجة (In Progress)",
      description: "جاري إعداد العرض الفني والتواصل مع العميل",
      activeBg: "bg-amber-50 border-amber-300 text-amber-800",
      dot: "bg-amber-500",
    },
    {
      value: "completed" as const,
      label: "مكتمل (Completed)",
      description: "تم تقديم الخدمة أو إتمام عرض السعر المعتمد",
      activeBg: "bg-blue-50 border-blue-300 text-blue-800",
      dot: "bg-blue-600",
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">تحديث حالة الطلب</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            تغيير الحالة يوثّق تلقائيًا مع هوية المسؤول وتاريخ التعديل
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isViewer && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
              مشاهدة فقط (Viewer)
            </span>
          )}
          <span className="text-xs text-slate-400">الحالة الحالية:</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            {currentStatus === "new" && "جديد"}
            {currentStatus === "in_progress" && "قيد المعالجة"}
            {currentStatus === "completed" && "مكتمل"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        {statusOptions.map((opt) => {
          const isSelected = selectedStatus === opt.value;
          return (
            <label
              key={opt.value}
              className={`relative flex flex-col p-4 rounded-lg border-2 cursor-pointer transition-all duration-150 ${
                isSelected
                  ? `${opt.activeBg} shadow-xs`
                  : "border-slate-200 hover:border-slate-300 bg-white"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="flex items-center gap-2 text-sm font-bold">
                  <span className={`h-2.5 w-2.5 rounded-full ${opt.dot}`} />
                  {opt.label}
                </span>
                <input
                  type="radio"
                  name="status"
                  value={opt.value}
                  checked={isSelected}
                  onChange={() => setSelectedStatus(opt.value)}
                  className="sr-only"
                />
                {isSelected && <CheckCircle2 className="h-4 w-4 shrink-0 text-current" />}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{opt.description}</p>
            </label>
          );
        })}
      </div>

      <div className="mb-5">
        <label htmlFor="notes" className="block text-xs font-medium text-slate-700 mb-1.5">
          ملاحظة التحديث (اختياري — تحفظ في سجل التدقيق الإداري)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="مثال: تم إرسال المواصفات الفنية والتسعيرة عبر البريد الإلكتروني..."
          rows={2}
          maxLength={500}
          className="w-full text-base md:text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#244976]/30 focus:border-[#244976]"
        />
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs mb-4">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs mb-4">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isViewer && (
        <div className="p-3 mb-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-slate-400 shrink-0" />
          <span>حسابك بصلاحية مشاهد فقط (Viewer) ولا يملك إذن تعديل حالة الطلبات.</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isViewer || loading || (selectedStatus === currentStatus && !notes.trim())}
          className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B3556] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>جاري الحفظ في قاعدة البيانات...</span>
            </>
          ) : (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>حفظ وتحديث الحالة</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
