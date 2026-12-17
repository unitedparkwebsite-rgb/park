import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import {
  CLIENT_COMMITMENTS,
  CLIENTS,
  COMPANY_INFO,
  ENGINEERING_APPLICATIONS,
  GROUP_SECTORS,
  PARTNERS,
  type ClientInfo,
  type PartnerInfo,
} from "@/data/company";
import { PROJECTS, type ProjectRecord } from "@/data/projects";
import {
  UI_COPY,
  formatViewProjectsLabel,
  type Locale,
} from "@/lib/i18n";
import { resolveProjectImageSrc } from "@/lib/validations/projects-cms";
import { resolvePartnerImageSrc } from "@/lib/validations/partners-cms";
import {
  Reveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/MotionProvider";
import { KingdomPresenceMap } from "@/components/KingdomPresenceMap";
import {
  SectorCardVisual,
  SectorInteractiveCard,
} from "@/components/SectorCardVisual";

export function HomeSections({
  locale,
  projects = PROJECTS,
  clients = CLIENTS,
  partners = PARTNERS,
}: {
  locale: Locale;
  projects?: ProjectRecord[];
  clients?: readonly ClientInfo[];
  partners?: readonly PartnerInfo[];
}) {
  const isRtl = locale === "ar";
  const copy = UI_COPY[locale];
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const featuredProjects = projects.filter((p) => p.featured);
  const leadProject = featuredProjects[0];
  const secondaryProjects = featuredProjects.slice(1, 7);
  const viewProjectsText = formatViewProjectsLabel(locale, projects.length);
  const leadImgResolved = leadProject
    ? resolveProjectImageSrc(leadProject.image)
    : null;

  return (
    <>
      {/* 1. CORPORATE HERITAGE & REGIONAL FOOTPRINT */}
      <section className="border-b border-[#DCE1E8] bg-white">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Year Anchor & Footprint */}
          <div className="border-b border-[#DCE1E8] p-6 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-e lg:py-20 lg:pe-12 lg:ps-10">
            <Reveal>
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                {isRtl ? "نبذة عن المجموعة" : "CORPORATE HERITAGE"}
              </p>
              <div className="mt-5 flex flex-col items-start gap-2 sm:flex-row sm:items-baseline sm:gap-4 lg:flex-col lg:items-start lg:gap-2 xl:flex-row xl:items-baseline xl:gap-4">
                <span className="font-mono-tech text-5xl font-semibold tracking-tight text-[#0F2036] sm:text-6xl">
                  1989
                </span>
                <span className="text-sm font-medium text-[#767E80]">
                  {isRtl ? "تأسست في جدة · تغطية شاملة لكافة مناطق المملكة" : "Founded in Jeddah · Nationwide Coverage"}
                </span>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[#465466]">
                {isRtl
                  ? "تخدم مجموعة بارك المتحدة عملاءها عبر مقرها الرئيسي بجدة وفرعها بالرياض وورشتي الصيانة المركزية بمكة المكرمة والرياض، مع تغطية هندسية وميدانية للمنطقة الشرقية وكافة مناطق المملكة."
                  : "United Park Group serves clients from its corporate headquarters in Jeddah, Riyadh branch, and central maintenance workshops in Makkah and Riyadh, with field engineering coverage across the Eastern Province and all Saudi regions."}
              </p>

              {/* Verified Locations Badges */}
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-mono-tech">
                <span className="inline-flex items-center gap-1.5 border border-amber-300 bg-amber-50 px-2.5 py-1 font-semibold text-amber-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  {isRtl ? "المقر الرئيسي: جدة" : "HQ: Jeddah"}
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[#244976]/30 bg-[#EEF3F8] px-2.5 py-1 font-semibold text-[#244976]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#244976]" />
                  {isRtl ? "فرع الرياض" : "Riyadh Branch"}
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[#244976]/30 bg-[#EEF3F8] px-2.5 py-1 font-semibold text-[#244976]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#244976]" />
                  {isRtl ? "التغطية الشرقية والجنوبية" : "Eastern & Southern Coverage"}
                </span>
                <span className="inline-flex items-center gap-1.5 border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {isRtl ? "13 منطقة إدارية" : "13 Regions"}
                </span>
              </div>

              {/* Key Coverage Cities */}
              <div className="mt-4">
                <p className="font-mono-tech text-[12px] sm:text-[10px] uppercase tracking-wider text-[#767E80]">
                  {isRtl ? "مواقع المشاريع المنفذة:" : "DOCUMENTED PROJECT LOCATIONS:"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(isRtl ? COMPANY_INFO.citiesAr : COMPANY_INFO.citiesEn).map((city) => (
                    <span
                      key={city}
                      className="border border-[#DCE1E8] bg-[#F7F8FA] px-2 py-0.5 text-[12px] sm:text-[11px] font-medium text-[#465466]"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Who We Are + Mission */}
          <div className="p-6 sm:p-10 lg:col-span-7 lg:py-20 lg:pe-10 lg:ps-12">
            <Reveal delay={0.06}>
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                {isRtl ? "الهوية والرؤية" : "IDENTITY & VISION"}
              </p>
              <h2 className="mt-4 text-2xl font-semibold leading-snug tracking-tight text-[#0F2036] sm:text-3xl">
                {isRtl ? COMPANY_INFO.nameAr : COMPANY_INFO.nameEn}
              </h2>
              <p className="mt-4 text-sm leading-[1.85] text-[#465466]">
                {isRtl ? COMPANY_INFO.whoWeAreAr : COMPANY_INFO.whoWeAreEn}
              </p>
              <div className="mt-7 grid grid-cols-1 gap-5 border-t border-[#DCE1E8] pt-7 sm:grid-cols-2">
                <div className="border border-transparent p-3 transition-colors hover:border-[#DCE1E8] hover:bg-[#F7F8FA]/60">
                  <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-widest text-[#767E80]">
                    {isRtl ? "الرؤية" : "VISION"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#0F2036]">
                    {isRtl ? COMPANY_INFO.visionAr : COMPANY_INFO.visionEn}
                  </p>
                </div>
                <div className="border border-transparent p-3 transition-colors hover:border-[#DCE1E8] hover:bg-[#F7F8FA]/60">
                  <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-widest text-[#767E80]">
                    {isRtl ? "الرسالة" : "MISSION"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#0F2036]">
                    {isRtl ? COMPANY_INFO.missionAr : COMPANY_INFO.missionEn}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. THREE SECTORS MATRIX */}
      <section className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-14 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                  {isRtl ? "قطاعات الأعمال التخصصية" : "SPECIALIZED BUSINESS SECTORS"}
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F2036] sm:text-4xl">
                  {isRtl
                    ? "القطاعات الثلاثة لمجموعة بارك المتحدة"
                    : "The Three Pillars of United Park Group"}
                </h2>
              </div>
              <span className="font-mono-tech text-xs text-[#767E80]">
                {isRtl ? "3 قطاعات هندسية متكاملة" : "03 INTEGRATED DIVISIONS"}
              </span>
            </div>
          </Reveal>

          <div className="mt-8 space-y-4">
            {GROUP_SECTORS.map((sector, idx) => (
              <Reveal key={sector.id} delay={idx * 0.08} duration={0.55}>
                <SectorInteractiveCard className="group grid grid-cols-1 border border-[#DCE1E8] bg-white transition-[border-color,box-shadow] duration-200 hover:border-[#244976] hover:shadow-[0_8px_30px_rgba(15,32,54,0.06)] lg:grid-cols-12">
                  {/* Code & Sector Name */}
                  <div className="flex flex-col justify-between border-b border-[#DCE1E8] p-6 sm:p-8 lg:col-span-4 lg:border-b-0 lg:border-e">
                    <div>
                      <span className="font-mono-tech text-xs font-semibold text-[#244976]">
                        {sector.code}
                      </span>
                      <h3 className="mt-2 text-xl font-bold leading-snug text-[#0F2036] transition-colors group-hover:text-[#244976] sm:text-2xl">
                        {isRtl ? sector.nameAr : sector.nameEn}
                      </h3>
                    </div>
                    <div className="mt-6">
                      <Link
                        href={`/${locale}/businesses/${sector.slug}`}
                        className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-2 border border-[#244976] px-4 py-2.5 sm:py-2 text-xs font-semibold text-[#244976] transition-[color,background-color] duration-200 hover:bg-[#244976] hover:text-white"
                      >
                        <span>{copy.viewSector}</span>
                        <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                      </Link>
                    </div>
                  </div>

                  {/* Description & Highlights */}
                  <div className="flex flex-col justify-center border-b border-[#DCE1E8] p-6 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-e">
                    <p className="text-[15px] font-medium leading-relaxed text-[#0F2036]">
                      {isRtl ? sector.taglineAr : sector.taglineEn}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#465466]">
                      {isRtl ? sector.descriptionAr : sector.descriptionEn}
                    </p>
                    <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-[#DCE1E8]/80 pt-4 text-xs text-[#465466]">
                      {(isRtl ? sector.highlightsAr : sector.highlightsEn).map(
                        (item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#244976] transition-transform duration-300 group-hover:scale-125" />
                            <span>{item}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  {/* Interactive On-Demand Cinematic Preview */}
                  <div className="lg:col-span-3">
                    <SectorCardVisual
                      sectorId={sector.id}
                      name={isRtl ? sector.nameAr : sector.nameEn}
                      code={sector.code}
                      image={sector.image}
                      videoSrc={
                        sector.id === "park-pumps"
                          ? "/media/scene-01-pumps.mp4"
                          : sector.id === "park-contracting"
                          ? "/media/scene-02-contracting.mp4"
                          : "/media/scene-03-real-estate.mp4"
                      }
                      posterSrc={
                        sector.id === "park-pumps"
                          ? "/media/film-scene-01-pumps.jpg"
                          : sector.id === "park-contracting"
                          ? "/media/film-scene-02-contracting.jpg"
                          : "/media/film-scene-03-realestate.jpg"
                      }
                      isRtl={isRtl}
                    />
                  </div>
                </SectorInteractiveCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. KINGDOM PRESENCE & NATIONWIDE REACH (3D ISOMETRIC SAUDI ARABIA MAP) */}
      <KingdomPresenceMap locale={locale} />

      {/* 4. ENGINEERING APPLICATIONS MATRIX */}
      <section className="overflow-hidden bg-[#0F2036] bg-architectural-grid-dark py-14 text-white sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
          <Reveal>
            <div className="grid grid-cols-1 gap-5 border-b border-white/15 pb-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B4B8BB]">
                  {isRtl
                    ? "النطاقات الهندسية — بارك للمضخات"
                    : "ENGINEERING DOMAINS · PARK PUMPS"}
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-4xl">
                  {isRtl
                    ? "تطبيقات الضخ ومعالجة المياه المعتمدة"
                    : "Core Fluid & Pumping Engineering Applications"}
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-[#E2E4E3]/80 lg:col-span-5">
                {isRtl
                  ? "تغطي حلولنا الموثّقة ستة مجالات تشغيلية رئيسية للمباني التجارية والمستشفيات والمنشآت الصناعية والمشاريع الزراعية."
                  : "Documented electromechanical systems engineered across six critical water, thermal, and pressure domains."}
              </p>
            </div>
          </Reveal>

          <StaggerContainer
            staggerDelay={0.05}
            className="mt-8 grid grid-cols-1 gap-px border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-3"
          >
            {ENGINEERING_APPLICATIONS.map((app) => (
              <StaggerItem key={app.code} className="h-full">
                <div className="group flex h-full flex-col justify-between bg-[#0F2036] p-6 transition-colors duration-200 hover:bg-[#142842] sm:p-7">
                  <div>
                    <span className="font-mono-tech text-xs text-[#B4B8BB] transition-colors group-hover:text-white">
                      {app.code}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold text-white transition-colors group-hover:text-white">
                      {isRtl ? app.titleAr : app.titleEn}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#E2E4E3]/75">
                      {isRtl ? app.descAr : app.descEn}
                    </p>
                  </div>
                  <div className="mt-6 h-px w-10 bg-[#244976] transition-[width,background-color] duration-200 group-hover:w-16 group-hover:bg-[#3B82F6]/70" />
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 5. FEATURED PROJECTS SHOWCASE */}
      <section className="border-b border-[#DCE1E8] bg-white py-14 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-5 border-b border-[#DCE1E8] pb-8 md:flex-row md:items-end">
              <div>
                <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                  {isRtl ? "سجل الإنجازات المختارة" : "FEATURED PROJECTS"}
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F2036] sm:text-4xl">
                  {isRtl
                    ? "مشاريع بارزة من سجل المجموعة"
                    : "Selected Landmark Installations Across Saudi Arabia"}
                </h2>
              </div>
              <Link
                href={`/${locale}/projects`}
                className="group inline-flex h-11 shrink-0 items-center gap-2 bg-[#244976] px-5 text-sm font-semibold text-white transition-all hover:bg-[#1B385C] hover:shadow-sm"
              >
                <span>{viewProjectsText}</span>
                <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>
            </div>
          </Reveal>

          {/* Lead Flagship Project */}
          {leadProject && (
            <Reveal delay={0.05} duration={0.6}>
              <Link
                href={`/${locale}/projects`}
                className="group mt-8 grid grid-cols-1 border border-[#DCE1E8] bg-[#F7F8FA] transition-all duration-300 hover:border-[#244976] hover:shadow-[0_12px_32px_rgba(15,32,54,0.06)] lg:grid-cols-12"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#EFF2F5] lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
                  {leadImgResolved && (
                    <Image
                      src={leadImgResolved.src}
                      alt={isRtl ? leadProject.nameAr : leadProject.nameEn}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                      {...(leadImgResolved.unoptimized ? { unoptimized: true } : {})}
                    />
                  )}
                  <span className="font-mono-tech absolute start-4 top-4 bg-[#0F2036]/85 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                    {isRtl ? "مشروع استراتيجي رئيسي" : "FLAGSHIP INSTALLATION"}
                  </span>
                </div>
                <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#244976]">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {isRtl ? leadProject.locationAr : leadProject.locationEn}
                      </span>
                    </div>
                    <h3 className="mt-3 text-2xl font-semibold text-[#0F2036] transition-colors group-hover:text-[#244976] sm:text-3xl">
                      {isRtl ? leadProject.nameAr : leadProject.nameEn}
                    </h3>
                    <p className="mt-1 text-sm text-[#767E80]">
                      {isRtl ? leadProject.nameEn : leadProject.nameAr}
                    </p>

                    <div className="mt-6 border-t border-[#DCE1E8] pt-5">
                      <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {copy.productsLabel}
                      </p>
                      <p className="mt-1.5 font-mono-tech text-sm font-semibold text-[#244976]">
                        {leadProject.products.join(" · ")}
                      </p>
                    </div>

                    <div className="mt-5">
                      <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {copy.applicationLabel}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(isRtl
                          ? leadProject.applicationsAr
                          : leadProject.applicationsEn
                        ).map((app) => (
                          <span
                            key={app}
                            className="border border-[#DCE1E8] bg-white px-2.5 py-1 text-xs font-medium text-[#0F2036]"
                          >
                            {app}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center gap-2 text-xs font-semibold text-[#244976]">
                    <span>
                      {isRtl
                        ? "استعراض في أرشيف المشاريع"
                        : "View in Projects Archive"}
                    </span>
                    <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                  </div>
                </div>
              </Link>
            </Reveal>
          )}

          {/* Secondary Featured Grid */}
          <StaggerContainer
            staggerDelay={0.05}
            className="mt-6 grid grid-cols-1 gap-px border border-[#DCE1E8] bg-[#DCE1E8] md:grid-cols-2 lg:grid-cols-3"
          >
            {secondaryProjects.map((proj) => {
              const secImgResolved = resolveProjectImageSrc(proj.image);
              return (
              <StaggerItem key={proj.code} className="h-full">
                <Link
                  href={`/${locale}/projects`}
                  className="group flex h-full flex-col bg-white transition-all duration-300 hover:bg-[#F9FAFC]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#EFF2F5]">
                    {secImgResolved && (
                      <Image
                        src={secImgResolved.src}
                        alt={isRtl ? proj.nameAr : proj.nameEn}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        {...(secImgResolved.unoptimized ? { unoptimized: true } : {})}
                      />
                    )}
                    <span className="font-mono-tech absolute end-3 top-3 bg-[#0F2036]/80 px-2 py-0.5 text-[12px] sm:text-[11px] font-semibold text-white">
                      {proj.code}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs font-medium text-[#767E80]">
                        {isRtl ? proj.locationAr : proj.locationEn}
                      </p>
                      <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#0F2036] transition-colors group-hover:text-[#244976]">
                        {isRtl ? proj.nameAr : proj.nameEn}
                      </h3>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#DCE1E8]/80 pt-3">
                      <p className="font-mono-tech text-xs text-[#465466]">
                        {proj.products.join(" / ")}
                      </p>
                      <Arrow className="h-3.5 w-3.5 text-[#244976] opacity-0 transition-[opacity,transform] duration-200 group-hover:opacity-100 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            );})}
          </StaggerContainer>

          <div className="mt-8 flex justify-center">
            <Link
              href={`/${locale}/projects`}
              className="group inline-flex h-12 items-center gap-3 border border-[#244976] px-8 text-sm font-semibold text-[#244976] transition-all hover:bg-[#244976] hover:text-white"
            >
              <span>{copy.viewProjects}</span>
              <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. OUR INSTITUTIONAL CLIENTS (عملاؤنا المعتمدون — صفحة 11 من البروفايل) */}
      <section className="border-b border-[#DCE1E8] bg-white py-14 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                  {isRtl ? "العملاء والجهات والمطورون" : "INSTITUTIONAL CLIENTS & PROJECT DESTINATIONS"}
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F2036] sm:text-4xl">
                  {isRtl
                    ? "شراكات واعتمادات هندسية لدى كبرى الجهات الوطنية"
                    : "Serving & Approved Across Saudi Arabia's Premier Institutions"}
                </h2>
              </div>
              <p className="font-mono-tech text-xs text-[#767E80]">
                {isRtl ? "جهات حكومية ومؤسسات وطنية كبرى" : "TIER-1 CORPORATE & PUBLIC ENTITIES"}
              </p>
            </div>
          </Reveal>

          <StaggerContainer
            staggerDelay={0.03}
            className="mt-8 grid grid-cols-2 gap-px border border-[#DCE1E8] bg-[#DCE1E8] sm:grid-cols-3 lg:grid-cols-4"
          >
            {clients.map((client) => {
              const clientImg = resolvePartnerImageSrc(client.logo);
              return (
                <StaggerItem key={client.id} className="h-full">
                  <div className="group flex h-full flex-col justify-between bg-white p-5 transition-all duration-300 hover:bg-[#F9FAFC] hover:shadow-xs">
                    <div>
                      {/* Header: Badge & Category */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[12px] sm:text-[10px] uppercase tracking-wider text-[#244976]">
                          {isRtl ? client.badgeAr : client.badgeEn}
                        </span>
                      </div>

                      {/* Logo Image Showcase */}
                      <div className="mt-4 flex h-20 w-full items-center justify-center p-2 transition-transform duration-300 group-hover:scale-105">
                        {clientImg.isValid ? (
                          <Image
                            src={clientImg.src}
                            alt={isRtl ? client.nameAr : client.nameEn}
                            width={220}
                            height={80}
                            sizes="220px"
                            {...(clientImg.unoptimized ? { unoptimized: true } : {})}
                            className="max-h-16 max-w-[85%] w-auto object-contain transition-all duration-300"
                          />
                        ) : (
                          <div className="flex h-14 w-full items-center justify-center border border-[#DCE1E8] bg-[#F7F8FA] px-3 text-center">
                            <span className="text-xs font-bold tracking-wide text-[#0F2036]">
                              {isRtl ? client.nameAr : client.nameEn}
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="mt-3 text-sm font-bold text-[#0F2036] transition-colors group-hover:text-[#244976]">
                        {isRtl ? client.nameAr : client.nameEn}
                      </h3>
                    </div>
                    <p className="mt-3 border-t border-[#DCE1E8]/70 pt-2 text-[12px] sm:text-[11px] text-[#767E80]">
                      {isRtl ? client.categoryAr : client.categoryEn}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* 7. GLOBAL MANUFACTURING PARTNERS & DISTRIBUTORSHIPS */}
      <section className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-14 sm:py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                  {isRtl ? "علامات التصنيع وتقنيات الضخ" : "MANUFACTURING & TECHNICAL BRANDS"}
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-[#0F2036] sm:text-3xl">
                  {isRtl
                    ? "علامات التصنيع وتقنيات الضخ والتحكم العالمية"
                    : "Global Pumping, Fire Protection & Control Brands"}
                </h2>
              </div>
              <Link
                href={`/${locale}/partners`}
                className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#244976] hover:text-[#0F2036] max-lg:min-h-[44px]"
              >
                <span>
                  {isRtl ? "استعراض ملف الشركاء والعملاء" : "View Partners & Clients Profile"}
                </span>
                <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>
            </div>
          </Reveal>

          <StaggerContainer
            staggerDelay={0.04}
            className="mt-7 grid grid-cols-2 gap-px border border-[#DCE1E8] bg-[#DCE1E8] sm:grid-cols-4 lg:grid-cols-4"
          >
            {partners.map((partner) => {
              const partnerImg = resolvePartnerImageSrc(partner.logo);
              return (
                <StaggerItem key={partner.id} className="h-full">
                  <div className="group flex h-full flex-col items-center justify-between bg-white p-4 text-center transition-all duration-200 hover:bg-[#F9FAFC] sm:p-5">
                    <div className="flex w-full flex-col items-center">
                      {partnerImg.isValid ? (
                        <div className="relative flex h-14 w-full items-center justify-center p-1.5 transition-transform duration-300 group-hover:scale-105">
                          <Image
                            src={partnerImg.src}
                            alt={partner.name}
                            width={180}
                            height={70}
                            sizes="180px"
                            {...(partnerImg.unoptimized ? { unoptimized: true } : {})}
                            className="max-h-11 w-auto max-w-[90%] object-contain transition-opacity duration-300"
                          />
                        </div>
                      ) : (
                        <div className="flex h-14 w-full items-center justify-center border border-[#DCE1E8] bg-[#F7F8FA] px-2 transition-colors group-hover:border-[#244976]/40">
                          <span className="text-xs font-semibold tracking-wide text-[#0F2036]">
                            {partner.name}
                          </span>
                        </div>
                      )}
                      <p className="mt-2.5 text-xs font-semibold text-[#0F2036]">
                        {partner.name}
                      </p>
                    </div>
                    <span className="mt-2 inline-block border border-[#DCE1E8] bg-[#F7F8FA] px-2 py-0.5 text-[12px] sm:text-[10px] font-medium text-[#465466]">
                      {isRtl ? partner.statusBadgeAr : partner.statusBadgeEn}
                    </span>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* 8. SERVICE METHODOLOGY & AFTER-SALES COMMITMENTS */}
      <section className="bg-white py-14 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                {isRtl ? "منهجية الخدمة والدعم الميداني" : "ENGINEERING COMMITMENTS"}
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F2036]">
                {isRtl
                  ? "التزام متكامل من الاستشارة الأولية وحتى خدمات ما بعد البيع"
                  : "Lifecycle Engineering from Assessment to Field Support"}
              </h2>
            </div>
          </Reveal>

          <StaggerContainer
            staggerDelay={0.06}
            className="mt-8 grid grid-cols-1 gap-px border border-[#DCE1E8] bg-[#DCE1E8] sm:grid-cols-2 lg:grid-cols-4"
          >
            {CLIENT_COMMITMENTS.map((item) => (
              <StaggerItem key={item.code} className="h-full">
                <div className="group flex h-full flex-col justify-between bg-white p-7 transition-all duration-300 hover:bg-[#F9FAFC]">
                  <div>
                    <span className="font-mono-tech text-xs font-semibold text-[#244976]">
                      {item.code}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold text-[#0F2036] transition-colors group-hover:text-[#244976]">
                      {isRtl ? item.titleAr : item.titleEn}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#465466]">
                      {isRtl ? item.descAr : item.descEn}
                    </p>
                  </div>
                  <div className="mt-6 h-0.5 w-8 bg-[#DCE1E8] transition-all duration-300 group-hover:w-14 group-hover:bg-[#244976]" />
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>
    </>
  );
}
