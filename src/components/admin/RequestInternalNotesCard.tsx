"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  MessageSquarePlus,
  Send,
} from "lucide-react";
import { parseSafeApiResponse } from "@/lib/http/safe-response";
import {
  formatGregorianDateAr,
  formatNotesCountAr,
  formatRelativeTimeAr,
} from "@/components/admin/admin-formatters";
import type { RequestInternalNoteRecord } from "@/lib/supabase/admin-phase-b";

const MIGRATION_MSG = "هذه الميزة تحتاج تحديث قاعدة البيانات";
const MAX_NOTE_LENGTH = 2000;

export function RequestInternalNotesCard({
  requestId,
  initialNotes,
  notesSupported,
  userRole,
  referenceNow,
}: {
  requestId: string;
  initialNotes: RequestInternalNoteRecord[];
  notesSupported: boolean;
  userRole: "super_admin" | "admin" | "viewer";
  referenceNow: string;
}) {
  const router = useRouter();
  const isViewer = userRole === "viewer";
  const parsedRefMs = new Date(referenceNow).getTime();
  const referenceNowMs = Number.isNaN(parsedRefMs) ? Date.now() : parsedRefMs;

  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading || isViewer || !notesSupported) return;

    const trimmed = body.trim();
    if (!trimmed) {
      setErrorMsg("يرجى كتابة نص الملاحظة قبل الإرسال.");
      return;
    }

    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/admin/requests/${requestId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: trimmed }),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setErrorMsg(
          parsed.data?.message ||
            `تعذر حفظ الملاحظة الداخلية (HTTP ${parsed.status})`
        );
        setLoading(false);
        return;
      }

      setBody("");
      setSuccessMsg("تم حفظ الملاحظة الداخلية وتوثيقها في سجل التدقيق.");
      setLoading(false);
      router.refresh();

      setTimeout(() => {
        setSuccessMsg(null);
      }, 4000);
    } catch {
      setErrorMsg("تعذر الاتصال بالخادم أثناء حفظ الملاحظة الداخلية.");
      setLoading(false);
    }
  }

  return (
    <section
      aria-label="الملاحظات الداخلية"
      className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DCE1E8]/80">
        <div>
          <h3 className="text-sm font-bold text-[#0F2036] flex items-center gap-2">
            <MessageSquarePlus className="h-4 w-4 text-[#244976]" />
            <span>الملاحظات الداخلية</span>
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {formatNotesCountAr(initialNotes.length)}
          </p>
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EEF3F8] text-[#244976] border border-[#DCE1E8]">
          <Lock className="h-3.5 w-3.5 shrink-0" />
          <span>للمدراء فقط</span>
        </span>
      </div>

      <p className="text-xs text-slate-600 bg-[#F7F8FA] border border-[#DCE1E8] rounded-md px-3 py-2 leading-relaxed">
        هذه الملاحظات مخصصة لفريق الإدارة داخليًا ولا تظهر للعميل أو في رسائل
        البريد الإلكتروني.
      </p>

      {!notesSupported ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-md border border-amber-300 bg-amber-50/90 px-3.5 py-3 text-xs text-amber-950"
        >
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{MIGRATION_MSG}</span>
        </div>
      ) : (
        <>
          {!isViewer ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="internal-note-body"
                    className="text-xs font-semibold text-[#0F2036]"
                  >
                    إضافة ملاحظة جديدة
                  </label>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      body.length > MAX_NOTE_LENGTH - 100
                        ? "text-amber-700 font-semibold"
                        : "text-slate-500"
                    }`}
                    dir="ltr"
                  >
                    {body.length} / {MAX_NOTE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="internal-note-body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={3}
                  maxLength={MAX_NOTE_LENGTH}
                  disabled={loading}
                  placeholder="أضف متابعة فنية، تفاصيل تواصل هاتفي، أو ملاحظات تسعير للفريق..."
                  className="w-full text-base md:text-xs rounded-md border border-[#DCE1E8] bg-white px-3 py-2.5 text-[#0F2036] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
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

              <button
                type="submit"
                disabled={loading || !body.trim()}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B385C] transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                    <span>جاري حفظ الملاحظة...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>إضافة ملاحظة داخلية</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="p-3 rounded-md bg-[#F7F8FA] border border-[#DCE1E8] text-xs text-slate-600 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-slate-400 shrink-0" />
              <span>صلاحية المشاهدة (Viewer) تسمح بقراءة الملاحظات فقط.</span>
            </div>
          )}

          {/* Notes List (Newest First) */}
          <div className="pt-2 border-t border-[#DCE1E8]/80 space-y-3">
            {initialNotes.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">
                لا توجد ملاحظات داخلية مسجلة لهذا الطلب بعد.
              </p>
            ) : (
              initialNotes.map((note) => {
                const relative = formatRelativeTimeAr(
                  note.created_at,
                  referenceNowMs
                );
                const fullDate = formatGregorianDateAr(note.created_at, {
                  includeTime: true,
                });
                return (
                  <article
                    key={note.id}
                    className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA]/80 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className="font-mono font-semibold text-[#244976] truncate"
                        dir="ltr"
                      >
                        {note.author_email}
                      </span>
                      <span className="text-xs text-slate-500" title={fullDate}>
                        {relative}
                      </span>
                    </div>
                    <p className="text-xs text-[#0F2036] whitespace-pre-wrap leading-relaxed">
                      {note.body}
                    </p>
                  </article>
                );
              })
            )}
          </div>
        </>
      )}
    </section>
  );
}
