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
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#DCE1E8]/80">
        <div>
          <h3 className="text-sm font-bold text-[#0F2036]">تحديث حالة الطلب</h3>
          <p className="text-xs text-slate-600 mt-0.5">
            يوثّق التعديل تلقائيًا في سجل التدقيق
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {isViewer && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-[#DCE1E8]">
              مشاهدة فقط
            </span>
          )}
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EEF3F8] text-[#244976] border border-[#DCE1E8]">
            {currentStatus === "new" && "جديد"}
            {currentStatus === "in_progress" && "قيد المعالجة"}
            {currentStatus === "completed" && "مكتمل"}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {statusOptions.map((opt) => {
          const isSelected = selectedStatus === opt.value;
          return (
            <label
              key={opt.value}
              className={`relative flex flex-col p-3.5 rounded-md border cursor-pointer transition-colors duration-150 motion-reduce:transition-none ${
                isSelected
                  ? `${opt.activeBg} shadow-xs`
                  : "border-[#DCE1E8] hover:border-[#244976]/40 bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="flex items-center gap-2 text-xs font-bold">
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${opt.dot}`} />
                  <span>{opt.label}</span>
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
              <p className="text-xs text-slate-600 leading-relaxed">{opt.description}</p>
            </label>
          );
        })}
      </div>

      <div>
        <label htmlFor="notes" className="block text-xs font-semibold text-[#0F2036] mb-1.5">
          ملاحظة التحديث (اختياري)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="مثال: تم إرسال المواصفات الفنية والتسعيرة عبر البريد الإلكتروني..."
          rows={2}
          maxLength={500}
          className="w-full text-base md:text-xs rounded-md border border-[#DCE1E8] bg-white px-3 py-2.5 text-[#0F2036] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976]"
        />
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-900 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isViewer && (
        <div className="p-3 rounded-md bg-[#F7F8FA] border border-[#DCE1E8] text-xs text-slate-600 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-slate-400 shrink-0" />
          <span>حسابك بصلاحية مشاهد فقط (Viewer) ولا يملك إذن تعديل حالة الطلبات.</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isViewer || loading || (selectedStatus === currentStatus && !notes.trim())}
        className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-2.5 rounded-md text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B385C] transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed shadow-xs cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
            <span>جاري الحفظ في قاعدة البيانات...</span>
          </>
        ) : (
          <>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>حفظ وتحديث الحالة</span>
          </>
        )}
      </button>
    </form>
  );
}
