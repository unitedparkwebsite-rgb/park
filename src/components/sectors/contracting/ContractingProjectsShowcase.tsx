import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, Camera, FileCheck, MapPin } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { Reveal } from "@/components/MotionProvider";
import { PROJECTS, SECTOR_CATEGORY_LABELS, type ProjectRecord } from "@/data/projects";
import { resolveProjectImageSrc } from "@/lib/validations/projects-cms";

interface ProjectsShowcaseProps {
  locale: Locale;
  projects?: ProjectRecord[];
}

const FEATURED_CONTRACTING_CODES = [
  "PRJ-29",
  "PRJ-30",
  "PRJ-31",
  "PRJ-32",
  "PRJ-33",
  "PRJ-34",
];

export function ContractingProjectsShowcase({
  locale,
  projects = PROJECTS,
}: ProjectsShowcaseProps) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const showcaseProjects = FEATURED_CONTRACTING_CODES.map((code) =>
    projects.find((p) => p.code === code)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section className="border-b border-[#DCE1E8] bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Section Header */}
        <Reveal>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                <Building2 className="h-4 w-4" />
                <span>
                  {isRtl
                    ? "مشاريع المقاولات والأعمال الكهروميكانيكية الموثقة"
                    : "DOCUMENTED CONTRACTING & MEP PORTFOLIO"}
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-4xl">
                {isRtl
                  ? "مشاريع منفذة وموثقة بالصور وشهادات الإنجاز"
                  : "Verified Contracting, Industrial & MEP Installations"}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#465466]">
                {isRtl
                  ? "نماذج من المشاريع الميدانية المنفذة والموثقة بالصور، وتشمل الأعمال الإنشائية والكهروميكانيكية الفعلية التي تولّتها الشركة في المصانع ومحطات المياه والمنشآت العسكرية والحكومية."
                  : "Photographed site installations reflecting United Park's actual executed contract scopes across industrial plant builds, university water station rehabilitation, civil buildings, and central boiler/chiller MEP packages."}
              </p>
            </div>

            <Link
              href={`/${locale}/projects`}
              className="inline-flex h-11 shrink-0 items-center gap-2 border border-[#244976] bg-white px-6 text-sm font-semibold text-[#244976] transition-colors hover:bg-[#EEF3F8]"
            >
              <span>
                {isRtl
                  ? `استعراض سجل المشاريع الكامل (${projects.length} سجلاً)`
                  : `View All ${projects.length} Project Records`}
              </span>
              <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        {/* Project Cards Grid — 6 Flagship Authenticated Contracting/MEP/Industrial Projects */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {showcaseProjects.map((project, idx) => {
            const sectorLabel = SECTOR_CATEGORY_LABELS[project.sectorCategory];
            const projImg = resolveProjectImageSrc(project.image);
            return (
              <Reveal key={project.id} delay={idx * 0.06}>
                <div className="group flex h-full flex-col justify-between border border-[#DCE1E8] bg-white transition-all duration-300 hover:border-[#244976]/40 hover:shadow-md">
                  <div>
                    <Link
                      href={`/${locale}/projects/${project.slug}`}
                      className="relative block aspect-16/10 w-full overflow-hidden bg-[#0F2036]"
                    >
                      {projImg && (
                        <Image
                          src={projImg.src}
                          alt={isRtl ? project.nameAr : project.nameEn}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          {...(projImg.unoptimized ? { unoptimized: true } : {})}
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0A1526]/85 via-transparent to-transparent"
                      />
                      <span className="absolute bottom-3 start-3 border border-white/20 bg-[#0A1526]/85 px-2.5 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold text-white backdrop-blur-xs">
                        {isRtl ? sectorLabel.ar : sectorLabel.en}
                      </span>
                      <span className="absolute top-3 start-3 border border-white/20 bg-[#0A1526]/85 px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold text-white backdrop-blur-xs">
                        {project.code}
                      </span>
                      <span className="absolute top-3 end-3 flex items-center gap-1 border border-white/20 bg-[#0A1526]/85 px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] text-[#38BDF8] backdrop-blur-xs">
                        {project.images.length > 1 ? (
                          <>
                            <Camera className="h-3 w-3" />
                            <span>{project.images.length}</span>
                          </>
                        ) : (
                          <>
                            <FileCheck className="h-3 w-3" />
                            <span>{isRtl ? "موثق" : "Verified"}</span>
                          </>
                        )}
                      </span>
                    </Link>

                    <div className="p-5">
                      <h3 className="text-base font-bold text-[#0F2036] transition-colors group-hover:text-[#244976]">
                        {isRtl ? project.nameAr : project.nameEn}
                      </h3>
                      <div className="mt-1.5 flex items-center gap-1.5 font-mono-tech text-xs text-[#767E80]">
                        <MapPin className="h-3 w-3 shrink-0 text-[#244976]" />
                        <span>{isRtl ? project.locationAr : project.locationEn}</span>
                      </div>
                      {project.clientEn && (
                        <p className="mt-1 font-mono-tech text-xs font-medium text-[#244976]">
                          {isRtl
                            ? project.clientAr ?? project.clientEn
                            : project.clientEn}
                        </p>
                      )}
                      <p className="mt-3 text-xs leading-relaxed text-[#465466] line-clamp-3">
                        {isRtl ? project.scopeAr : project.scopeEn}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[#DCE1E8] px-5 py-3">
                    <Link
                      href={`/${locale}/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 font-mono-tech text-[12px] sm:text-[11px] font-semibold text-[#244976] transition-colors hover:text-[#0F2036]"
                    >
                      <span>
                        {isRtl ? "استعراض دراسة المشروع الكاملة" : "Open Full Case Study"}
                      </span>
                      <Arrow className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
