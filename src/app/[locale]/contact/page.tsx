import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { SocialMediaLinks } from "@/components/SocialMediaLinks";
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
      ? "تواصل معنا | مجموعة بارك المتحدة"
      : "Contact Us | United Park Group",
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const { contact, socialLinks } = await getPublicSiteContent();

  return (
    <>
      <SubpageHeader
        locale={locale}
        eyebrow={isRtl ? "التواصل المباشر" : "CONTACT & HEADQUARTERS"}
        title={isRtl ? "تواصل معنا" : "Contact United Park Group"}
        description={
          isRtl
            ? "فريقنا الهندسي والمبيعات الفنية في المقر الرئيسي بجدة وفرع الرياض جاهز لدعم متطلبات مشاريعكم وتوريد الأنظمة وقطع الغيار في كافة مناطق المملكة."
            : "Our engineering and technical sales teams across our Jeddah HQ and Riyadh Branch are ready to support project specifications, equipment supply, and maintenance nationwide."
        }
        breadcrumbLabel={isRtl ? "تواصل معنا" : "Contact Us"}
        metaBadge="JEDDAH HQ · RIYADH BRANCH"
      />

      <section className="bg-[#F7F8FA] py-14 sm:py-20">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-px border border-[#DCE1E8] bg-[#DCE1E8] md:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white p-7">
              <MapPin className="h-5 w-5 text-[#244976]" />
              <p className="mt-4 font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                {isRtl ? "المقر الرئيسي — جدة" : "HEADQUARTERS — JEDDAH"}
              </p>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#0F2036]">
                {isRtl ? contact.addressAr : contact.addressEn}
              </p>
            </div>

            <div className="bg-white p-7">
              <MapPin className="h-5 w-5 text-[#244976]" />
              <p className="mt-4 font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                {isRtl ? "فرع الرياض" : "RIYADH BRANCH"}
              </p>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#0F2036]">
                {isRtl ? contact.riyadhAddressAr : contact.riyadhAddressEn}
              </p>
              <p className="mt-3 border-t border-[#DCE1E8] pt-2.5 text-xs text-[#465466]">
                {isRtl ? contact.workshopsAr : contact.workshopsEn}
              </p>
            </div>

            <div className="bg-white p-7">
              <Phone className="h-5 w-5 text-[#244976]" />
              <p className="mt-4 font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                {isRtl ? "الرقم الموحد" : "UNIFIED NUMBER"}
              </p>
              <a
                href={`tel:${toTelHref(contact.unifiedPhone)}`}
                dir="ltr"
                className="mt-2 inline-block font-mono-tech text-xl font-semibold tracking-wide text-[#0F2036] hover:text-[#244976] [direction:ltr] [unicode-bidi:isolate] max-lg:inline-flex max-lg:min-h-[44px] max-lg:items-center"
              >
                <bdi dir="ltr">{contact.unifiedPhone}</bdi>
              </a>
              <dl className="mt-3 space-y-1.5 border-t border-[#DCE1E8] pt-3 text-xs max-lg:space-y-0">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#767E80]">
                    {isRtl ? "الهاتف" : "Phone"}
                  </dt>
                  <dd>
                    <a
                      href={`tel:${toTelHref(contact.phone)}`}
                      dir="ltr"
                      className="font-mono-tech font-medium tabular-nums text-[#0F2036] hover:text-[#244976] [direction:ltr] [unicode-bidi:isolate] max-lg:inline-flex max-lg:min-h-[44px] max-lg:items-center"
                    >
                      <bdi dir="ltr">{contact.phone}</bdi>
                    </a>
                  </dd>
                </div>
                {contact.fax && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#767E80]">
                      {isRtl ? "الفاكس" : "Fax"}
                    </dt>
                    <dd>
                      <bdi
                        dir="ltr"
                        className="font-mono-tech font-medium tabular-nums text-[#465466] [direction:ltr] [unicode-bidi:isolate]"
                      >
                        {contact.fax}
                      </bdi>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="bg-white p-7">
              <Mail className="h-5 w-5 text-[#244976]" />
              <p className="mt-4 font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                {isRtl ? "البريد الإلكتروني" : "OFFICIAL EMAIL"}
              </p>
              <a
                href={`mailto:${contact.email}`}
                className="mt-2 inline-block font-mono-tech text-lg font-semibold text-[#0F2036] hover:text-[#244976] max-lg:inline-flex max-lg:min-h-[44px] max-lg:items-center"
              >
                {contact.email}
              </a>
              <p className="mt-3 border-t border-[#DCE1E8] pt-2.5 text-xs text-[#465466]">
                {isRtl
                  ? "تغطية المشاريع: الرياض، مكة، الشرقية، والجنوبية"
                  : "Coverage: Riyadh, Makkah, Eastern & Southern Regions"}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 border border-[#DCE1E8] bg-white px-7 py-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                {isRtl ? "القنوات الرسمية" : "OFFICIAL SOCIAL MEDIA"}
              </p>
              <h2 className="mt-1 text-base font-semibold text-[#0F2036]">
                {isRtl
                  ? "تابعنا عبر منصات التواصل الاجتماعي"
                  : "Follow United Park Group on Social Media"}
              </h2>
            </div>
            <SocialMediaLinks locale={locale} variant="contact" accounts={socialLinks} />
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-6 border border-[#DCE1E8] bg-white p-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-[#0F2036]">
                {isRtl
                  ? "هل لديك مشروع جديد أو طلب عرض سعر هندسي؟"
                  : "Planning a project or need an engineering quotation?"}
              </h2>
              <p className="mt-1.5 text-sm text-[#465466]">
                {isRtl
                  ? "استخدم نموذج طلب الخدمة لتحديد القطاع والمتطلبات الفنية لمشروعك."
                  : "Use our structured service intake to specify your target sector and technical requirements."}
              </p>
            </div>
            <Link
              href={`/${locale}/request-service`}
              className="inline-flex h-11 shrink-0 items-center gap-2 bg-[#244976] px-6 text-sm font-semibold text-white hover:bg-[#1B385C]"
            >
              <span>{isRtl ? "طلب خدمة" : "Request a Service"}</span>
              <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
