"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Landmark,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  APPLICATION_LABELS,
  CITY_LABELS,
  SECTOR_CATEGORY_LABELS,
  WORK_SCOPE_LABELS,
  hasRichCaseStudy,
  type ApplicationCategory,
  type CityKey,
  type ProjectRecord,
  type ProjectSectorCategory,
  type WorkScopeCategory,
} from "@/data/projects";
import { UI_COPY, type Locale } from "@/lib/i18n";
import { resolveProjectImageSrc } from "@/lib/validations/projects-cms";

export function ProjectsCatalog({
  locale,
  projects,
}: {
  locale: Locale;
  projects: ProjectRecord[];
}) {
  const isRtl = locale === "ar";
  const copy = UI_COPY[locale];
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<CityKey | "all">("all");
  const [selectedSector, setSelectedSector] = useState<
    ProjectSectorCategory | "all"
  >("all");
  const [selectedScope, setSelectedScope] = useState<
    WorkScopeCategory | "all"
  >("all");
  const [selectedApp, setSelectedApp] = useState<ApplicationCategory | "all">(
    "all"
  );
  const [govOnly, setGovOnly] = useState(false);
  const [photosOnly, setPhotosOnly] = useState(false);

  const [activeProject, setActiveProject] = useState<ProjectRecord | null>(
    null
  );
  const [modalPhotoIndex, setModalPhotoIndex] = useState(0);

  // Only list filter options that actually match at least 1 project in projects
  const cityKeys = useMemo(
    () =>
      (Object.keys(CITY_LABELS) as CityKey[]).filter((ck) =>
        projects.some((p) => p.cityKey === ck)
      ),
    [projects]
  );
  const sectorKeys = useMemo(
    () =>
      (Object.keys(SECTOR_CATEGORY_LABELS) as ProjectSectorCategory[]).filter(
        (sk) => projects.some((p) => p.sectorCategory === sk)
      ),
    [projects]
  );
  const scopeKeys = useMemo(
    () =>
      (Object.keys(WORK_SCOPE_LABELS) as WorkScopeCategory[]).filter((wk) =>
        projects.some((p) => p.workScopes.includes(wk))
      ),
    [projects]
  );
  const appKeys = useMemo(
    () =>
      (Object.keys(APPLICATION_LABELS) as ApplicationCategory[]).filter((ak) =>
        projects.some((p) => p.applicationCategories.includes(ak))
      ),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (selectedCity !== "all" && p.cityKey !== selectedCity) return false;
      if (selectedSector !== "all" && p.sectorCategory !== selectedSector) {
        return false;
      }
      if (selectedScope !== "all" && !p.workScopes.includes(selectedScope)) {
        return false;
      }
      if (
        selectedApp !== "all" &&
        !p.applicationCategories.includes(selectedApp)
      ) {
        return false;
      }
      if (govOnly && !p.isGovernment) return false;
      if (photosOnly && !p.hasPhoto) return false;
      if (!q) return true;
      const haystack = [
        p.code,
        p.nameEn,
        p.nameAr,
        p.locationEn,
        p.locationAr,
        p.clientEn ?? "",
        p.clientAr ?? "",
        p.consultantEn ?? "",
        p.consultantAr ?? "",
        p.scopeEn,
        p.scopeAr,
        p.products.join(" "),
        p.applicationsEn.join(" "),
        p.applicationsAr.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [
    projects,
    query,
    selectedCity,
    selectedSector,
    selectedScope,
    selectedApp,
    govOnly,
    photosOnly,
  ]);

  const photographedFiltered = useMemo(
    () => filtered.filter((p) => p.hasPhoto && Boolean(p.image)),
    [filtered]
  );
  const compactFiltered = useMemo(
    () => filtered.filter((p) => !p.hasPhoto || !p.image),
    [filtered]
  );

  const hasFilters =
    query.trim() !== "" ||
    selectedCity !== "all" ||
    selectedSector !== "all" ||
    selectedScope !== "all" ||
    selectedApp !== "all" ||
    govOnly ||
    photosOnly;

  const openModal = (project: ProjectRecord) => {
    setModalPhotoIndex(0);
    setActiveProject(project);
  };

  useEffect(() => {
    if (activeProject) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeProject]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeProject) {
        setActiveProject(null);
      }
    },
    [activeProject]
  );
  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const govCount = useMemo(
    () => projects.filter((p) => p.isGovernment).length,
    [projects]
  );
  const photoCount = useMemo(
    () => projects.filter((p) => p.hasPhoto).length,
    [projects]
  );

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-10 sm:px-6 sm:py-14 lg:px-10">
      {/* Editorial Filter & Navigation Bar */}
      <div className="border border-[#DCE1E8] bg-white p-5 sm:p-7 shadow-[0_2px_8px_rgba(15,32,54,0.02)]">
        {/* Search & Selectors */}
        <div className="grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-12 lg:items-center">
          {/* Minimalist Search Input */}
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#767E80] start-4" />
            <input
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="h-11 w-full border border-[#DCE1E8] bg-[#F7F8FA] pe-4 ps-11 text-base text-[#0F2036] placeholder:text-[#767E80] transition-colors focus:border-[#244976] focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          {/* City Filter */}
          <div className="lg:col-span-2">
            <select
              value={selectedCity}
              onChange={(e) =>
                setSelectedCity(e.target.value as CityKey | "all")
              }
              aria-label={copy.locationLabel}
              className="h-11 w-full border border-[#DCE1E8] bg-[#F7F8FA] px-3 text-base text-[#0F2036] transition-colors focus:border-[#244976] focus:bg-white focus:outline-none sm:text-sm"
            >
              <option value="all">{copy.allCities}</option>
              {cityKeys.map((ck) => (
                <option key={ck} value={ck}>
                  {isRtl ? CITY_LABELS[ck].ar : CITY_LABELS[ck].en}
                </option>
              ))}
            </select>
          </div>

          {/* Sector Category Filter */}
          <div className="lg:col-span-3">
            <select
              value={selectedSector}
              onChange={(e) =>
                setSelectedSector(
                  e.target.value as ProjectSectorCategory | "all"
                )
              }
              aria-label={isRtl ? "تصنيف القطاع" : "Sector"}
              className="h-11 w-full border border-[#DCE1E8] bg-[#F7F8FA] px-3 text-base text-[#0F2036] transition-colors focus:border-[#244976] focus:bg-white focus:outline-none sm:text-sm"
            >
              <option value="all">
                {isRtl ? "جميع القطاعات المستفيدة" : "All Client Sectors"}
              </option>
              {sectorKeys.map((sk) => (
                <option key={sk} value={sk}>
                  {isRtl
                    ? SECTOR_CATEGORY_LABELS[sk].ar
                    : SECTOR_CATEGORY_LABELS[sk].en}
                </option>
              ))}
            </select>
          </div>

          {/* Application Category Filter */}
          <div className="lg:col-span-2">
            <select
              value={selectedApp}
              onChange={(e) =>
                setSelectedApp(e.target.value as ApplicationCategory | "all")
              }
              aria-label={copy.applicationLabel}
              className="h-11 w-full border border-[#DCE1E8] bg-[#F7F8FA] px-3 text-base text-[#0F2036] transition-colors focus:border-[#244976] focus:bg-white focus:outline-none sm:text-sm"
            >
              <option value="all">{copy.allApps}</option>
              {appKeys.map((ak) => (
                <option key={ak} value={ak}>
                  {isRtl ? APPLICATION_LABELS[ak].ar : APPLICATION_LABELS[ak].en}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Engineering Scope Quick Filter Tabs */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE1E8]/70 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="me-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#767E80]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{isRtl ? "نطاق الأعمال:" : "Work Scope:"}</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedScope("all")}
              className={`min-h-[44px] px-3 py-1.5 text-xs font-medium transition-[color,background-color,transform] duration-150 active:scale-[0.98] sm:min-h-[34px] ${
                selectedScope === "all"
                  ? "bg-[#244976] text-white"
                  : "bg-[#F7F8FA] text-[#465466] hover:bg-[#EEF2F6] hover:text-[#0F2036]"
              }`}
            >
              {isRtl ? "الكل" : "All"}
            </button>
            {scopeKeys.map((wk) => (
              <button
                key={wk}
                type="button"
                onClick={() => setSelectedScope(wk)}
                className={`min-h-[44px] px-3 py-1.5 text-xs font-medium transition-[color,background-color,transform] duration-150 active:scale-[0.98] sm:min-h-[34px] ${
                  selectedScope === wk
                    ? "bg-[#244976] text-white"
                    : "bg-[#F7F8FA] text-[#465466] hover:bg-[#EEF2F6] hover:text-[#0F2036]"
                }`}
              >
                {isRtl ? WORK_SCOPE_LABELS[wk].ar : WORK_SCOPE_LABELS[wk].en}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles & Count Ledger */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE1E8]/60 pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setGovOnly((v) => !v)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.98] sm:min-h-[38px] ${
                govOnly
                  ? "border-[#244976] bg-[#EEF3F8] text-[#0F2036]"
                  : "border-[#DCE1E8] bg-white text-[#465466] hover:border-[#244976]/50"
              }`}
            >
              <Landmark className="h-3.5 w-3.5 text-[#244976]" />
              <span>
                {isRtl
                  ? `القطاع الحكومي والمرافق العامة (${govCount})`
                  : `Government, Defense & Public Sector (${govCount})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPhotosOnly((v) => !v)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.98] sm:min-h-[38px] ${
                photosOnly
                  ? "border-[#244976] bg-[#EEF3F8] text-[#0F2036]"
                  : "border-[#DCE1E8] bg-white text-[#465466] hover:border-[#244976]/50"
              }`}
            >
              <Camera className="h-3.5 w-3.5 text-[#244976]" />
              <span>
                {isRtl
                  ? `الموثقة بالصور الميدانية (${photoCount})`
                  : `With Site Photography (${photoCount})`}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="font-medium text-[#465466]">
              {copy.showingCount(filtered.length, projects.length)}
            </span>
            {photographedFiltered.length > 6 && compactFiltered.length > 0 && (
              <a
                href="#compact-project-registry"
                className="font-semibold text-[#244976] hover:underline max-lg:inline-flex max-lg:min-h-[44px] max-lg:items-center"
              >
                {isRtl
                  ? `السجلات الهندسية الإضافية (${compactFiltered.length}) ↓`
                  : `Additional Registry (${compactFiltered.length}) ↓`}
              </a>
            )}
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCity("all");
                  setSelectedSector("all");
                  setSelectedScope("all");
                  setSelectedApp("all");
                  setGovOnly(false);
                  setPhotosOnly(false);
                }}
                className="font-semibold text-[#244976] hover:underline"
              >
                {copy.clearFilters}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Projects Portfolio Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 border border-[#DCE1E8] bg-white p-14 text-center text-sm text-[#465466]">
          {copy.noResults}
        </div>
      ) : (
        <>
          {/* Photographed Flagship Portfolio Grid */}
          {photographedFiltered.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {photographedFiltered.map((project, idx) => {
                const isCompleted = project.completionState === "completed";
                const richCaseStudy = hasRichCaseStudy(project);
                const cardImgResolved = resolveProjectImageSrc(project.image);

                return (
                  <article
                    key={project.id}
                    className="group flex flex-col overflow-hidden border border-[#DCE1E8] bg-white transition-all duration-300 hover:border-[#244976]/60 hover:shadow-[0_12px_32px_rgba(15,32,54,0.06)]"
                  >
                    <button
                      type="button"
                      onClick={() => openModal(project)}
                      className="flex h-full flex-col text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[#244976]"
                    >
                      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#EFF2F5]">
                        {cardImgResolved && (
                          <Image
                            src={cardImgResolved.src}
                            alt={isRtl ? project.nameAr : project.nameEn}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                            priority={idx < 3}
                            {...(cardImgResolved.unoptimized ? { unoptimized: true } : {})}
                          />
                        )}
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0F2036]/75 to-transparent" />
                        <div className="absolute top-3 flex items-center gap-2 start-3">
                          <span className="border border-white/25 bg-[#0F2036]/85 px-2.5 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-xs">
                            {project.code}
                          </span>
                          {project.images.length > 1 && (
                            <span className="inline-flex items-center gap-1 border border-white/25 bg-[#0F2036]/85 px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] text-white backdrop-blur-xs">
                              <Camera className="h-3 w-3" />
                              {project.images.length}
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-3 flex items-center justify-between gap-2 inset-x-3">
                          <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold tracking-wider text-white line-clamp-1">
                            {project.products.slice(0, 2).join(" · ")}
                          </p>
                        </div>
                      </div>

                      {/* Refined Editorial Content & Hierarchy */}
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#767E80]">
                            <span className="inline-flex items-center gap-1.5 line-clamp-1">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#244976]" />
                              <span>
                                {isRtl ? project.locationAr : project.locationEn}
                              </span>
                            </span>
                            {project.isGovernment && (
                              <span className="shrink-0 border border-[#244976]/20 bg-[#EEF3F8] px-2 py-0.5 text-[12px] sm:text-[10px] font-semibold text-[#244976]">
                                {isRtl ? "قطاع عام / مرافق" : "PUBLIC"}
                              </span>
                            )}
                          </div>

                          {/* Commanding Project Title */}
                          <h2 className="mt-2.5 text-base font-semibold leading-snug text-[#0F2036] transition-colors group-hover:text-[#244976] sm:text-lg">
                            {isRtl ? project.nameAr : project.nameEn}
                          </h2>
                          <p className="mt-1 text-xs text-[#767E80] line-clamp-1">
                            {isRtl ? project.nameEn : project.nameAr}
                          </p>

                          {project.clientEn && (
                            <p className="mt-2 flex items-center gap-1.5 text-xs text-[#465466] line-clamp-1">
                              <Building2 className="h-3.5 w-3.5 shrink-0 text-[#767E80]" />
                              <span>
                                {isRtl
                                  ? project.clientAr ?? project.clientEn
                                  : project.clientEn}
                              </span>
                            </p>
                          )}
                        </div>

                        {/* Footer Strip */}
                        <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#DCE1E8]/70 pt-3.5">
                          <span className="text-[12px] sm:text-[10.5px] font-medium text-[#465466]">
                            {isCompleted
                              ? isRtl
                                ? "منجز"
                                : "Completed"
                              : isRtl
                              ? "ضمن سجل المشاريع"
                              : "Project Record"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#244976]">
                            <span>
                              {richCaseStudy
                                ? isRtl
                                  ? "معاينة / ملف المشروع"
                                  : "Case Study"
                                : isRtl
                                ? "تفاصيل السجل"
                                : "Details"}
                            </span>
                            <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                          </span>
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          )}

          {/* Editorial Compact Registry Grid for Non-Photographed Records */}
          {compactFiltered.length > 0 && (
            <section
              id="compact-project-registry"
              aria-label={
                isRtl
                  ? "سجل المشاريع وحزم الأعمال"
                  : "Engineering Project & Work-Package Registry"
              }
              className={photographedFiltered.length > 0 ? "mt-12" : "mt-8"}
            >
              {photographedFiltered.length > 0 && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] pb-3.5">
                  <h2 className="text-lg font-semibold text-[#0F2036] sm:text-xl">
                    {isRtl
                      ? "سجل المشاريع وحزم الأعمال الإضافية"
                      : "Additional Project & Work-Package Registry"}
                  </h2>
                  <span className="border border-[#DCE1E8] bg-white px-3 py-1 font-mono-tech text-xs font-medium text-[#465466]">
                    {isRtl
                      ? `${compactFiltered.length} سجلاً هندسياً`
                      : `${compactFiltered.length} Registry Entries`}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {compactFiltered.map((project) => {
                  const sectorLabel =
                    SECTOR_CATEGORY_LABELS[project.sectorCategory];
                  const isCompleted = project.completionState === "completed";

                  return (
                    <article
                      key={project.id}
                      className="group flex flex-col border border-[#DCE1E8] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#244976]/60 hover:shadow-[0_10px_24px_rgba(15,32,54,0.05)]"
                    >
                      <button
                        type="button"
                        onClick={() => openModal(project)}
                        className="flex h-full flex-col text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[#244976]"
                      >
                        {/* Band 1 — Metadata Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE1E8]/80 bg-[#F7F8FA] px-5 py-2.5">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="shrink-0 border border-[#DCE1E8] bg-white px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10.5px] font-semibold uppercase tracking-wider text-[#0F2036]">
                              {project.code}
                            </span>
                            <span className="truncate text-[12px] sm:text-[11.5px] font-medium text-[#244976]">
                              {isRtl ? sectorLabel.ar : sectorLabel.en}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            {project.isGovernment && (
                              <span className="border border-[#244976]/20 bg-[#EEF3F8] px-2 py-0.5 text-[12px] sm:text-[10px] font-semibold text-[#244976]">
                                {isRtl ? "قطاع عام / مرافق" : "PUBLIC"}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-[12px] sm:text-[11.5px] font-medium text-[#465466]">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#244976]" />
                              <span>
                                {isRtl
                                  ? CITY_LABELS[project.cityKey].ar
                                  : CITY_LABELS[project.cityKey].en}
                              </span>
                            </span>
                          </div>
                        </div>

                        {/* Band 2 — Title, Entity & Engineering Specs */}
                        <div className="flex flex-1 flex-col justify-between px-5 py-4">
                          <div>
                            <h3 className="text-[15px] font-semibold leading-snug text-[#0F2036] transition-colors group-hover:text-[#244976] sm:text-base">
                              {isRtl ? project.nameAr : project.nameEn}
                            </h3>
                            {project.clientEn && (
                              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#465466]">
                                <Building2 className="h-3.5 w-3.5 shrink-0 text-[#767E80]" />
                                <span className="line-clamp-1">
                                  {isRtl
                                    ? project.clientAr ?? project.clientEn
                                    : project.clientEn}
                                </span>
                              </p>
                            )}
                          </div>

                          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                            {project.workScopes.slice(0, 2).map((ws) => (
                              <span
                                key={ws}
                                className="border border-[#DCE1E8] bg-[#F7F8FA] px-2.5 py-0.5 text-[12px] sm:text-[10.5px] font-medium text-[#0F2036]"
                              >
                                {isRtl
                                  ? WORK_SCOPE_LABELS[ws].ar
                                  : WORK_SCOPE_LABELS[ws].en}
                              </span>
                            ))}
                            {project.products[0] && (
                              <span className="border border-[#DCE1E8]/80 bg-white px-2.5 py-0.5 font-mono-tech text-[12px] sm:text-[10.5px] font-medium text-[#244976] line-clamp-1">
                                {project.products.slice(0, 2).join(" · ")}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Band 3 — Action & Status Footer */}
                        <div className="flex items-center justify-between gap-2 border-t border-[#DCE1E8]/70 px-5 py-2.5">
                          <span className="inline-flex items-center gap-1 text-[12px] sm:text-[11px] font-medium text-[#465466]">
                            {isCompleted ? (
                              <>
                                <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                                <span>{isRtl ? "منجز" : "Completed"}</span>
                              </>
                            ) : (
                              <span className="text-[#767E80]">
                                {isRtl ? "ضمن سجل المشاريع" : "Project Record"}
                              </span>
                            )}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#244976]">
                            <span>
                              {isRtl ? "تفاصيل المشروع" : "View Record"}
                            </span>
                            <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                          </span>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* High-End Architectural Case Study Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F2036]/75 backdrop-blur-xs sm:items-center sm:p-5"
            onClick={() => setActiveProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden border border-[#DCE1E8] bg-white pb-[env(safe-area-inset-bottom,0px)] shadow-2xl sm:max-h-[88dvh] sm:pb-0"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Sticky Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-[#DCE1E8] bg-[#F7F8FA] px-6 py-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#465466]">
                  <span className="border border-[#DCE1E8] bg-white px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold text-[#0F2036]">
                    {activeProject.code}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#244976]" />
                    <span>
                      {isRtl
                        ? activeProject.locationAr
                        : activeProject.locationEn}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label={copy.close}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#DCE1E8] bg-white text-[#0F2036] transition-all hover:border-[#244976] hover:text-[#244976] active:scale-95 sm:h-9 sm:w-9"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Content Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain">
                {/* Multi-Photo Gallery Presentation */}
                {activeProject.hasPhoto && activeProject.images.length > 0 && (
                  <div className="border-b border-[#DCE1E8] bg-[#EFF2F5]">
                    <div className="relative aspect-[16/10] w-full">
                      {(() => {
                        const activeAsset =
                          activeProject.images[modalPhotoIndex] ??
                          activeProject.images[0];
                        const resolved = resolveProjectImageSrc(activeAsset?.src);
                        if (!resolved) return null;
                        return (
                          <Image
                            src={resolved.src}
                            alt={isRtl ? activeAsset.altAr : activeAsset.altEn}
                            fill
                            sizes="(max-width: 768px) 100vw, 768px"
                            className="object-cover"
                            {...(resolved.unoptimized ? { unoptimized: true } : {})}
                          />
                        );
                      })()}
                    </div>
                    {activeProject.images.length > 1 && (
                      <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain border-t border-[#DCE1E8] bg-white p-3">
                        {activeProject.images.map((img, i) => {
                          const thumbResolved = resolveProjectImageSrc(img.src);
                          return (
                          <button
                            key={img.src}
                            type="button"
                            onClick={() => setModalPhotoIndex(i)}
                            className={`relative h-14 w-20 shrink-0 snap-start overflow-hidden border-2 transition-all ${
                              modalPhotoIndex === i
                                ? "border-[#244976]"
                                : "border-transparent opacity-70 hover:opacity-100"
                            }`}
                          >
                            {thumbResolved && (
                              <Image
                                src={thumbResolved.src}
                                alt={isRtl ? img.altAr : img.altEn}
                                fill
                                sizes="80px"
                                className="object-cover"
                                {...(thumbResolved.unoptimized ? { unoptimized: true } : {})}
                              />
                            )}
                          </button>
                        );})}
                      </div>
                    )}
                  </div>
                )}

                {/* Architectural Case Details */}
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border border-[#DCE1E8] bg-[#F7F8FA] px-2.5 py-0.5 text-[12px] sm:text-[11px] font-medium text-[#244976]">
                      {isRtl
                        ? SECTOR_CATEGORY_LABELS[activeProject.sectorCategory].ar
                        : SECTOR_CATEGORY_LABELS[activeProject.sectorCategory].en}
                    </span>
                    {activeProject.completionState === "completed" && (
                      <span className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[12px] sm:text-[11px] font-medium text-emerald-900">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{isRtl ? "منجز" : "Completed"}</span>
                      </span>
                    )}
                  </div>

                  <h3
                    id="project-modal-title"
                    className="mt-3 text-2xl font-semibold text-[#0F2036] sm:text-3xl"
                  >
                    {isRtl ? activeProject.nameAr : activeProject.nameEn}
                  </h3>
                  <p className="mt-1 text-sm text-[#767E80]">
                    {isRtl ? activeProject.nameEn : activeProject.nameAr}
                  </p>

                  {/* Scope Description */}
                  <div className="mt-5 border-s-2 border-[#244976] bg-[#F7F8FA] p-4 text-sm leading-relaxed text-[#465466]">
                    {isRtl ? activeProject.scopeAr : activeProject.scopeEn}
                  </div>

                  <dl className="mt-6 grid grid-cols-1 gap-px border border-[#DCE1E8] bg-[#DCE1E8] sm:grid-cols-2">
                    <div className="bg-white p-5">
                      <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {copy.locationLabel}
                      </dt>
                      <dd className="mt-1.5 text-sm font-medium text-[#0F2036]">
                        {isRtl
                          ? activeProject.locationAr
                          : activeProject.locationEn}
                      </dd>
                    </div>

                    <div className="bg-white p-5">
                      <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {copy.productsLabel}
                      </dt>
                      <dd className="mt-1.5 font-mono-tech text-sm font-semibold text-[#244976]">
                        {activeProject.products.join(" · ")}
                      </dd>
                    </div>

                    {activeProject.clientEn && (
                      <div
                        className={`bg-white p-5 ${
                          !activeProject.consultantEn ? "sm:col-span-2" : ""
                        }`}
                      >
                        <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                          {isRtl ? "الجهة / المالك" : "CLIENT / AUTHORITY"}
                        </dt>
                        <dd className="mt-1.5 text-sm font-medium text-[#0F2036]">
                          {isRtl
                            ? activeProject.clientAr ?? activeProject.clientEn
                            : activeProject.clientEn}
                        </dd>
                      </div>
                    )}

                    {activeProject.consultantEn && (
                      <div
                        className={`bg-white p-5 ${
                          !activeProject.clientEn ? "sm:col-span-2" : ""
                        }`}
                      >
                        <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                          {isRtl ? "الاستشاري / الجهة المشرفة" : "CONSULTANT / SUPERVISION"}
                        </dt>
                        <dd className="mt-1.5 text-sm font-medium text-[#0F2036]">
                          {isRtl
                            ? activeProject.consultantAr ??
                              activeProject.consultantEn
                            : activeProject.consultantEn}
                        </dd>
                      </div>
                    )}

                    <div className="bg-white p-5 sm:col-span-2">
                      <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {copy.applicationLabel}
                      </dt>
                      <dd className="mt-2.5 flex flex-wrap gap-2">
                        {(isRtl
                          ? activeProject.applicationsAr
                          : activeProject.applicationsEn
                        ).map((a) => (
                          <span
                            key={a}
                            className="border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-1 text-xs font-medium text-[#0F2036]"
                          >
                            {a}
                          </span>
                        ))}
                      </dd>
                    </div>

                    <div className="bg-white p-5 sm:col-span-2">
                      <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {isRtl ? "القطاع الهندسي المنفذ" : "EXECUTING DIVISION"}
                      </dt>
                      <dd className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#0F2036]">
                        {activeProject.divisions.map((div) => (
                          <span
                            key={div}
                            className="border border-[#DCE1E8] bg-[#F7F8FA] px-2.5 py-1 font-medium"
                          >
                            {div === "park-pumps"
                              ? isRtl
                                ? "شركة بارك لحلول وأنظمة ضخ المياه"
                                : "Park Water Pumping Solutions"
                              : isRtl
                              ? "شركة بارك للمقاولات العامة والإلكتروميكانيكا"
                              : "Park General Contracting & MEP"}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>

                  {hasRichCaseStudy(activeProject) && (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE1E8] pt-5">
                      <Link
                        href={`/${locale}/projects/${activeProject.slug}`}
                        className="inline-flex items-center gap-2 bg-[#244976] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B385C]"
                      >
                        <span>
                          {isRtl
                            ? "فتح صفحة المشروع الكاملة"
                            : "Open Full Case Study Page"}
                        </span>
                        <Arrow className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/${locale}/request-service`}
                        className="inline-flex items-center gap-2 border border-[#DCE1E8] px-4 py-2.5 text-xs font-semibold text-[#0F2036] hover:border-[#244976]"
                      >
                        {copy.requestService}
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
