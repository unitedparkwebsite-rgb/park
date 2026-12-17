import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceRequestForm } from "@/components/ServiceRequestForm";
import { SubpageHeader } from "@/components/SubpageHeader";
import { isValidLocale } from "@/lib/i18n";
import { getPublicSiteContent } from "@/lib/supabase/site-content";
import { toTelHref } from "@/lib/validations/site-content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isRtl = locale === "ar";
  return {
    title: isRtl
      ? "طلب خدمة | مجموعة بارك المتحدة"
      : "Request a Service | United Park Group",
  };
}

export default async function RequestServicePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isRtl = locale === "ar";
  const { contact } = await getPublicSiteContent();

  return (
    <>
      <SubpageHeader
        locale={locale}
        eyebrow={isRtl ? "نموذج الطلبات الهندسية" : "SERVICE & QUOTATION INTAKE"}
        title={isRtl ? "طلب خدمة أو عرض سعر" : "Request a Service"}
        description={
          isRtl
            ? "حدّد القطاع المطلوب (المضخات، المقاولات، أو العقار) وتفاصيل مشروعك للتنسيق مع الفريق الهندسي المختص."
            : "Select your target business sector and provide project specifications for engineering review."
        }
        breadcrumbLabel={isRtl ? "طلب خدمة" : "Request a Service"}
        metaBadge={isRtl ? "نظام الطلبات المعتمد" : "OFFICIAL SERVICE INTAKE"}
      />

      <section className="bg-[#F7F8FA] py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-8 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-8">
            <ServiceRequestForm locale={locale} contact={contact} />
          </div>
          <aside className="space-y-6 lg:col-span-4">
            <div className="border border-[#DCE1E8] bg-white p-6">
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#244976]">
                {isRtl ? "القنوات المباشرة" : "DIRECT CHANNELS"}
              </p>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-[#767E80]">
                    {isRtl ? "الرقم الموحد" : "Unified Number"}
                  </dt>
                  <dd className="mt-1 font-mono-tech text-base font-bold text-[#244976]">
                    <a
                      href={`tel:${toTelHref(contact.unifiedPhone)}`}
                      className="hover:text-[#0F2036] max-lg:inline-flex max-lg:min-h-[44px] max-lg:items-center"
                    >
                      <bdi dir="ltr" className="[direction:ltr] [unicode-bidi:isolate]">
                        {contact.unifiedPhone}
                      </bdi>
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#767E80]">
                    {isRtl ? "الهاتف" : "Phone"}
                  </dt>
                  <dd className="mt-1 font-mono-tech font-semibold text-[#0F2036]">
                    <bdi dir="ltr" className="[direction:ltr] [unicode-bidi:isolate]">
                      {contact.phone}
                    </bdi>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#767E80]">
                    {isRtl ? "البريد الإلكتروني" : "Email"}
                  </dt>
                  <dd className="mt-1 font-mono-tech font-semibold text-[#0F2036]">
                    {contact.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#767E80]">
                    {isRtl ? "المقر الرئيسي" : "Headquarters"}
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#465466]">
                    {isRtl ? contact.addressAr : contact.addressEn}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
