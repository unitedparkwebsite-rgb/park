"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, Cpu, ShieldCheck, Wrench, Zap } from "lucide-react";
import { HeroBackgroundMedia } from "@/components/HeroBackgroundMedia";
import { SECTOR_MEDIA_CONFIG } from "@/config/media";
import type { Locale } from "@/lib/i18n";

interface PumpsTechnicalHeroProps {
  locale: Locale;
  title: string;
  description: string;
}

const PARTNERS_LIST = [
  { name: "Grundfos", badge: "مضخات الطرد وتعزيز الضغط" },
  { name: "Reflex", badge: "أوعية التمدد وتثبيت الضغط" },
  { name: "Ameriflo", badge: "مجموعات مكافحة الحريق UL/FM" },
  { name: "Wilo", badge: "المضخات الغاطسة والصناعية" },
  { name: "Schneider", badge: "الأتمتة ولوحات التحكم الذكية" },
];

export function PumpsTechnicalHero({ locale, title, description }: PumpsTechnicalHeroProps) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const media = SECTOR_MEDIA_CONFIG["park-pumps"];

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[min(660px,calc(100svh-62px))] sm:min-h-[660px] lg:min-h-[720px] w-full flex-col justify-between overflow-hidden bg-[#0A1526] text-white"
      aria-label={title}
    >
      {/* 1. BACKGROUND MEDIA: Maximum clarity, no blanket dark overlays */}
      <HeroBackgroundMedia
        sectionRef={sectionRef}
        posterSrc={media.posterSrc}
        posterAlt={title}
        mp4Src={media.mp4Src}
        webmSrc={media.webmSrc}
        objectPosition="center"
      />

      {/* 2. LOCALIZED TECHNICAL SCRIM (Only protects text area; leaves >65% of pump 3D scene fully bright) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 pointer-events-none ${
          isRtl
            ? "bg-gradient-to-l from-[#0A1526]/85 via-[#0A1526]/50 via-30% to-transparent to-60%"
            : "bg-gradient-to-r from-[#0A1526]/85 via-[#0A1526]/50 via-30% to-transparent to-60%"
        }`}
      />
      {/* Soft edge grounding to ensure clean transitions */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 pointer-events-none bg-gradient-to-b from-[#0A1526]/20 via-transparent to-[#0A1526]/75"
      />

      {/* 3. TECHNICAL TELEMETRY TOP BAR */}
      <div className="w-full border-b border-white/15 bg-[#0A1526]/50 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 text-xs text-[#C5D2E0] lg:px-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono-tech text-[12px] sm:text-[11px]">
            <Link href={`/${locale}`} className="inline-flex min-h-[44px] items-center -my-2 hover:text-white transition-colors lg:my-0 lg:min-h-0">
              {isRtl ? "الرئيسية" : "Home"}
            </Link>
            <span className="text-white/30">/</span>
            <Link href={`/${locale}/businesses`} className="inline-flex min-h-[44px] items-center -my-2 hover:text-white transition-colors lg:my-0 lg:min-h-0">
              {isRtl ? "القطاعات" : "Sectors"}
            </Link>
            <span className="text-white/30">/</span>
            <span className="text-[#38BDF8] font-medium">{isRtl ? "أنظمة ضخ المياه" : "Water Pumping"}</span>
          </nav>

          <div className="flex items-center gap-4 font-mono-tech text-[12px] sm:text-[11px]">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{isRtl ? "حلول هندسية وتوريد وصيانة متكاملة" : "INTEGRATED SUPPLY & SERVICE"}</span>
            </span>
            <span className="border border-white/20 px-2 py-0.5 text-white/90">
              {isRtl ? "مواصفات قياسية عالمية UL / FM" : "CERTIFIED GLOBAL STANDARDS"}
            </span>
          </div>
        </div>
      </div>

      {/* 4. ASYMMETRIC TECHNICAL HERO CONTENT */}
      <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-center px-6 py-12 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Main Technical Briefing Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: isRtl ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8"
          >
            <div className="inline-flex items-center gap-2 border border-[#38BDF8]/40 bg-[#0284C7]/20 px-3 py-1 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
              <Cpu className="h-3.5 w-3.5" />
              <span>{isRtl ? "القطاع 01 · الهندسة الهيدروليكية وأنظمة الضخ" : "SECTOR 01 · FLUID & PUMPING SYSTEMS"}</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              {title}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#E2E8F0] sm:text-lg">
              {description}
            </p>

            {/* Verified Operational Strengths Chips */}
            <div className="mt-6 flex flex-wrap gap-3 font-mono-tech text-xs">
              <div className="flex items-center gap-2 border border-white/15 bg-[#0F2036]/80 px-3.5 py-1.5 text-[#E2E8F0] backdrop-blur-xs">
                <ShieldCheck className="h-4 w-4 text-[#38BDF8]" />
                <span>{isRtl ? "دعم فني وتوصيف هندسي متخصص" : "Specialized Engineering & Technical Support"}</span>
              </div>
              <div className="flex items-center gap-2 border border-white/15 bg-[#0F2036]/80 px-3.5 py-1.5 text-[#E2E8F0] backdrop-blur-xs">
                <Zap className="h-4 w-4 text-amber-400" />
                <span>{isRtl ? "استجابة ميدانية سريعة وورش متنقلة" : "Rapid Field Response & Mobile Workshops"}</span>
              </div>
              <div className="flex items-center gap-2 border border-white/15 bg-[#0F2036]/80 px-3.5 py-1.5 text-[#E2E8F0] backdrop-blur-xs">
                <Wrench className="h-4 w-4 text-emerald-400" />
                <span>{isRtl ? "مخزون محلي متكامل لقطع الغيار الأصلية" : "Verified Genuine Spare Parts"}</span>
              </div>
            </div>

            {/* Technical CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#products-catalog"
                className="group inline-flex h-12 items-center justify-center gap-2.5 bg-[#0284C7] px-7 text-sm font-semibold text-white shadow-lg shadow-sky-950/40 transition-all duration-200 hover:bg-[#0369A1]"
              >
                <span>{isRtl ? "استعراض كتالوج المنتجات والأنظمة" : "Explore Products & Systems"}</span>
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
              </a>

              <Link
                href={`/${locale}/request-service?sector=park-pumps`}
                className="inline-flex h-12 items-center justify-center gap-2 border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:border-white hover:bg-white/20"
              >
                <span>{isRtl ? "طلب استشارة هندسية أو عرض سعر" : "Request Engineering Quote"}</span>
                <Arrow className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 5. INTEGRATED TECHNICAL PARTNERS STRIP */}
      <div className="w-full border-t border-white/15 bg-[#07101E]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-3 px-6 py-3.5 sm:flex-row sm:items-center lg:px-10">
          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[#94A3B8]">
            <span className="font-semibold uppercase tracking-wider text-white">
              {isRtl ? "العلامات والتقنيات الهندسية:" : "ENGINEERING & PUMP BRANDS:"}
            </span>
            <div className="flex flex-wrap gap-2">
              {PARTNERS_LIST.map((p) => (
                <span
                  key={p.name}
                  className="border border-white/15 bg-white/5 px-2.5 py-0.5 text-[12px] sm:text-[11px] font-medium text-white transition-colors hover:border-[#38BDF8]"
                >
                  {p.name}
                </span>
              ))}
            </div>
          </div>

          <a
            href="#products-catalog"
            className="group inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#38BDF8] hover:text-white transition-colors max-lg:min-h-[44px]"
          >
            <span>{isRtl ? "الانتقال إلى الكتالوج الفني" : "Jump to Catalog"}</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
