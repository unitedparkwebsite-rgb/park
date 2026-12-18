import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { SocialMediaLinks } from "@/components/SocialMediaLinks";
import { COMPANY_INFO, GROUP_SECTORS } from "@/data/company";
import {
  OFFICIAL_SOCIAL_ACCOUNTS,
  type SocialAccountLink,
} from "@/data/socialMedia";
import { PROJECTS } from "@/data/projects";
import type { Locale } from "@/lib/i18n";
import {
  toTelHref,
  type SiteContactContent,
} from "@/lib/validations/site-content";

const FALLBACK_FOOTER_CONTACT: SiteContactContent = {
  unifiedPhone: COMPANY_INFO.unifiedPhone,
  phone: COMPANY_INFO.phone,
  fax: COMPANY_INFO.fax,
  email: COMPANY_INFO.email,
  website: COMPANY_INFO.website,
  addressAr: COMPANY_INFO.addressAr,
  addressEn: COMPANY_INFO.addressEn,
  riyadhAddressAr: COMPANY_INFO.riyadhAddressAr,
  riyadhAddressEn: COMPANY_INFO.riyadhAddressEn,
  workshopsAr: COMPANY_INFO.workshopsAr,
  workshopsEn: COMPANY_INFO.workshopsEn,
};

export function SiteFooter({
  locale,
  contact = FALLBACK_FOOTER_CONTACT,
  socialLinks = OFFICIAL_SOCIAL_ACCOUNTS,
  showArticlesNav = false,
  projectsCount = PROJECTS.length,
  footerDescription,
}: {
  locale: Locale;
  contact?: SiteContactContent;
  socialLinks?: readonly SocialAccountLink[];
  showArticlesNav?: boolean;
  projectsCount?: number;
  footerDescription?: string;
}) {
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? ArrowUpLeft : ArrowUpRight;

  return (
    <footer className="border-t border-[#DCE1E8]">
      {/* Upper Signature Light Band — Keeps Official Untouched Logo 100% Crisp */}
      <div className="bg-[#EFF2F5]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-6 px-6 py-10 md:flex-row md:items-center lg:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <Image
              src="/brand/united-park-logo.png"
              alt="United Park Group — شركة بارك المتحدة"
              width={1084}
              height={704}
              sizes="86px"
              className="h-14 w-auto object-contain"
            />
            <div className="hidden h-10 w-px bg-[#DCE1E8] sm:block" />
            <p className="max-w-md text-sm leading-relaxed text-[#465466]">
              {footerDescription ??
                (isRtl
                  ? "شركة هندسية ومؤسسية متخصصة في أنظمة الضخ ومعالجة المياه والمقاولات والتطوير العقاري في المملكة العربية السعودية منذ عام 1989."
                  : "Integrated Saudi engineering and corporate group specializing in pumping systems, contracting, and strategic real estate since 1989.")}
            </p>
          </div>
          <Link
            href={`/${locale}/request-service`}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[#244976] bg-[#244976] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#1B385C] active:scale-[0.98]"
          >
            <span>{isRtl ? "طلب استشارة أو خدمة" : "Request a Service"}</span>
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Lower Deep Corporate Navy Directory */}
      <div className="bg-[#0F2036] text-white">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {/* Column 1: Group Overview */}
          <div>
            <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-[0.16em] text-[#B4B8BB]">
              {isRtl ? "المجموعة" : "CORPORATE"}
            </p>
            <ul className="mt-4 space-y-0.5 text-sm text-[#E2E4E3]/85 lg:space-y-2.5">
              <li>
                <Link href={`/${locale}`} className="inline-flex min-h-[44px] items-center hover:text-white lg:min-h-0">
                  {isRtl ? "الرئيسية" : "Home"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} className="inline-flex min-h-[44px] items-center hover:text-white lg:min-h-0">
                  {isRtl ? "من نحن والملف المؤسسي" : "About Us & Corporate Profile"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/projects`} className="inline-flex min-h-[44px] items-center hover:text-white lg:min-h-0">
                  {isRtl
                    ? `سجل المشاريع (${projectsCount} سجلاً)`
                    : `Our Projects (${projectsCount} Records)`}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/partners`} className="inline-flex min-h-[44px] items-center hover:text-white lg:min-h-0">
                  {isRtl ? "الشركاء والعملاء" : "Partners & Clients"}
                </Link>
              </li>
              {showArticlesNav && (
                <li>
                  <Link href={`/${locale}/articles`} className="inline-flex min-h-[44px] items-center hover:text-white lg:min-h-0">
                    {isRtl ? "المقالات والأخبار" : "Articles & Insights"}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Column 2: Three Operating Sectors */}
          <div>
            <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-[0.16em] text-[#B4B8BB]">
              {isRtl ? "قطاعات المجموعة" : "OUR BUSINESSES"}
            </p>
            <ul className="mt-4 space-y-0.5 text-sm text-[#E2E4E3]/85 lg:space-y-2.5">
              <li>
                <Link href={`/${locale}/businesses`} className="inline-flex min-h-[44px] items-center hover:text-white lg:min-h-0">
                  {isRtl ? "نظرة شاملة على القطاعات" : "Group Sectors Overview"}
                </Link>
              </li>
              {GROUP_SECTORS.map((sec) => (
                <li key={sec.id}>
                  <Link
                    href={`/${locale}/businesses/${sec.slug}`}
                    className="inline-flex min-h-[44px] items-center hover:text-white lg:min-h-0"
                  >
                    {sec.code} · {isRtl ? sec.nameAr : sec.nameEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Jeddah HQ */}
          <div>
            <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-[0.16em] text-[#B4B8BB]">
              {isRtl ? "المقر الرئيسي — جدة" : "HEADQUARTERS — JEDDAH"}
            </p>
            <ul className="mt-4 space-y-3 text-sm text-[#E2E4E3]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B4B8BB]" />
                <span>
                  {isRtl ? contact.addressAr : contact.addressEn}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#B4B8BB]" />
                <a
                  href={`tel:${toTelHref(contact.unifiedPhone)}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 hover:text-white lg:min-h-0"
                >
                  <span className="text-xs text-[#B4B8BB]">
                    {isRtl ? "الرقم الموحد:" : "Unified:"}
                  </span>
                  <bdi dir="ltr" className="font-mono-tech font-semibold text-white [direction:ltr] [unicode-bidi:isolate]">
                    {contact.unifiedPhone}
                  </bdi>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#B4B8BB]" />
                <a
                  href={`tel:${toTelHref(contact.phone)}`}
                  dir="ltr"
                  className="inline-flex min-h-[44px] items-center font-mono-tech hover:text-white lg:min-h-0 [direction:ltr] [unicode-bidi:isolate]"
                >
                  <bdi dir="ltr">{contact.phone}</bdi>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#B4B8BB]" />
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex min-h-[44px] items-center font-mono-tech hover:text-white lg:min-h-0"
                >
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Connect & Channels */}
          <div>
            <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-[0.16em] text-[#B4B8BB]">
              {isRtl ? "التواصل والقنوات الرسمية" : "OFFICIAL CHANNELS"}
            </p>
            <SocialMediaLinks
              locale={locale}
              variant="footer"
              accounts={socialLinks}
            />
            <div className="mt-6 border-t border-white/10 pt-4">
              <Link
                href={`/${locale}/contact`}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#E2E4E3] hover:text-white lg:min-h-0"
              >
                <span>{isRtl ? "بيانات التواصل والموقع" : "Contact & Location"}</span>
                <ArrowIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal Strip */}
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-2 px-6 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] text-xs text-[#B4B8BB] sm:flex-row lg:px-10">
            <span>
              {isRtl
                ? `© ${new Date().getFullYear()} مجموعة بارك المتحدة (United Park Group). جميع الحقوق محفوظة.`
                : `© ${new Date().getFullYear()} United Park Group (United Park Co.). All rights reserved.`}
            </span>
            <span className="font-mono-tech text-[12px] sm:text-[11px]">
              {isRtl ? "جدة · المملكة العربية السعودية" : "JEDDAH · SAUDI ARABIA"}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
