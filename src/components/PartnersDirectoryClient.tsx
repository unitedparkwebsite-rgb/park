"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  Building2,
  Compass,
  Handshake,
  HardHat,
  Landmark,
  Search,
  X,
} from "lucide-react";
import type {
  ClientInfo,
  EntityDirectoryItem,
  PartnerInfo,
} from "@/data/company";
import type { Locale } from "@/lib/i18n";
import { resolvePartnerImageSrc } from "@/lib/validations/partners-cms";

type DirectoryTab =
  | "all"
  | "clients"
  | "manufacturers"
  | "consultants"
  | "contractors"
  | "government";

const PADDED_LOGO_IDS = new Set([
  "saudi-aramco",
  "kfu",
  "ameriflo",
  "schneider",
  "bristol-fire",
  "rabya",
]);

const SQUARE_TALL_LOGO_IDS = new Set([
  "sec",
  "kau",
  "nhc",
  "neom",
  "red-sea-global",
  "hco",
  "lcp",
  "gaj",
  "yard",
  "bechtel",
  "nesma",
  "el-seif",
  "al-fouzan",
  "samman",
  "first-fix",
  "saudi-armed-forces",
  "mod",
  "mng",
  "royal-protocol",
  "royal-guard",
  "moi",
  "swa",
  "uqu",
  "health-clusters",
]);

const ULTRAWIDE_LOGO_IDS = new Set([
  "diriyah-gate",
  "al-habib-healthcare",
  "gws",
  "ace",
  "capital-eng",
  "louis-berger",
  "aecom",
  "parsons",
  "keo",
  "turner-townsend",
  "ellisdon",
  "manens-tifs",
  "kindasa",
  "veolia",
  "amana",
  "gcs",
  "sah",
  "bashaer-albenaa",
  "construction-dev",
  "mewa",
  "qassim-univ",
]);

function getLogoImgClass(id: string): string {
  if (PADDED_LOGO_IDS.has(id)) {
    return "max-h-20 w-auto max-w-[88%] object-contain";
  }
  if (SQUARE_TALL_LOGO_IDS.has(id)) {
    return "max-h-[68px] w-auto max-w-[78%] object-contain";
  }
  if (ULTRAWIDE_LOGO_IDS.has(id)) {
    return "max-h-12 w-auto max-w-[78%] object-contain";
  }
  return "max-h-14 w-auto max-w-[80%] object-contain";
}

function shouldShowSecondaryName(primary: string, secondary?: string): boolean {
  if (!secondary) return false;
  const cleanSecondary = secondary.trim().toLowerCase();
  if (!cleanSecondary) return false;
  return !primary.toLowerCase().includes(cleanSecondary);
}

