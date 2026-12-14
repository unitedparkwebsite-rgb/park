import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getRequestDetail } from "@/lib/supabase/admin-queries";
import { UuidSchema } from "@/lib/validations/service-request";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { CopyButton } from "@/components/admin/CopyButton";
import { AttachmentDownloadButton } from "@/components/admin/AttachmentDownloadButton";
import { RequestStatusUpdater } from "@/components/admin/RequestStatusUpdater";
import {
  ArrowRight,
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Shield,
  FileCheck,
  History,
  AlertCircle,
  FileText,
} from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تفاصيل الطلب | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

const SECTORS_DETAIL: Record<string, { ar: string; badge: string; desc: string }> = {
  "park-pumps": {
    ar: "بارك للمضخات (Park Pumps)",
    badge: "bg-cyan-50 text-cyan-800 border-cyan-200",
    desc: "حلول متكاملة لأنظمة الضخ، محطات الرفع، وشبكات المياه والري",
  },
  "park-contracting": {
    ar: "بارك للمقاولات (Park Contracting)",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    desc: "تنفيذ مشاريع البنية التحتية، الأعمال الكهروميكانيكية، والمقاولات العامة",
  },
  "park-real-estate": {
    ar: "بارك للعقار (Park Real Estate)",
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    desc: "التطوير والاستثمار العقاري، وإدارة الأصول والمشاريع التجارية والصناعية",
  },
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

  const { request, attachments, auditLogs } = data;
  const sector = SECTORS_DETAIL[request.service_category] || {
    ar: request.service_category,
    badge: "bg-slate-100 text-slate-800 border-slate-200",
    desc: "",
  };

  const formattedDateTime = new Date(request.created_at).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div>
      <AdminHeader
        title={`الطلب: ${request.request_number}`}
        subtitle={`استلم في ${formattedDateTime}`}
        admin={admin}
        actions={
          <a
            href="/admin/requests"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-xs"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة لقائمة الطلبات</span>
          </a>
        }
      />

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Top Summary Banner */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#244976]/10 text-[#244976] flex items-center justify-center font-bold">
              UP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold text-slate-900">
                  {request.request_number}
                </span>
                <CopyButton text={request.request_number} label="نسخ الرقم" />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                تاريخ التسجيل: <span className="font-mono">{formattedDateTime}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">حالة الطلب:</span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                request.status === "new"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : request.status === "in_progress"
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  request.status === "new"
                    ? "bg-emerald-500"
                    : request.status === "in_progress"
                    ? "bg-amber-500"
                    : "bg-blue-600"
                }`}
              />
              {request.status === "new" && "جديد (New)"}
              {request.status === "in_progress" && "قيد المعالجة (In Progress)"}
              {request.status === "completed" && "مكتمل (Completed)"}
            </span>
          </div>
        </div>

        {/* Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info (2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Details */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100 mb-4 flex items-center gap-2">
                <User className="h-4 w-4 text-[#244976]" />
                <span>بيانات العميل والاتصال</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    اسم العميل
                  </label>
                  <p className="text-sm font-bold text-slate-900">{request.customer_name}</p>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    الشركة أو المؤسسة
                  </label>
                  <p className="text-sm font-semibold text-slate-800">
                    {request.company_name || "— (فردي / غير محدد)"}
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    البريد الإلكتروني
                  </label>
                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${request.email}`}
                      className="text-xs font-mono font-medium text-[#244976] hover:underline"
                    >
                      {request.email}
                    </a>
                    <CopyButton text={request.email} />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    رقم الجوال
                  </label>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${request.phone}`}
                      dir="ltr"
                      className="text-xs font-mono font-semibold text-slate-900 hover:text-[#244976]"
                    >
                      {request.phone}
                    </a>
                    <CopyButton text={request.phone} />
                  </div>
                </div>

                {request.city && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                      المدينة / المنطقة
                    </label>
                    <p className="text-xs font-medium text-slate-700 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{request.city}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Request Message */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#244976]" />
                  <span>تفاصيل وموضوع الطلب</span>
                </h3>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded text-xs font-semibold border ${sector.badge}`}
                >
                  {sector.ar}
                </span>
              </div>

              <div className="mb-4">
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  القطاع المستهدف
                </label>
                <p className="text-xs text-slate-600">{sector.desc}</p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  نص الرسالة والمواصفات المطلوبة
                </label>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap font-sans">
                  {request.message}
                </div>
              </div>
            </div>

            {/* Status Updater */}
            <RequestStatusUpdater
              requestId={request.id}
              initialStatus={request.status}
              userRole={admin.role}
            />

            {/* Audit Trail History */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100 mb-4 flex items-center gap-2">
                <History className="h-4 w-4 text-slate-500" />
                <span>سجل التدقيق وتاريخ التعديلات الإدارية</span>
              </h3>

              {auditLogs.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  لم يتم إجراء أي تعديل على حالة هذا الطلب منذ تسجيله.
                </p>
              ) : (
                <div className="space-y-3">
                  {auditLogs.map((log) => {
                    const logDate = new Date(log.created_at).toLocaleDateString("ar-SA", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <div
                        key={log.id}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200/60 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800">
                            تغيير الحالة: {log.previous_status} ➔ {log.new_status}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">{logDate}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          بواسطة: <span className="font-mono">{log.changed_by_email || "مسؤول النظام"}</span>
                        </p>
                        {log.notes && (
                          <p className="text-xs text-slate-700 bg-white p-2 rounded border border-slate-100 mt-1.5">
                            {log.notes}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Attachments */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-[#244976]" />
                  <span>المرفقات الهندسية</span>
                </h3>
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 font-mono">
                  {attachments.length}
                </span>
              </div>

              {attachments.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs">
                  لا توجد ملفات مرفقة مع هذا الطلب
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

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-400 leading-relaxed">
                <Shield className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  جميع المرفقات مخزنة في حاوية خاصة (Private Storage) ولا يمكن فتحها إلا بروابط
                  مشفرة صالحة لمدة 5 دقائق فقط.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
