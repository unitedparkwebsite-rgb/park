"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { SectorMediaConfig } from "@/config/media";
import { HeroBackgroundMedia } from "@/components/HeroBackgroundMedia";

interface SectorCinematicHeroProps {
  locale: Locale;
  sectorId: string;
  code: string;
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
  metaBadge?: string;
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
  mediaConfig: SectorMediaConfig;
  nextSectionId?: string;
}

/**
 * SectorCinematicHero — Phase 2 Dedicated Cinematic Experience
 * - Full-bleed video background with instant poster underlay (eliminates black flashes)
 * - Muted, playsinline, responsive object-fit
 * - Asymmetric navy directional scrim tailored for Arabic (RTL) & English (LTR)
 * - Intelligent IntersectionObserver: auto-pauses when scrolled out of viewport
 * - Subtle breathing loop transition to eliminate harsh frame cuts
 * - Respects prefers-reduced-motion
 * - Editorial typography & seamless downward gradient transition
 */
export function SectorCinematicHero({
  locale,
  sectorId,
  code,
  eyebrow,
  title,
  description,
  breadcrumbLabel,
  metaBadge,
  primaryCta,
  secondaryCta,
  mediaConfig,
  nextSectionId = "sector-details",
}: SectorCinematicHeroProps) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const prefersReducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement | null>(null);

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[580px] sm:min-h-[640px] lg:min-h-[700px] w-full flex-col justify-between overflow-hidden bg-[#0F2036] text-white"
      aria-label={title}
    >
      {/* 1. BACKGROUND MEDIA LAYER: Static Poster + Cinematic Video */}
      <HeroBackgroundMedia
        sectionRef={sectionRef}
        posterSrc={mediaConfig.posterSrc}
        posterAlt={title}
        mp4Src={mediaConfig.mp4Src}
        webmSrc={mediaConfig.webmSrc}
        objectPosition="center"
      />

      {/* 2. RESTRAINED NAVY OVERLAYS */}
      {/* Radial architectural sapphire glow to prevent dark void on the open side */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 pointer-events-none ${
          isRtl
            ? "bg-[radial-gradient(ellipse_70%_55%_at_20%_45%,rgba(36,73,118,0.35),transparent_75%)]"
            : "bg-[radial-gradient(ellipse_70%_55%_at_80%_45%,rgba(36,73,118,0.35),transparent_75%)]"
        }`}
      />

      {/* Asymmetric Directional Scrim for Editorial Typography Contrast */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 ${
          isRtl
            ? "bg-gradient-to-l from-[#0F2036]/95 via-[#0F2036]/75 via-45% to-[#0F2036]/30 to-85%"
            : "bg-gradient-to-r from-[#0F2036]/95 via-[#0F2036]/75 via-45% to-[#0F2036]/30 to-85%"
        }`}
      />

      {/* Vertical grounding vignette for top breadcrumb and bottom section transition */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0F2036]/60 via-transparent via-25% to-[#0F2036]"
      />

      {/* 3. TOP BREADCRUMB & METADATA BAR */}
      <div className="w-full border-b border-white/12 bg-[#0F2036]/30 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-[#B4B8BB]"
          >
            <Link
              href={`/${locale}`}
              className="transition-colors hover:text-white"
            >
              {isRtl ? "الرئيسية" : "Home"}
            </Link>
            <span className="text-white/30">/</span>
            <Link
              href={`/${locale}/businesses`}
              className="transition-colors hover:text-white"
            >
              {isRtl ? "القطاعات" : "Businesses"}
            </Link>
            <span className="text-white/30">/</span>
            <span className="font-medium text-white">{breadcrumbLabel}</span>
          </nav>

          <div className="flex items-center gap-3">
            {metaBadge && (
              <span className="font-mono-tech border border-white/20 bg-white/5 px-2.5 py-0.5 text-[12px] sm:text-[10.5px] uppercase tracking-wider text-[#E2E4E3]">
                {metaBadge}
              </span>
            )}
            <span className="hidden items-center gap-1.5 font-mono-tech text-[12px] sm:text-[10.5px] text-emerald-400 sm:inline-flex">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{isRtl ? "فيديو سينمائي مخصص" : "CINEMATIC EXPERIENCE"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* 4. EDITORIAL HERO CORE */}
      <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-center px-6 py-12 sm:py-16 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          {/* Eyebrow & Code */}
          <div className="flex items-center gap-3 font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#A6C4E6]">
            <span className="border border-[#386CA6] bg-[#244976]/60 px-2 py-0.5 text-[12px] sm:text-[11px] text-white">
              SECTOR {code}
            </span>
            <span>{eyebrow}</span>
          </div>

          {/* Official Company Title */}
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[46px]">
            {title}
          </h1>

          {/* Concise Sector Summary */}
          <p className="mt-5 text-base leading-relaxed text-[#E2E4E3]/90 sm:text-lg">
            {description}
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={primaryCta.href}
              className="group inline-flex h-12 items-center justify-center gap-2.5 bg-[#244976] px-7 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#2C578C] hover:shadow-md"
            >
              <span>{primaryCta.label}</span>
              <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>

            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="inline-flex h-12 items-center justify-center gap-2 border border-white/25 bg-white/5 px-6 text-sm font-medium text-white backdrop-blur-xs transition-colors hover:border-white/50 hover:bg-white/10"
              >
                <span>{secondaryCta.label}</span>
              </Link>
            )}
          </div>
        </motion.div>
      </div>

      {/* 5. BOTTOM STATUS STRIP & SECTION TRANSITION */}
      <div className="w-full border-t border-white/10 bg-[#0F2036]/50">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-3 px-6 py-3.5 text-xs text-[#B4B8BB] sm:flex-row sm:items-center lg:px-10">
          <div className="flex items-center gap-2 font-mono-tech text-[12px] sm:text-[11px]">
            <Sparkles className="h-3.5 w-3.5 text-[#A6C4E6]" />
            <span>
              {isRtl
                ? mediaConfig.videoNoteAr || "التجربة السينمائية المعتمدة لمجموعة بارك المتحدة"
                : mediaConfig.videoNoteEn || "Official cinematic experience by United Park Group"}
            </span>
          </div>

          <a
            href={`#${nextSectionId}`}
            className="group inline-flex items-center gap-1.5 font-mono-tech text-[12px] sm:text-[11px] text-[#A6C4E6] transition-colors hover:text-white"
          >
            <span>{isRtl ? "متابعة التفاصيل والخدمات" : "Explore Sector Details"}</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
