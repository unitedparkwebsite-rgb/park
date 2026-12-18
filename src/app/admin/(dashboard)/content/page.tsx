import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  AlertCircle,
  BookOpen,
  Building2,
  ChevronLeft,
  ExternalLink,
  FileText,
  Handshake,
  PhoneCall,
} from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { PHASE_B_MIGRATION_REQUIRED_MESSAGE } from "@/lib/supabase/admin-phase-b";
import { getAdminArticlesSummary } from "@/lib/supabase/articles";
import { getAdminPartnersSummary } from "@/lib/supabase/partners";
import { getAdminProjectsSummary } from "@/lib/supabase/projects";
import { getAdminSiteContentSummary } from "@/lib/supabase/site-content";
import { getAdminSiteTextsSummary } from "@/lib/supabase/site-texts";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { formatGregorianDateAr } from "@/components/admin/admin-formatters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة المحتوى | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

function ContentCardsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="جاري تحميل بطاقات المحتوى"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse motion-reduce:animate-none"
    >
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
  );
}

async function AdminContentHubCards() {
  const [state, articlesSummary, projectsSummary, partnersSummary, textsSummary] =
    await Promise.all([
      getAdminSiteContentSummary(),
      getAdminArticlesSummary(),
      getAdminProjectsSummary(),
      getAdminPartnersSummary(),
      getAdminSiteTextsSummary(),
    ]);
  const contactNeedsMigration = !state.contactSupported || !state.socialSupported;
  const articlesNeedsMigration = !articlesSummary.supported;
  const projectsNeedsMigration = !projectsSummary.supported;
  const partnersNeedsMigration = !partnersSummary.supported;
  const textsNeedsMigration = !textsSummary.supported;
  const needsAnyMigration =
    contactNeedsMigration ||
    articlesNeedsMigration ||
    projectsNeedsMigration ||
    partnersNeedsMigration ||
    textsNeedsMigration;
  const activeSocialCount = state.activeSocialCount;

  return (
    <>
        {needsAnyMigration && (
          <div
            role="status"
            className="flex items-start sm:items-center gap-3 rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-950 shadow-xs"
          >
            <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>{PHASE_B_MIGRATION_REQUIRED_MESSAGE}:</strong> بعض جداول
              المحتوى في قاعدة البيانات لم تُضف بعد؛ يعمل الموقع العام بشكل
              آمن على الإعدادات الافتراضية حتى تشغيل ملفات SQL الخاصة بها.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Card 1: Contact & Social Links */}
          <Link
            href="/admin/content/contact"
            className="group bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs hover:border-[#244976] hover:shadow-md transition-all duration-150 motion-reduce:transition-none flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="h-10 w-10 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] flex items-center justify-center shrink-0">
                  <PhoneCall className="h-5 w-5" />
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    contactNeedsMigration
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-emerald-50 text-emerald-800 border-emerald-200"
                  }`}
                >
                  {contactNeedsMigration ? "بانتظار SQL" : "مفعّل"}
                </span>
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#0F2036] group-hover:text-[#244976] transition-colors">
                  التواصل والروابط
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  تعديل أرقام الهاتف والرقم الموحد والبريد والعناوين الرسمية،
                  وإدارة وترتيب روابط منصات التواصل الاجتماعي.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCE1E8]/80 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>المنصات المفعّلة</span>
                <span className="font-mono font-bold text-[#0F2036] tabular-nums">
                  {activeSocialCount}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>الرقم الموحد</span>
                <span className="font-mono font-semibold text-[#0F2036]" dir="ltr">
                  {state.unifiedPhone}
                </span>
              </div>
              {state.updatedAt && (
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>آخر تحديث</span>
                  <span>
                    {formatGregorianDateAr(state.updatedAt, { short: true })}
                  </span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-1.5 text-xs font-semibold text-[#244976]">
                <span>فتح إدارة التواصل والروابط</span>
                <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform motion-reduce:transform-none" />
              </div>
            </div>
          </Link>

          {/* Card 2: Articles */}
          <Link
            href="/admin/content/articles"
            className="group bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs hover:border-[#244976] hover:shadow-md transition-all duration-150 motion-reduce:transition-none flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="h-10 w-10 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] flex items-center justify-center shrink-0">
                  <BookOpen className="h-5 w-5" />
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    articlesNeedsMigration
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-emerald-50 text-emerald-800 border-emerald-200"
                  }`}
                >
                  {articlesNeedsMigration ? "بانتظار SQL" : "مفعّل"}
                </span>
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#0F2036] group-hover:text-[#244976] transition-colors">
                  المقالات
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  إنشاء وتحرير المقالات والأخبار الهندسية باللغتين العربية
                  والإنجليزية، وإدارة التصنيفات والصور وحالة النشر.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCE1E8]/80 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>المقالات المنشورة</span>
                <span className="font-mono font-bold text-[#0F2036] tabular-nums">
                  {articlesSummary.publishedCount}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>المسودات</span>
                <span className="font-mono font-semibold text-[#0F2036] tabular-nums">
                  {articlesSummary.draftCount}
                </span>
              </div>
              {articlesSummary.latestUpdatedAt && (
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>آخر تحديث</span>
                  <span>
                    {formatGregorianDateAr(articlesSummary.latestUpdatedAt, {
                      short: true,
                    })}
                  </span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-1.5 text-xs font-semibold text-[#244976]">
                <span>فتح إدارة المقالات</span>
                <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform motion-reduce:transform-none" />
              </div>
            </div>
          </Link>

          {/* Card 3: Projects Registry */}
          <Link
            href="/admin/content/projects"
            className="group bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs hover:border-[#244976] hover:shadow-md transition-all duration-150 motion-reduce:transition-none flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="h-10 w-10 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] flex items-center justify-center shrink-0">
                  <Building2 className="h-5 w-5" />
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    projectsNeedsMigration
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-emerald-50 text-emerald-800 border-emerald-200"
                  }`}
                >
                  {projectsNeedsMigration ? "بانتظار SQL" : "مفعّل"}
                </span>
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#0F2036] group-hover:text-[#244976] transition-colors">
                  المشاريع
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  إدارة سجل المشاريع الهندسية، إضافة مشاريع جديدة، تعديل أو
                  إخفاء المشاريع الحالية، تمييز المشاريع المميزة، ورفع الصور.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCE1E8]/80 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>المشاريع الظاهرة بالموقع</span>
                <span className="font-mono font-bold text-[#0F2036] tabular-nums">
                  {projectsSummary.totalPublicCount}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>معدّل / مضاف / مخفي</span>
                <span className="font-mono font-semibold text-[#0F2036] tabular-nums" dir="ltr">
                  {projectsSummary.overrideCount} / {projectsSummary.customCount} /{" "}
                  {projectsSummary.hiddenCount}
                </span>
              </div>
              {projectsSummary.latestUpdatedAt && (
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>آخر تحديث</span>
                  <span>
                    {formatGregorianDateAr(projectsSummary.latestUpdatedAt, {
                      short: true,
                    })}
                  </span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-1.5 text-xs font-semibold text-[#244976]">
                <span>فتح إدارة المشاريع</span>
                <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform motion-reduce:transform-none" />
              </div>
            </div>
          </Link>

          {/* Card 4: Partners & Clients */}
          <Link
            href="/admin/content/partners"
            className="group bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs hover:border-[#244976] hover:shadow-md transition-all duration-150 motion-reduce:transition-none flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="h-10 w-10 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] flex items-center justify-center shrink-0">
                  <Handshake className="h-5 w-5" />
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    partnersNeedsMigration
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-emerald-50 text-emerald-800 border-emerald-200"
                  }`}
                >
                  {partnersNeedsMigration ? "بانتظار SQL" : "مفعّل"}
                </span>
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#0F2036] group-hover:text-[#244976] transition-colors">
                  الشركاء والعملاء
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  إدارة علامات التصنيع العالمية، العملاء الرئيسيين، الجهات
                  الحكومية، المكاتب الاستشارية، وشركات المقاولات ورفع الشعارات.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCE1E8]/80 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>السجلات الظاهرة بالموقع</span>
                <span className="font-mono font-bold text-[#0F2036] tabular-nums">
                  {partnersSummary.totalPublicCount}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>معدّل / مضاف / مخفي</span>
                <span
                  className="font-mono font-semibold text-[#0F2036] tabular-nums"
                  dir="ltr"
                >
                  {partnersSummary.overrideCount} /{" "}
                  {partnersSummary.customCount} /{" "}
                  {partnersSummary.hiddenCount}
                </span>
              </div>
              {partnersSummary.latestUpdatedAt && (
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>آخر تحديث</span>
                  <span>
                    {formatGregorianDateAr(partnersSummary.latestUpdatedAt, {
                      short: true,
                    })}
                  </span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-1.5 text-xs font-semibold text-[#244976]">
                <span>فتح إدارة الشركاء والعملاء</span>
                <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform motion-reduce:transform-none" />
              </div>
            </div>
          </Link>

          {/* Card 5: Page Texts */}
          <Link
            href="/admin/content/texts"
            className="group bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs hover:border-[#244976] hover:shadow-md transition-all duration-150 motion-reduce:transition-none flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="h-10 w-10 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] flex items-center justify-center shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    textsNeedsMigration
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-emerald-50 text-emerald-800 border-emerald-200"
                  }`}
                >
                  {textsNeedsMigration ? "بانتظار SQL" : "مفعّل"}
                </span>
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#0F2036] group-hover:text-[#244976] transition-colors">
                  نصوص الصفحات
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  تعديل العناوين والفقرات الرئيسية في الرئيسية والقطاعات ومن نحن
                  والفوتر وبيانات SEO باللغتين العربية والإنجليزية.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCE1E8]/80 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>إجمالي النصوص القابلة للتعديل</span>
                <span className="font-mono font-bold text-[#0F2036] tabular-nums">
                  {textsSummary.totalCount}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                <span>النصوص المعدّلة حاليًا</span>
                <span className="font-mono font-semibold text-[#244976] tabular-nums">
                  {textsSummary.customizedCount}
                </span>
              </div>
              {textsSummary.latestUpdatedAt && (
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>آخر تحديث</span>
                  <span>
                    {formatGregorianDateAr(textsSummary.latestUpdatedAt, {
                      short: true,
                    })}
                  </span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-1.5 text-xs font-semibold text-[#244976]">
                <span>فتح إدارة نصوص الصفحات</span>
                <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform motion-reduce:transform-none" />
              </div>
            </div>
          </Link>
        </div>
    </>
  );
}

export default async function AdminContentHubPage() {
  const admin = await requireAdmin();

  return (
    <div>
      <AdminHeader
        title="إدارة محتوى الموقع"
        subtitle="إدارة معلومات التواصل والقنوات الرسمية والمقالات المعروضة في الموقع العام باللغتين"
        admin={admin}
        actions={
          <a
            href="/ar/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] transition-colors shadow-xs"
          >
            <ExternalLink className="h-4 w-4 text-[#244976]" />
            <span>عرض الموقع</span>
          </a>
        }
      />

      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        <Suspense fallback={<ContentCardsSkeleton />}>
          <AdminContentHubCards />
        </Suspense>
      </div>
    </div>
  );
}
