"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, Building, HardHat, Shield, Wrench } from "lucide-react";
import { HeroBackgroundMedia } from "@/components/HeroBackgroundMedia";
import { SECTOR_MEDIA_CONFIG } from "@/config/media";
import type { Locale } from "@/lib/i18n";

interface ContractingIndustrialHeroProps {
  locale: Locale;
  title: string;
  description: string;
}

const INDUSTRIAL_PILLARS = [
  {
    icon: Building,
    titleAr: "البنية التحتية والإنشاءات المدنية",
    titleEn: "Civil & Infrastructure",
    descAr: "أعمال الحفر والخرسانات والمنشآت الكبرى",
    descEn: "Earthworks, heavy concrete & civil structures",
  },
  {
    icon: Wrench,
    titleAr: "الأعمال الكهروميكانيكية (MEP)",
    titleEn: "Electromechanical MEP",
    descAr: "شبكات التكييف والتغذية وأنظمة الطاقة",
    descEn: "HVAC, plumbing, electrical & BMS networks",
  },
  {
    icon: HardHat,
    titleAr: "محطات الضخ والمرافق الحيوية",
    titleEn: "Pumping Stations & Utilities",
    descAr: "محطات الرفع والتنقية ومجموعات الحريق",
    descEn: "Lifting stations, treatment & fire skids",
  },
  {
    icon: Shield,
    titleAr: "ضبط الجودة والسلامة المعتمدة",
    titleEn: "QA/QC & Safety Standards",
    descAr: "التزام صارم بمتطلبات الكود السعودي وضبط الجودة",
    descEn: "Strict compliance with Saudi Building Code & QA/QC",
  },
];

export function ContractingIndustrialHero({ locale, title, description }: ContractingIndustrialHeroProps) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const media = SECTOR_MEDIA_CONFIG["park-contracting"];

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[min(680px,calc(100svh-62px))] sm:min-h-[680px] lg:min-h-[740px] w-full flex-col justify-between overflow-hidden bg-[#0B1522] text-white"
      aria-label={title}
    >
      {/* 1. BACKGROUND MEDIA: Full clarity on top 60% of the construction site */}
      <HeroBackgroundMedia
        sectionRef={sectionRef}
        posterSrc={media.posterSrc}
        posterAlt={title}
        mp4Src={media.mp4Src}
        webmSrc={media.webmSrc}
        objectPosition="top"
      />

      {/* 2. INDUSTRIAL BOTTOM-ANCHORED GRADIENT: Leaves the sky, cranes and structures completely bright */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 pointer-events-none bg-gradient-to-t from-[#0B1522]/95 via-[#0B1522]/60 via-40% to-transparent"
      />

      {/* 3. INDUSTRIAL TOP STATUS BAR */}
      <div className="w-full border-b border-amber-500/20 bg-[#0B1522]/60 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 text-xs text-[#CBD5E1] lg:px-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono-tech text-[12px] sm:text-[11px]">
            <Link href={`/${locale}`} className="inline-flex min-h-[44px] items-center -my-2 hover:text-white transition-colors lg:my-0 lg:min-h-0">
              {isRtl ? "الرئيسية" : "Home"}
            </Link>
            <span className="text-white/30">/</span>
            <Link href={`/${locale}/businesses`} className="inline-flex min-h-[44px] items-center -my-2 hover:text-white transition-colors lg:my-0 lg:min-h-0">
              {isRtl ? "القطاعات" : "Sectors"}
            </Link>
            <span className="text-white/30">/</span>
            <span className="text-amber-400 font-medium">{isRtl ? "المقاولات العامة" : "Contracting"}</span>
          </nav>

          <div className="flex items-center gap-4 font-mono-tech text-[12px] sm:text-[11px]">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-amber-400">
              <span className="h-2 w-2 bg-amber-400" />
              <span>{isRtl ? "تنفيذ المشاريع الكبرى والبنية التحتية" : "CIVIL & MEP EXECUTION"}</span>
            </span>
            <span className="border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-amber-200">
              {isRtl ? "جاهزية ميدانية متكاملة" : "FIELD-READY DEPLOYMENT"}
            </span>
          </div>
        </div>
      </div>

      {/* 4. MONUMENTAL INDUSTRIAL HERO CORE */}
      <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-end px-6 pt-12 pb-8 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl"
        >
          {/* Eyebrow & Sector Code */}
          <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            <span className="bg-amber-500 px-2 py-0.5 text-[12px] sm:text-[11px] font-extrabold text-[#0B1522]">
              {isRtl ? "القطاع 02" : "SECTOR 02"}
            </span>
            <span>{isRtl ? "المقاولات العامة والأعمال الكهروميكانيكية" : "GENERAL CONTRACTING & ELECTROMECHANICAL"}</span>
          </div>

          {/* Official Approved Title */}
          <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-[46px]">
            {title}
          </h1>

          {/* Secondary Impact Statement */}
          <p className="mt-4 text-base leading-relaxed text-[#E2E8F0] sm:text-lg">
            {description}
          </p>

          {/* Industrial Action CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={`/${locale}/request-service?sector=park-contracting`}
              className="group inline-flex h-12 items-center justify-center gap-2.5 bg-amber-500 px-7 text-sm font-bold text-[#0B1522] shadow-lg shadow-amber-950/40 transition-all duration-200 hover:bg-amber-400"
            >
              <span>{isRtl ? "طلب تسعير خدمة مقاولات" : "Request Contracting Inquiry"}</span>
              <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>

            <a
              href="#sector-details"
              className="inline-flex h-12 items-center justify-center gap-2 border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:border-amber-400 hover:bg-white/20"
            >
              <span>{isRtl ? "استعراض مجالات التنفيذ والمعايير" : "Explore Execution Scope"}</span>
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </motion.div>
      </div>

      {/* 5. INDUSTRIAL 4-PILLARS BASEBOARD STRIP */}
      <div className="w-full border-t border-white/15 bg-[#070E18]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1360px] px-6 py-4 lg:px-10">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {INDUSTRIAL_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.titleEn}
                  className="flex items-start gap-3 border border-white/10 bg-white/5 p-3 transition-colors hover:border-amber-500/40"
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <h2 className="text-xs font-bold text-white">
                      {isRtl ? pillar.titleAr : pillar.titleEn}
                    </h2>
                    <p className="mt-0.5 font-mono-tech text-[12px] sm:text-[10px] text-[#94A3B8]">
                      {isRtl ? pillar.descAr : pillar.descEn}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