function matchesQuery(
  q: string,
  fields: Array<string | undefined>
): boolean {
  if (!q) return true;
  const hay = fields
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

const CARD_SURFACE_CLASSES =
  "group relative -mt-px -ms-px flex flex-col justify-between border border-[#DCE1E8] bg-white p-6 transition-colors duration-150 ease-out motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:z-10 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#B8C4D4] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#FAFBFD]";

export function PartnersDirectoryClient({
  locale,
  clients,
  manufacturers,
  consultants,
  contractors,
  governmentEntities,
}: {
  locale: Locale;
  clients: readonly ClientInfo[];
  manufacturers: readonly PartnerInfo[];
  consultants: readonly EntityDirectoryItem[];
  contractors: readonly EntityDirectoryItem[];
  governmentEntities: readonly EntityDirectoryItem[];
}) {
  const isRtl = locale === "ar";
  const [activeTab, setActiveTab] = useState<DirectoryTab>("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const filteredClients = useMemo<ClientInfo[]>(
    () =>
      clients.filter((c) =>
        matchesQuery(q, [
          c.nameEn,
          c.nameAr,
          c.categoryEn,
          c.categoryAr,
          c.badgeEn,
          c.badgeAr,
        ])
      ),
    [clients, q]
  );

  const filteredPartners = useMemo<PartnerInfo[]>(
    () =>
      manufacturers.filter((p) =>
        matchesQuery(q, [
          p.name,
          p.nameAr,
          p.roleEn,
          p.roleAr,
          p.summaryEn,
          p.summaryAr,
          p.statusBadgeEn,
          p.statusBadgeAr,
        ])
      ),
    [manufacturers, q]
  );

  const filteredConsultants = useMemo<EntityDirectoryItem[]>(
    () =>
      consultants.filter((c) =>
        matchesQuery(q, [
          c.nameEn,
          c.nameAr,
          c.categoryEn,
          c.categoryAr,
          c.cardNoteEn,
          c.cardNoteAr,
          c.relationshipEn,
          c.relationshipAr,
        ])
      ),
    [consultants, q]
  );

  const filteredContractors = useMemo<EntityDirectoryItem[]>(
    () =>
      contractors.filter((c) =>
        matchesQuery(q, [
          c.nameEn,
          c.nameAr,
          c.categoryEn,
          c.categoryAr,
          c.cardNoteEn,
          c.cardNoteAr,
          c.relationshipEn,
          c.relationshipAr,
        ])
      ),
    [contractors, q]
  );

  const filteredGov = useMemo<EntityDirectoryItem[]>(
    () =>
      governmentEntities.filter((g) =>
        matchesQuery(q, [
          g.nameEn,
          g.nameAr,
          g.categoryEn,
          g.categoryAr,
          g.relationshipEn,
          g.relationshipAr,
        ])
      ),
    [governmentEntities, q]
  );

  const totalDirectoryCount =
    clients.length +
    manufacturers.length +
    consultants.length +
    contractors.length +
    governmentEntities.length;

  const tabs: Array<{
    key: DirectoryTab;
    labelAr: string;
    labelEn: string;
    count: number;
  }> = [
    {
      key: "all",
      labelAr: "الدليل الكامل",
      labelEn: "All Directory",
      count: totalDirectoryCount,
    },
    {
      key: "clients",
      labelAr: "العملاء وجهات الاعتماد",
      labelEn: "Clients & Approvals",
      count: clients.length,
    },
    {
      key: "manufacturers",
      labelAr: "علامات التصنيع",
      labelEn: "Manufacturers",
      count: manufacturers.length,
    },
    {
      key: "consultants",
      labelAr: "المكاتب الاستشارية الهندسية",
      labelEn: "Engineering Consultants",
      count: consultants.length,
    },
    {
      key: "contractors",
      labelAr: "شركات المقاولات والتعاون",
      labelEn: "Contracting Companies",
      count: contractors.length,
    },
    {
      key: "government",
      labelAr: "الجهات الحكومية",
      labelEn: "Government Entities",
      count: governmentEntities.length,
    },
  ];

  const showSection = (tab: Exclude<DirectoryTab, "all">, count: number) => {
    if (activeTab !== "all" && activeTab !== tab) return false;
    if (q !== "" && count === 0) return false;
    return true;
  };

  const totalMatches =
    (activeTab === "all" || activeTab === "clients"
      ? filteredClients.length
      : 0) +
    (activeTab === "all" || activeTab === "manufacturers"
      ? filteredPartners.length
      : 0) +
    (activeTab === "all" || activeTab === "consultants"
      ? filteredConsultants.length
      : 0) +
    (activeTab === "all" || activeTab === "contractors"
      ? filteredContractors.length
      : 0) +
    (activeTab === "all" || activeTab === "government"
      ? filteredGov.length
      : 0);

  const isFiltered = q !== "" || activeTab !== "all";

  return (
    <>
      {/* Directory Filter & Navigation Bar */}
      <section className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-6">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="border border-[#DCE1E8] bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#526071] start-3.5" />
                <input
                  type="search"
                  enterKeyHint="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isRtl
                      ? "ابحث باسم الجهة، الاستشاري، المقاول أو المصنّع..."
                      : "Search client, consultant, contractor, or brand..."
                  }
                  aria-label={isRtl ? "بحث في الدليل" : "Search directory"}
                  className="h-11 w-full border border-[#DCE1E8] bg-[#F7F8FA] pe-11 ps-10 text-base text-[#0F2036] placeholder:text-[#526071] transition-colors duration-150 focus-visible:border-[#244976] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#244976]/20 focus-visible:outline-none sm:h-10 sm:text-sm"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label={isRtl ? "مسح البحث" : "Clear search"}
                    className="absolute top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[#526071] transition-colors duration-150 hover:text-[#0F2036] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#244976] end-1 sm:h-9 sm:w-9"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div
                role="group"
                aria-label={isRtl ? "تصنيف الدليل" : "Directory category filters"}
                className="flex flex-wrap items-center gap-2"
              >
                {tabs.map((tab) => {
                  const selected = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      aria-pressed={selected}
                      className={`inline-flex min-h-11 items-center gap-1.5 border px-3.5 py-2 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] sm:min-h-10 sm:py-1.5 ${
                        selected
                          ? "border-[#244976] bg-[#244976] text-white"
                          : "border-[#DCE1E8] bg-[#F7F8FA] text-[#3B4859] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#244976]/50 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#0F2036]"
                      }`}
                    >
                      <span>{isRtl ? tab.labelAr : tab.labelEn}</span>
                      <span
                        className={`font-mono-tech text-xs ${
                          selected ? "text-white/90" : "text-[#526071]"
                        }`}
                      >
                        ({tab.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {isFiltered && (
              <div
                aria-live="polite"
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE1E8]/80 pt-3 text-xs text-[#465466]"
              >
                <span>
                  {isRtl
                    ? `عرض ${totalMatches} جهة مطابقة من إجمالي ${totalDirectoryCount} جهة`
                    : `Showing ${totalMatches} of ${totalDirectoryCount} institutional entities`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveTab("all");
                  }}
                  className="inline-flex min-h-9 items-center px-2 font-semibold text-[#244976] underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
                >
                  {isRtl ? "عرض جميع الأقسام" : "Reset directory view"}
                </button>
              </div>
            )}
          </div>

          {q && totalMatches === 0 && (
            <div className="mt-6 border border-[#DCE1E8] bg-white p-10 text-center text-sm text-[#465466]">
              <p>
                {isRtl
                  ? "لا توجد جهات مطابقة لعبارة البحث الحالية."
                  : "No matching entities found for the current search term."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveTab("all");
                }}
                className="mt-3 inline-flex min-h-10 items-center px-3 text-xs font-semibold text-[#244976] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
              >
                {isRtl ? "عرض جميع الأقسام" : "Reset Directory View"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* A. INSTITUTIONAL CLIENTS & APPROVAL ENTITIES */}
      {showSection("clients", filteredClients.length) && (
        <section
          id="section-clients"
          data-directory-section="clients"
          className="border-b border-[#DCE1E8] bg-white py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                  <Building2 className="h-4 w-4" />
                  <span>
                    {isRtl
                      ? "العملاء وجهات اعتماد المشاريع"
                      : "INSTITUTIONAL CLIENTS & PROJECT DESTINATIONS"}
                  </span>
                </div>
                <h2 className="mt-2 text-balance text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                  {isRtl
                    ? "العملاء والجهات ذات الصلة بالمشاريع والاعتمادات"
                    : "Project Owners, Institutional Clients & Approval Authorities"}
                </h2>
              </div>
              <p className="font-mono-tech text-xs text-[#526071]">
                {isRtl
                  ? `${filteredClients.length} جهة ومطور رئيسي`
                  : `${filteredClients.length} INSTITUTIONAL ENTITIES`}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 pt-px ps-px sm:grid-cols-2 lg:grid-cols-3">
              {filteredClients.map((client) => {
                const primaryName = isRtl ? client.nameAr : client.nameEn;
                const secondaryName = isRtl ? client.nameEn : client.nameAr;
                const logoImg = resolvePartnerImageSrc(client.logo);
                return (
                  <article
                    key={client.id}
                    data-entity-id={client.id}
                    className={CARD_SURFACE_CLASSES}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs font-medium tracking-wide text-[#244976]">
                          {isRtl ? client.badgeAr : client.badgeEn}
                        </span>
                      </div>

                      <div className="mt-4 flex h-24 w-full items-center justify-center bg-white px-4 py-2">
                        {logoImg.isValid ? (
                          <Image
                            src={logoImg.src}
                            alt={primaryName}
                            width={240}
                            height={96}
                            sizes="240px"
                            {...(logoImg.unoptimized ? { unoptimized: true } : {})}
                            className={getLogoImgClass(client.id)}
                          />
                        ) : (
                          <div className="flex h-16 w-full items-center justify-center border border-[#DCE1E8] bg-[#FAFBFD] px-4 text-center">
                            <span className="text-sm font-bold text-[#0F2036]">
                              {primaryName}
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="mt-4 text-balance text-base font-bold leading-snug text-[#0F2036] transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[#244976]">
                        {primaryName}
                      </h3>
                      {shouldShowSecondaryName(primaryName, secondaryName) && (
                        <p
                          dir={isRtl ? "ltr" : "rtl"}
                          className={`mt-1 font-mono-tech text-xs leading-relaxed text-[#526071] ${
                            isRtl ? "text-right" : "text-left"
                          }`}
                        >
                          {secondaryName}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 border-t border-[#DCE1E8]/70 pt-3">
                      <p className="text-xs leading-relaxed text-[#465466] text-pretty">
                        {isRtl ? client.categoryAr : client.categoryEn}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* B. GLOBAL MANUFACTURING BRANDS */}
      {showSection("manufacturers", filteredPartners.length) && (
        <section
          id="section-manufacturers"
          data-directory-section="manufacturers"
          className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                  <Handshake className="h-4 w-4" />
                  <span>
                    {isRtl
                      ? "علامات التصنيع وتقنيات الضخ"
                      : "MANUFACTURING & TECHNICAL BRANDS"}
                  </span>
                </div>
                <h2 className="mt-2 text-balance text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                  {isRtl
                    ? "الشركات العالمية المصنعة لأنظمة الضخ والحريق والتحكم"
                    : "Global Pumping, Fire Protection & Control Manufacturers"}
                </h2>
              </div>
              <span className="font-mono-tech text-xs text-[#526071]">
                {isRtl
                  ? `${filteredPartners.length} علامات تصنيع موثقة`
                  : `${filteredPartners.length} DOCUMENTED BRANDS`}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 pt-px ps-px md:grid-cols-2 lg:grid-cols-4">
              {filteredPartners.map((partner) => {
                const primaryName = isRtl
                  ? partner.nameAr ?? partner.name
                  : partner.name;
                const secondaryName = isRtl ? partner.name : partner.nameAr;
                const logoImg = resolvePartnerImageSrc(partner.logo);
                return (
                  <article
                    key={partner.id}
                    data-entity-id={partner.id}
                    className={CARD_SURFACE_CLASSES}
                  >
                    <div>
                      <div className="mb-3">
                        <span
                          className={`inline-block border px-2.5 py-0.5 text-xs font-semibold ${
                            partner.authStatus === "expired-auth-brand-supported"
                              ? "border-amber-300 bg-amber-50 text-amber-950"
                              : partner.authStatus ===
                                  "renewal-pending-confirmation"
                                ? "border-sky-200 bg-sky-50 text-[#244976]"
                                : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036]"
                          }`}
                        >
                          {isRtl ? partner.statusBadgeAr : partner.statusBadgeEn}
                        </span>
                      </div>

                      <div className="flex h-24 w-full items-center justify-center bg-white px-4 py-2">
                        {logoImg.isValid ? (
                          <Image
                            src={logoImg.src}
                            alt={primaryName}
                            width={220}
                            height={96}
                            sizes="220px"
                            {...(logoImg.unoptimized ? { unoptimized: true } : {})}
                            className={getLogoImgClass(partner.id)}
                          />
                        ) : (
                          <span className="text-base font-semibold text-[#0F2036]">
                            {primaryName}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 text-balance text-base font-bold leading-snug text-[#0F2036]">
                        {primaryName}
                      </h3>
                      {shouldShowSecondaryName(primaryName, secondaryName) && (
                        <p
                          dir={isRtl ? "ltr" : "rtl"}
                          className={`mt-1 font-mono-tech text-xs leading-relaxed text-[#526071] ${
                            isRtl ? "text-right" : "text-left"
                          }`}
                        >
                          {secondaryName}
                        </p>
                      )}
                      <p className="mt-2 text-xs font-medium leading-relaxed text-[#244976]">
                        {isRtl ? partner.roleAr : partner.roleEn}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#465466] text-pretty">
                        {isRtl ? partner.summaryAr : partner.summaryEn}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* C. ENGINEERING CONSULTANTS */}
      {showSection("consultants", filteredConsultants.length) && (
        <section
          id="section-consultants"
          data-directory-section="consultants"
          className="border-b border-[#DCE1E8] bg-white py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                  <Compass className="h-4 w-4" />
                  <span>
                    {isRtl ? "دليل المكاتب الاستشارية" : "CONSULTANTS DIRECTORY"}
                  </span>
                </div>
                <h2 className="mt-2 text-balance text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                  {isRtl
                    ? "المكاتب الاستشارية الهندسية"
                    : "Engineering Consultants"}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#465466] text-pretty">
                  {isRtl
                    ? "مكاتب استشارية وإشراف هندسي وردت في سجل التأهيل المؤسسي أو وثائق الاعتماد الفني ومراجعة المواصفات في المشاريع."
                    : "Engineering consulting and project supervision firms documented in United Park's pre-qualification directory, technical submittals, and supervised projects."}
                </p>
              </div>
              <span className="shrink-0 font-mono-tech text-xs text-[#526071]">
                {isRtl
                  ? `${filteredConsultants.length} مكتباً استشارياً`
                  : `${filteredConsultants.length} CONSULTING FIRMS`}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 pt-px ps-px sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredConsultants.map((cons) => {
                const primaryName = isRtl ? cons.nameAr : cons.nameEn;
                const secondaryName = isRtl ? cons.nameEn : cons.nameAr;
                const cardNote = isRtl ? cons.cardNoteAr : cons.cardNoteEn;
                const logoImg = resolvePartnerImageSrc(cons.logo);
                return (
                  <article
                    key={cons.id}
                    data-entity-id={cons.id}
                    className={CARD_SURFACE_CLASSES}
                  >
                    <div>
                      <div className="flex h-24 w-full items-center justify-center bg-white px-4 py-2">
                        {logoImg.isValid ? (
                          <Image
                            src={logoImg.src}
                            alt={primaryName}
                            width={220}
                            height={96}
                            sizes="220px"
                            {...(logoImg.unoptimized ? { unoptimized: true } : {})}
                            className={getLogoImgClass(cons.id)}
                          />
                        ) : (
                          <div className="inline-flex items-center justify-center border border-[#DCE1E8] bg-[#FAFBFD] px-5 py-2.5">
                            <span className="font-mono-tech text-sm font-semibold tracking-[0.2em] text-[#244976]">
                              {cons.monogram ?? cons.id.toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="mt-3 text-balance text-sm font-bold leading-snug text-[#0F2036] transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[#244976]">
                        {primaryName}
                      </h3>
                      {shouldShowSecondaryName(primaryName, secondaryName) && (
                        <p
                          dir={isRtl ? "ltr" : "rtl"}
                          className={`mt-1 font-mono-tech text-xs leading-relaxed text-[#526071] ${
                            isRtl ? "text-right" : "text-left"
                          }`}
                        >
                          {secondaryName}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 border-t border-[#DCE1E8]/70 pt-3">
                      <p className="text-xs font-medium text-[#244976]">
                        {isRtl ? cons.categoryAr : cons.categoryEn}
                      </p>
                      {cardNote && (
                        <p className="mt-1 text-xs leading-relaxed text-[#465466] text-pretty">
                          {cardNote}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* D. CONTRACTING COMPANIES & PROJECT COLLABORATORS */}
      {showSection("contractors", filteredContractors.length) && (
        <section
          id="section-contractors"
          data-directory-section="contractors"
          className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                  <HardHat className="h-4 w-4" />
                  <span>
                    {isRtl ? "دليل المقاولات والتنفيذ" : "CONTRACTING DIRECTORY"}
                  </span>
                </div>
                <h2 className="mt-2 text-balance text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                  {isRtl
                    ? "شركات المقاولات والتعاون في المشاريع"
                    : "Contracting Companies & Project Collaborators"}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#465466] text-pretty">
                  {isRtl
                    ? "شركات مقاولات عامة وكهروميكانيكية وتنفيذ مرافق وردت ضمن سجل التعاون في ملف التأهيل وأعمال التوريد والاعتماد الفني للمشاريع."
                    : "General, civil, water infrastructure, and MEP contracting firms recorded across United Park's project collaboration directory, equipment supply records, and material submittals."}
                </p>
              </div>
              <span className="shrink-0 font-mono-tech text-xs text-[#526071]">
                {isRtl
                  ? `${filteredContractors.length} شركة مقاولات`
                  : `${filteredContractors.length} CONTRACTING FIRMS`}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 pt-px ps-px sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredContractors.map((contractor) => {
                const primaryName = isRtl
                  ? contractor.nameAr
                  : contractor.nameEn;
                const secondaryName = isRtl
                  ? contractor.nameEn
                  : contractor.nameAr;
                const cardNote = isRtl
                  ? contractor.cardNoteAr
                  : contractor.cardNoteEn;
                const logoImg = resolvePartnerImageSrc(contractor.logo);
                return (
                  <article
                    key={contractor.id}
                    data-entity-id={contractor.id}
                    className={CARD_SURFACE_CLASSES}
                  >
                    <div>
                      <div className="flex h-24 w-full items-center justify-center bg-white px-4 py-2">
                        {logoImg.isValid ? (
                          <Image
                            src={logoImg.src}
                            alt={primaryName}
                            width={220}
                            height={96}
                            sizes="220px"
                            {...(logoImg.unoptimized ? { unoptimized: true } : {})}
                            className={getLogoImgClass(contractor.id)}
                          />
                        ) : (
                          <div className="inline-flex items-center justify-center border border-[#DCE1E8] bg-[#FAFBFD] px-5 py-2.5">
                            <span className="font-mono-tech text-sm font-semibold tracking-[0.2em] text-[#244976]">
                              {contractor.monogram ?? contractor.id.toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="mt-3 text-balance text-sm font-bold leading-snug text-[#0F2036] transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[#244976]">
                        {primaryName}
                      </h3>
                      {shouldShowSecondaryName(primaryName, secondaryName) && (
                        <p
                          dir={isRtl ? "ltr" : "rtl"}
                          className={`mt-1 font-mono-tech text-xs leading-relaxed text-[#526071] ${
                            isRtl ? "text-right" : "text-left"
                          }`}
                        >
                          {secondaryName}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 border-t border-[#DCE1E8]/70 pt-3">
                      <p className="text-xs font-medium text-[#244976]">
                        {isRtl ? contractor.categoryAr : contractor.categoryEn}
                      </p>
                      {cardNote && (
                        <p className="mt-1 text-xs leading-relaxed text-[#465466] text-pretty">
                          {cardNote}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* E. GOVERNMENT ENTITIES & PUBLIC AUTHORITIES */}
      {showSection("government", filteredGov.length) && (
        <section
          id="section-government"
          data-directory-section="government"
          className="border-b border-[#DCE1E8] bg-white py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                  <Landmark className="h-4 w-4" />
                  <span>
                    {isRtl
                      ? "الجهات الحكومية والقطاع العام"
                      : "GOVERNMENT & DEFENSE AUTHORITIES"}
                  </span>
                </div>
                <h2 className="mt-2 text-balance text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                  {isRtl
                    ? "الوزارات والهيئات الحكومية والقطاعات العسكرية"
                    : "Saudi Ministries, Public Utilities & Defense Authorities"}
                </h2>
              </div>
              <span className="font-mono-tech text-xs text-[#526071]">
                {isRtl
                  ? `${filteredGov.length} جهة حكومية`
                  : `${filteredGov.length} PUBLIC AUTHORITIES`}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 pt-px ps-px sm:grid-cols-2 lg:grid-cols-3">
              {filteredGov.map((gov) => {
                const primaryName = isRtl ? gov.nameAr : gov.nameEn;
                const secondaryName = isRtl ? gov.nameEn : gov.nameAr;
                const logoImg = resolvePartnerImageSrc(gov.logo);
                return (
                  <article
                    key={gov.id}
                    data-entity-id={gov.id}
                    className={CARD_SURFACE_CLASSES}
                  >
                    <div>
                      <div className="flex h-24 w-full items-center justify-center bg-white px-4 py-2">
                        {logoImg.isValid ? (
                          <Image
                            src={logoImg.src}
                            alt={primaryName}
                            width={240}
                            height={96}
                            sizes="240px"
                            {...(logoImg.unoptimized ? { unoptimized: true } : {})}
                            className={getLogoImgClass(gov.id)}
                          />
                        ) : (
                          <div className="inline-flex items-center justify-center border border-[#DCE1E8] bg-[#FAFBFD] px-5 py-2.5">
                            <span className="font-mono-tech text-sm font-semibold tracking-[0.2em] text-[#244976]">
                              {gov.monogram ?? gov.id.toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="mt-4 text-balance text-sm font-bold leading-snug text-[#0F2036] transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[#244976]">
                        {primaryName}
                      </h3>
                      {shouldShowSecondaryName(primaryName, secondaryName) && (
                        <p
                          dir={isRtl ? "ltr" : "rtl"}
                          className={`mt-1 font-mono-tech text-xs leading-relaxed text-[#526071] ${
                            isRtl ? "text-right" : "text-left"
                          }`}
                        >
                          {secondaryName}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 border-t border-[#DCE1E8]/70 pt-3">
                      <p className="text-xs font-medium text-[#244976]">
                        {isRtl ? gov.categoryAr : gov.categoryEn}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#465466] text-pretty">
                        {isRtl ? gov.relationshipAr : gov.relationshipEn}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
