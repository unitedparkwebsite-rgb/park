"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { parseSafeApiResponse } from "@/lib/http/safe-response";
import { formatGregorianDateAr } from "@/components/admin/admin-formatters";

const MIGRATION_MSG = "هذه الميزة تحتاج تحديث قاعدة البيانات";

export function RequestArchivedBanner({
  requestId,
  archivedAt,
  userRole,
}: {
  requestId: string;
  archivedAt: string;
  userRole: "super_admin" | "admin" | "viewer";
}) {
  const router = useRouter();
  const isViewer = userRole === "viewer";
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleRestore() {
    if (loading || isViewer) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/admin/requests/${requestId}/archive`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: false }),
      });
      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setErrorMsg(
          parsed.data?.message ||
            `تعذر استعادة الطلب (HTTP ${parsed.status})`
        );
        setLoading(false);
        return;
      }

      setLoading(false);
      router.refresh();
    } catch {
      setErrorMsg("تعذر الاتصال بالخادم أثناء استعادة الطلب.");
      setLoading(false);
    }
  }

  return (
    <div
      role="status"
      className="rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3.5 text-amber-950 shadow-xs space-y-2"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
            <Archive className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-amber-950">
              هذا الطلب مؤرشف
            </p>
            <p className="text-xs text-amber-900 mt-0.5">
              تمت الأرشفة في{" "}
              <span className="font-medium">
                {formatGregorianDateAr(archivedAt, { includeTime: true })}
              </span>{" "}
              — لا يظهر هذا الطلب في القائمة النشطة أو أعداد لوحة المؤشرات.
            </p>
          </div>
        </div>

        {!isViewer && (
          <button
            type="button"
            onClick={handleRestore}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B385C] transition-colors duration-150 motion-reduce:transition-none shrink-0 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                <span>جاري الاستعادة...</span>
              </>
            ) : (
              <>
                <ArchiveRestore className="h-4 w-4" />
                <span>استعادة الطلب</span>
              </>
            )}
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}

export function RequestAdminActionsCard({
  requestId,
  requestNumber,
  archivedAt,
  archiveSupported,
  userRole,
}: {
  requestId: string;
  requestNumber: string;
  archivedAt: string | null;
  archiveSupported: boolean;
  userRole: "super_admin" | "admin" | "viewer";
}) {
  const router = useRouter();
  const isViewer = userRole === "viewer";
  const isSuperAdmin = userRole === "super_admin";
  const isArchived = Boolean(archivedAt);

  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");
  const [loadingAction, setLoadingAction] = useState<
    "archive" | "restore" | "delete" | null
  >(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape" || loadingAction) return;
      setArchiveModalOpen(false);
      setDeleteModalOpen(false);
    }
    if (archiveModalOpen || deleteModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [archiveModalOpen, deleteModalOpen, loadingAction]);

  async function handleArchiveToggle(nextArchived: boolean) {
    if (loadingAction || isViewer || !archiveSupported) return;
    setLoadingAction(nextArchived ? "archive" : "restore");
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/admin/requests/${requestId}/archive`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: nextArchived }),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setErrorMsg(
          parsed.data?.message ||
            `تعذر تحديث حالة الأرشفة (HTTP ${parsed.status})`
        );
        setLoadingAction(null);
        setArchiveModalOpen(false);
        return;
      }

      setArchiveModalOpen(false);
      setLoadingAction(null);
      setSuccessMsg(
        nextArchived
          ? "تمت أرشفة الطلب بنجاح."
          : "تمت استعادة الطلب إلى القائمة النشطة بنجاح."
      );
      router.refresh();
    } catch {
      setErrorMsg("تعذر الاتصال بالخادم أثناء تنفيذ العملية.");
      setLoadingAction(null);
      setArchiveModalOpen(false);
    }
  }

  const refMatches = confirmInput.trim() === requestNumber.trim();

  async function handlePermanentDelete(e: React.FormEvent) {
    e.preventDefault();
    if (
      loadingAction ||
      !isSuperAdmin ||
      !isArchived ||
      !archiveSupported ||
      !refMatches
    ) {
      return;
    }

    setLoadingAction("delete");
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/admin/requests/${requestId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmRequestNumber: confirmInput.trim() }),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setErrorMsg(
          parsed.data?.message ||
            `تعذر حذف الطلب نهائيًا (HTTP ${parsed.status})`
        );
        setLoadingAction(null);
        return;
      }

      setDeleteModalOpen(false);
      setLoadingAction(null);
      router.push("/admin/requests?archived=1");
      router.refresh();
    } catch {
      setErrorMsg("تعذر الاتصال بالخادم أثناء حذف الطلب.");
      setLoadingAction(null);
    }
  }

  return (
    <section
      aria-label="إجراءات إدارة الطلب"
      className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs space-y-4"
    >
      <div className="pb-3 border-b border-[#DCE1E8]/80">
        <h3 className="text-sm font-bold text-[#0F2036] flex items-center gap-2">
          <Archive className="h-4 w-4 text-[#244976]" />
          <span>إجراءات الطلب والأرشفة</span>
        </h3>
        <p className="text-xs text-slate-600 mt-0.5">
          نقل الطلب إلى الأرشيف أو استعادته مع توثيق كامل في سجل التدقيق
        </p>
      </div>

      {!archiveSupported ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-md border border-amber-300 bg-amber-50/90 px-3.5 py-3 text-xs text-amber-950"
        >
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{MIGRATION_MSG}</span>
        </div>
      ) : (
        <>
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

          {isViewer ? (
            <div className="p-3 rounded-md bg-[#F7F8FA] border border-[#DCE1E8] text-xs text-slate-600 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-slate-400 shrink-0" />
              <span>صلاحية المشاهدة (Viewer) لا تسمح بالأرشفة أو الحذف.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {!isArchived ? (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setArchiveModalOpen(true);
                  }}
                  disabled={loadingAction !== null}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold border border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036] hover:bg-[#EEF3F8] hover:border-[#244976]/40 transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50 cursor-pointer"
                >
                  <Archive className="h-4 w-4 text-[#244976]" />
                  <span>أرشفة الطلب</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleArchiveToggle(false)}
                  disabled={loadingAction !== null}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B385C] transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50 cursor-pointer"
                >
                  {loadingAction === "restore" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                      <span>جاري الاستعادة...</span>
                    </>
                  ) : (
                    <>
                      <ArchiveRestore className="h-4 w-4" />
                      <span>استعادة من الأرشيف</span>
                    </>
                  )}
                </button>
              )}

              {/* Permanent Deletion: Strictly visible ONLY for archived requests AND Super Admin */}
              {isArchived && isSuperAdmin && (
                <div className="pt-3 border-t border-rose-200/80 space-y-2.5">
                  <div className="flex items-start gap-2 text-xs text-rose-900 bg-rose-50/70 border border-rose-200 rounded-md p-3 leading-relaxed">
                    <ShieldAlert className="h-4 w-4 text-rose-700 shrink-0 mt-0.5" />
                    <span>
                      منطقة حساسة (Super Admin فقط): الحذف النهائي يزيل سجل الطلب
                      من قاعدة البيانات ولا يمكن التراجع عنه.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setConfirmInput("");
                      setErrorMsg(null);
                      setDeleteModalOpen(true);
                    }}
                    disabled={loadingAction !== null}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold bg-rose-700 text-white hover:bg-rose-800 transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>حذف الطلب نهائيًا</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Archive Confirmation Modal */}
      {archiveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/55 p-4"
          onClick={() => {
            if (!loadingAction) setArchiveModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="archive-modal-title"
            className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                  <Archive className="h-5 w-5" />
                </div>
                <div>
                  <h4
                    id="archive-modal-title"
                    className="text-sm font-bold text-[#0F2036]"
                  >
                    تأكيد أرشفة الطلب
                  </h4>
                  <p className="text-xs font-mono text-[#244976]" dir="ltr">
                    {requestNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="إغلاق"
                disabled={loadingAction !== null}
                onClick={() => setArchiveModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-[#F7F8FA] hover:text-[#0F2036]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              سيتم نقل هذا الطلب إلى تبويب «المؤرشفة» وإخفاؤه من القائمة النشطة
              ومن إحصائيات لوحة المؤشرات، مع الاحتفاظ بجميع بياناته ومرفقاته
              وإمكانية استعادته لاحقًا.
            </p>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={loadingAction !== null}
                onClick={() => setArchiveModalOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center px-4 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={loadingAction !== null}
                onClick={() => handleArchiveToggle(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#244976] hover:bg-[#1B385C] text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {loadingAction === "archive" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                    <span>جاري الأرشفة...</span>
                  </>
                ) : (
                  <span>تأكيد الأرشفة</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Delete Modal (Super Admin + Archived Only) */}
      {deleteModalOpen && isArchived && isSuperAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/60 p-4"
          onClick={() => {
            if (!loadingAction) setDeleteModalOpen(false);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            onSubmit={handlePermanentDelete}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-md border border-rose-300 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h4
                    id="delete-modal-title"
                    className="text-sm font-bold text-rose-950"
                  >
                    حذف نهائي لا رجعة فيه
                  </h4>
                  <p className="text-xs font-mono text-rose-700" dir="ltr">
                    {requestNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="إغلاق"
                disabled={loadingAction !== null}
                onClick={() => setDeleteModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-[#F7F8FA] hover:text-[#0F2036]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-md bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-950 leading-relaxed space-y-1.5">
              <p className="font-bold">تحذير: هذه العملية لا يمكن التراجع عنها.</p>
              <p>
                سيتم حذف سجل الطلب وملاحظاته وسجل حالاته من قاعدة البيانات بعد
                توثيق الحذف في سجل التدقيق العام (`admin_audit_log`). ملفات
                المرفقات في حاوية التخزين لا تُحذف تلقائيًا في هذه المرحلة.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirm-request-number"
                className="block text-xs font-semibold text-[#0F2036] mb-1.5"
              >
                لتأكيد الحذف النهائي، اكتب الرقم المرجعي للطلب حرفيًا:{" "}
                <strong className="font-mono text-rose-700" dir="ltr">
                  {requestNumber}
                </strong>
              </label>
              <input
                id="confirm-request-number"
                type="text"
                dir="ltr"
                autoComplete="off"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                disabled={loadingAction !== null}
                placeholder={requestNumber}
                className="w-full min-h-[44px] font-mono text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
              />
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-900 text-xs">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={loadingAction !== null}
                onClick={() => setDeleteModalOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center px-4 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={loadingAction !== null || !refMatches}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 rounded-md bg-rose-700 hover:bg-rose-800 text-xs font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {loadingAction === "delete" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                    <span>جاري الحذف النهائي...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    <span>تأكيد الحذف النهائي</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
