"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, Building2, Compass, Landmark, Sparkles } from "lucide-react";
import { HeroBackgroundMedia } from "@/components/HeroBackgroundMedia";
import { SECTOR_MEDIA_CONFIG } from "@/config/media";
import type { Locale } from "@/lib/i18n";

interface RealEstateArchitecturalHeroProps {
  locale: Locale;
  title: string;
  description: string;
}

const ASSET_PILLARS = [
  {
    titleAr: "الأصول التجارية واللوجستية",
    titleEn: "Commercial & Logistics",
    code: "ASSET 01",
  },
  {
    titleAr: "المرافق الصناعية الاستراتيجية",
    titleEn: "Strategic Industrial",
    code: "ASSET 02",
  },
  {
    titleAr: "المجتمعات العمرانية الراقية",
    titleEn: "High-End Residential",
    code: "ASSET 03",
  },
];

export function RealEstateArchitecturalHero({ locale, title, description }: RealEstateArchitecturalHeroProps) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const media = SECTOR_MEDIA_CONFIG["park-real-estate"];

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[min(660px,calc(100svh-62px))] sm:min-h-[660px] lg:min-h-[740px] w-full flex-col justify-between overflow-hidden bg-[#0D1826] text-white"
      aria-label={title}
    >
      {/* 1. BACKGROUND MEDIA: Crystal clear, luminous architectural towers */}
      <HeroBackgroundMedia
        sectionRef={sectionRef}
        posterSrc={media.posterSrc}
        posterAlt={title}
        mp4Src={media.mp4Src}
        webmSrc={media.webmSrc}
        objectPosition="center"
      />

      {/* 2. AIRY ARCHITECTURAL GRADIENT (Light, subtle vignette that keeps glass reflection bright) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 pointer-events-none ${
          isRtl
            ? "bg-gradient-to-l from-[#0D1826]/85 via-[#0D1826]/30 via-40% to-transparent to-75%"
            : "bg-gradient-to-r from-[#0D1826]/85 via-[#0D1826]/30 via-40% to-transparent to-75%"
        }`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 pointer-events-none bg-gradient-to-b from-[#0D1826]/20 via-transparent to-[#0D1826]/75"
      />

      {/* 3. ARCHITECTURAL TOP STATUS BAR */}
      <div className="w-full border-b border-white/12 bg-[#0D1826]/40 backdrop-blur-xs">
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
            <span className="text-[#38BDF8] font-medium">{isRtl ? "التطوير العقاري" : "Real Estate"}</span>
          </nav>

          <div className="flex items-center gap-4 font-mono-tech text-[12px] sm:text-[11px]">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-white/90">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              <span>{isRtl ? "متوافق مع مستهدفات رؤية 2030" : "ALIGNED WITH SAUDI VISION 2030"}</span>
            </span>
            <span className="border border-white/20 px-2.5 py-0.5 text-white/90">
              {isRtl ? "محفظة أصول نوعية" : "PRIME ASSET PORTFOLIO"}
            </span>
          </div>
        </div>
      </div>

      {/* 4. REFINED ARCHITECTURAL HERO CORE (Spacious, balanced editorial floating layout) */}
      <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-center px-6 py-12 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8"
          >
            {/* Elegant pill */}
            <div className="inline-flex items-center gap-2 border border-sky-400/30 bg-sky-950/40 px-3 py-1 font-mono-tech text-xs uppercase tracking-[0.2em] text-sky-200 backdrop-blur-xs">
              <Landmark className="h-3.5 w-3.5 text-sky-400" />
              <span>{isRtl ? "القطاع 03 · الاستثمار والتطوير العقاري النوعي" : "SECTOR 03 · STRATEGIC ASSET DEVELOPMENT"}</span>
            </div>

            {/* Official Title */}
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[46px]">
              {title}
            </h1>

            {/* Refined Description */}
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#E2E8F0] sm:text-lg">
              {description}
            </p>

            {/* Architectural Asset Classes Pill Strip */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              {ASSET_PILLARS.map((asset) => (
                <div
                  key={asset.code}
                  className="flex items-center gap-2 border border-white/15 bg-[#0D1826]/70 px-3.5 py-1.5 backdrop-blur-xs transition-colors hover:border-sky-400/50"
                >
                  <Building2 className="h-3.5 w-3.5 text-sky-400" />
                  <span className="font-mono-tech text-xs text-white">
                    {isRtl ? asset.titleAr : asset.titleEn}
                  </span>
                </div>
              ))}
            </div>

            {/* Architectural Luxury CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={`/${locale}/request-service?sector=park-real-estate`}
                className="group inline-flex h-12 items-center justify-center gap-2.5 bg-white px-7 text-sm font-semibold text-[#0D1826] shadow-lg shadow-black/20 transition-all duration-200 hover:bg-[#F1F5F9]"
              >
                <span>{isRtl ? "استفسار استثماري وعقاري" : "Real Estate Inquiry"}</span>
                <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>

              <a
                href="#sector-details"
                className="inline-flex h-12 items-center justify-center gap-2 border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:border-white hover:bg-white/20"
              >
                <span>{isRtl ? "استعراض الرؤية الاستثمارية" : "Explore Investment Vision"}</span>
                <ArrowDown className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 5. SERENE ARCHITECTURAL BOTTOM STRIP */}
      <div className="w-full border-t border-white/12 bg-[#09121E]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-3 px-6 py-3.5 text-xs text-[#94A3B8] sm:flex-row sm:items-center lg:px-10">
          <div className="flex items-center gap-2 font-mono-tech text-[12px] sm:text-[11px]">
            <Compass className="h-3.5 w-3.5 text-sky-400" />
            <span>
              {isRtl
                ? "تطوير واستثمار الأصول العقارية ذات القيمة المستدامة في كبرى مناطق المملكة"
                : "Developing high-yield commercial & urban communities across key economic hubs"}
            </span>
          </div>

          <a
            href="#sector-details"
            className="group inline-flex items-center gap-1.5 font-mono-tech text-[12px] sm:text-[11px] text-sky-300 hover:text-white transition-colors max-lg:min-h-[44px]"
          >
            <span>{isRtl ? "الاستراتيجية ومحفظة المشاريع" : "Strategy & Projects"}</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
