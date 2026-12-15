import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  FileCheck,
  FileText,
  History,
  Mail,
  MapPin,
  Phone,
  Shield,
  User,
} from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getRequestDetail } from "@/lib/supabase/admin-queries";
import { UuidSchema } from "@/lib/validations/service-request";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { CopyButton } from "@/components/admin/CopyButton";
import { AttachmentDownloadButton } from "@/components/admin/AttachmentDownloadButton";
import { RequestStatusUpdater } from "@/components/admin/RequestStatusUpdater";
import { RequestInternalNotesCard } from "@/components/admin/RequestInternalNotesCard";
import {
  RequestAdminActionsCard,
  RequestArchivedBanner,
} from "@/components/admin/RequestAdminActionsCard";
import {
  SECTOR_DESCRIPTIONS,
  SECTOR_META,
  STATUS_META,
  formatAttachmentsCountAr,
  formatGregorianDateAr,
  formatRelativeTimeAr,
  getCustomerInitial,
} from "@/components/admin/admin-formatters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تفاصيل الطلب | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;
  if (!UuidSchema.safeParse(id).success) {
    notFound();
  }

  const data = await getRequestDetail(id);
  if (!data) {
    notFound();
  }

  const {
    request,
    attachments,
    auditLogs,
    internalNotes,
    notesSupported,
    archiveSupported,
  } = data;

  const referenceNow = new Date().toISOString();
  const referenceNowMs = new Date(referenceNow).getTime();

  const sectorMeta = SECTOR_META[request.service_category] || {
    ar: request.service_category,
    dotClass: "bg-slate-400",
    colorHex: "#94A3B8",
  };
  const sectorDesc = SECTOR_DESCRIPTIONS[request.service_category] || "";
  const statusMeta = STATUS_META[request.status] || {
    ar: request.status,
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-500",
  };

  const formattedDateTime = formatGregorianDateAr(request.created_at, {
    includeTime: true,
  });
  const relativeCreated = formatRelativeTimeAr(
    request.created_at,
    referenceNowMs
  );
  const customerInitial = getCustomerInitial(request.customer_name);

  return (
    <div>
      <AdminHeader
        title={`الطلب: ${request.request_number}`}
        subtitle={`استُلم ${relativeCreated} · ${formattedDateTime}`}
        admin={admin}
        actions={
          <Link
            href={
              request.archived_at
                ? "/admin/requests?archived=1"
                : "/admin/requests"
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] transition-colors shadow-xs"
          >
            <ArrowRight className="h-4 w-4 text-[#244976]" />
            <span>
              {request.archived_at
                ? "العودة إلى المؤرشفة"
                : "العودة لقائمة الطلبات"}
            </span>
          </Link>
        }
      />

      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        {/* Visible Banner When Archived */}
        {request.archived_at && (
          <RequestArchivedBanner
            requestId={request.id}
            archivedAt={request.archived_at}
            userRole={admin.role}
          />
        )}

        {/* Top Summary Strip */}
        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-11 w-11 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] flex items-center justify-center font-bold text-sm shrink-0">
              {customerInitial}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  dir="ltr"
                  className="font-mono text-base font-bold text-[#0F2036]"
                >
                  {request.request_number}
                </span>
                <CopyButton text={request.request_number} label="نسخ الرقم" />
              </div>
              <p className="text-xs text-slate-600 mt-1" title={formattedDateTime}>
                تاريخ التسجيل: {formattedDateTime} ({relativeCreated})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#F7F8FA] border border-[#DCE1E8] text-[#0F2036]">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full shrink-0 ${sectorMeta.dotClass}`}
              />
              <span>{sectorMeta.ar}</span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusMeta.badgeClass}`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full shrink-0 ${statusMeta.dotClass}`}
              />
              <span>{statusMeta.ar}</span>
            </span>
          </div>
        </div>

        {/* Two-Column Layout on Desktop, Single Column on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Column: Customer Info, Details, Attachments */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            {/* Customer Details & Contact */}
            <section className="bg-white rounded-md border border-[#DCE1E8] p-5 sm:p-6 shadow-xs">
              <h2 className="text-sm font-bold text-[#0F2036] pb-3 border-b border-[#DCE1E8]/80 mb-5 flex items-center gap-2">
                <User className="h-4 w-4 text-[#244976]" />
                <span>بيانات العميل والتواصل</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">
                    اسم العميل
                  </p>
                  <p className="text-sm font-bold text-[#0F2036]">
                    {request.customer_name}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">
                    الشركة أو المؤسسة
                  </p>
                  <p className="text-sm font-semibold text-[#0F2036] flex items-center gap-1.5">
                    {request.company_name ? (
                      <>
                        <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>{request.company_name}</span>
                      </>
                    ) : (
                      <span className="text-slate-500">— (فردي / غير محدد)</span>
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1.5">
                    البريد الإلكتروني
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`mailto:${request.email}`}
                      dir="ltr"
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-mono font-semibold text-[#244976] hover:underline break-all"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span>{request.email}</span>
                    </a>
                    <CopyButton text={request.email} />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1.5">
                    رقم الجوال
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`tel:${request.phone}`}
                      dir="ltr"
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-mono font-semibold text-[#0F2036] hover:text-[#244976]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#244976] shrink-0" />
                      <span>{request.phone}</span>
                    </a>
                    <CopyButton text={request.phone} />
                  </div>
                </div>

                {request.city && (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold text-slate-500 mb-1">
                      المدينة / موقع المشروع
                    </p>
                    <p className="text-xs font-semibold text-[#0F2036] flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#244976] shrink-0" />
                      <span>{request.city}</span>
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Request Details & Message */}
            <section className="bg-white rounded-md border border-[#DCE1E8] p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DCE1E8]/80">
                <h2 className="text-sm font-bold text-[#0F2036] flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#244976]" />
                  <span>تفاصيل وموضوع الطلب</span>
                </h2>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#F7F8FA] border border-[#DCE1E8] text-[#0F2036]">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full shrink-0 ${sectorMeta.dotClass}`}
                  />
                  <span>{sectorMeta.ar}</span>
                </span>
              </div>

              {sectorDesc && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">
                    نطاق القطاع
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {sectorDesc}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-1.5">
                  نص الرسالة والمواصفات المطلوبة
                </p>
                <div className="p-4 rounded-md bg-[#F7F8FA] border border-[#DCE1E8] text-xs sm:text-sm text-[#0F2036] leading-relaxed whitespace-pre-wrap">
                  {request.message}
                </div>
              </div>
            </section>

            {/* Attachments (Preserves Signed URL Download Flow) */}
            <section className="bg-white rounded-md border border-[#DCE1E8] p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DCE1E8]/80 mb-4">
                <h2 className="text-sm font-bold text-[#0F2036] flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-[#244976]" />
                  <span>المرفقات الهندسية</span>
                </h2>
                <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EEF3F8] text-[#244976] border border-[#DCE1E8]">
                  {formatAttachmentsCountAr(attachments.length)}
                </span>
              </div>

              {attachments.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">
                  لا توجد ملفات مرفقة مع هذا الطلب.
                </div>
              ) : (
                <div className="space-y-3">
                  {attachments.map((att) => (
                    <AttachmentDownloadButton
                      key={att.id}
                      attachmentId={att.id}
                      fileName={att.original_file_name}
                      fileSizeBytes={att.file_size_bytes}
                      mimeType={att.mime_type}
                    />
                  ))}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-[#DCE1E8]/80 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                <Shield className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  جميع المرفقات مخزنة في حاوية خاصة (Private Storage) ولا يمكن
                  فتحها إلا بروابط موقّعة مؤقتة صالحة لمدة 5 دقائق فقط.
                </span>
              </div>
            </section>
          </div>

          {/* Sidebar Column: Status Updater, Status Timeline, Internal Notes, Admin Actions */}
          <aside className="lg:col-span-5 xl:col-span-4 space-y-6">
            <RequestStatusUpdater
              requestId={request.id}
              initialStatus={request.status}
              userRole={admin.role}
            />

            {/* Status Change Timeline */}
            <section
              aria-label="سجل تغييرات الحالة"
              className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DCE1E8]/80 mb-4">
                <h3 className="text-sm font-bold text-[#0F2036] flex items-center gap-2">
                  <History className="h-4 w-4 text-[#244976]" />
                  <span>الخط الزمني للحالة</span>
                </h3>
                <span className="text-xs font-mono font-bold text-[#244976] tabular-nums">
                  {auditLogs.length}
                </span>
              </div>

              {auditLogs.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  لم يتم إجراء أي تغيير على حالة هذا الطلب منذ استلامه.
                </p>
              ) : (
                <ol className="relative space-y-4 border-s-2 border-[#DCE1E8] ms-2 ps-4">
                  {auditLogs.map((log) => {
                    const prev = STATUS_META[log.previous_status] || {
                      ar: log.previous_status,
                      dotClass: "bg-slate-400",
                    };
                    const next = STATUS_META[log.new_status] || {
                      ar: log.new_status,
                      dotClass: "bg-[#244976]",
                    };
                    const rel = formatRelativeTimeAr(
                      log.created_at,
                      referenceNowMs
                    );
                    const full = formatGregorianDateAr(log.created_at, {
                      includeTime: true,
                    });

                    return (
                      <li key={log.id} className="relative">
                        <span
                          aria-hidden="true"
                          className={`absolute -start-[23px] top-1.5 h-3 w-3 rounded-full ring-4 ring-white ${next.dotClass}`}
                        />
                        <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA]/80 p-3 space-y-1.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#0F2036]">
                              {prev.ar} ← {next.ar}
                            </span>
                            <span className="text-xs text-slate-500" title={full}>
                              {rel}
                            </span>
                          </div>
                          <p
                            className="text-xs font-mono text-slate-600 truncate"
                            dir="ltr"
                          >
                            {log.changed_by_email || "مسؤول النظام"}
                          </p>
                          {log.notes && (
                            <p className="text-xs text-[#0F2036] bg-white p-2.5 rounded border border-[#DCE1E8] leading-relaxed">
                              {log.notes}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            <RequestInternalNotesCard
              requestId={request.id}
              initialNotes={internalNotes}
              notesSupported={notesSupported}
              userRole={admin.role}
              referenceNow={referenceNow}
            />

            <RequestAdminActionsCard
              requestId={request.id}
              requestNumber={request.request_number}
              archivedAt={request.archived_at ?? null}
              archiveSupported={archiveSupported}
              userRole={admin.role}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
