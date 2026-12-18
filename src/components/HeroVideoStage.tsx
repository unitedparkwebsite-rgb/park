"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HeroBackgroundMedia } from "@/components/HeroBackgroundMedia";
import { HERO_VIDEO_CONFIG } from "@/config/media";
import { UI_COPY, type Locale } from "@/lib/i18n";

/**
 * Dedicated Cinematic Hero Video Stage — Phase 2 Production
 * - Plays unified 3-scene corporate film (Pumps → Contracting → Real Estate)
 * - Asymmetrical text scrim gradient tailored for Arabic (RTL) & English (LTR)
 * - Seamless loop with instant poster fallback on slow/stalled streams or reduced motion
 */
export interface HeroStageTexts {
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
  statEstablishedLabel: string;
  statEstablishedValue: string;
  statSectorsLabel: string;
  statSectorsValue: string;
  statProjectsLabel: string;
  statProjectsValue: string;
  statBrandsLabel: string;
  statBrandsValue: string;
}

export function HeroVideoStage({
  locale,
  projectsCount = 90,
  partnersCount = 8,
  heroTexts,
}: {
  locale: Locale;
  projectsCount?: number;
  partnersCount?: number;
  heroTexts?: HeroStageTexts;
}) {
  const isRtl = locale === "ar";
  const copy = UI_COPY[locale];
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const prefersReducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement | null>(null);

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[calc(100svh-62px)] sm:min-h-[calc(100svh-94px)] w-full flex-col justify-between bg-[#0F2036] text-white"
      aria-label={
        isRtl
          ? "الصفحة الرئيسية — مجموعة بارك المتحدة"
          : "Home — United Park Group"
      }
    >
      {/* Background Media Layer: Static Poster + Cinematic Auto-Playing Video */}
      <HeroBackgroundMedia
        sectionRef={sectionRef}
        posterSrc={HERO_VIDEO_CONFIG.posterSrc}
        posterAlt={
          isRtl
            ? "مجموعة بارك المتحدة — البنية التحتية والمشاريع الهندسية"
            : "United Park Group — Saudi Engineering & Infrastructure"
        }
        mp4Src={HERO_VIDEO_CONFIG.mp4Src}
        webmSrc={HERO_VIDEO_CONFIG.webmSrc}
        objectPosition="center"
      />

      {/* Subtle architectural sapphire ambient depth on the open side to lift the dark void */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 pointer-events-none ${
          isRtl
            ? "bg-[radial-gradient(ellipse_60%_50%_at_25%_45%,rgba(36,73,118,0.30),transparent_70%)]"
            : "bg-[radial-gradient(ellipse_60%_50%_at_75%_45%,rgba(36,73,118,0.30),transparent_70%)]"
        }`}
      />

      {/* Asymmetric Directional Scrim — Calibrated for optimal text legibility while keeping the cinematic machinery crystal clear */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 ${
          isRtl
            ? "bg-gradient-to-l from-[#0F2036]/90 via-[#0F2036]/60 via-40% to-transparent to-75%"
            : "bg-gradient-to-r from-[#0F2036]/90 via-[#0F2036]/60 via-40% to-transparent to-75%"
        }`}
      />
      {/* Soft vertical grounding vignette for status strip & metric strip */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0F2036]/35 via-transparent via-20% to-[#0F2036]/70"
      />

      {/* Top Corporate Status Strip */}
      <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between border-b border-white/12 px-5 py-2.5 sm:px-6 lg:px-10">
        <span className="font-mono-tech text-[12px] uppercase tracking-[0.2em] text-[#E2E4E3] sm:text-[11px]">
          {copy.heroEyebrow}
        </span>
        <span className="hidden items-center gap-2 font-mono-tech text-[12px] text-[#B4B8BB] sm:inline-flex sm:text-[11px]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400/80 animate-pulse" />
          <span>{copy.videoSlotHint}</span>
        </span>
      </div>

      {/* Hero Editorial Core — Proportional Padding with Vertical Auto-Centering */}
      <div className="mx-auto my-auto w-full max-w-[1360px] px-5 py-4 sm:px-6 sm:py-6 lg:px-10 lg:py-7">
        <div className="max-w-3xl">
          {/* Main Headline — Reduced by ~9% with tight 2-line discipline */}
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="text-[26px] font-bold tracking-tight text-white leading-[1.22] drop-shadow-[0_2px_14px_rgba(15,32,54,0.7)] sm:text-[32px] md:text-[40px] lg:text-[48px] lg:leading-[1.2]"
          >
            <span className="block">{heroTexts?.titleLine1 ?? copy.heroTitleLine1}</span>
            <span className="block mt-1 sm:mt-1.5 text-[#E2E4E3]">{heroTexts?.titleLine2 ?? copy.heroTitleLine2}</span>
          </motion.h1>

          {/* Subtitle articulating the 3 Group Pillars — Localized Contrast Treatment */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3.5 max-w-xl sm:mt-4 sm:max-w-2xl"
          >
            <p className="rounded-xs bg-[#0F2036]/40 px-3 py-2 text-[14px] leading-relaxed text-[#F1F3F5] backdrop-blur-xs [text-shadow:0_1px_8px_rgba(10,21,38,0.95),0_2px_16px_rgba(10,21,38,0.8)] border-s-2 border-[#244976]/70 sm:text-[15px] lg:text-[16px] lg:leading-[1.65]">
              {heroTexts?.subtitle ?? copy.heroSubtitle}
            </p>
          </motion.div>

          {/* Action CTAs */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-3.5"
          >
            <Link
              href={`/${locale}/projects`}
              className="inline-flex min-h-[44px] items-center gap-2.5 bg-white px-5 text-sm font-semibold text-[#0F2036] shadow-sm transition-all duration-200 hover:bg-[#E2E4E3] hover:shadow-md active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:h-11 sm:px-6"
            >
              <span>{heroTexts?.ctaPrimary ?? copy.heroCtaPrimary}</span>
              <Arrow className="h-4 w-4 shrink-0" />
            </Link>
            <Link
              href={`/${locale}/businesses`}
              className="inline-flex min-h-[44px] items-center gap-2 border border-white/40 bg-[#0F2036]/40 px-5 text-sm font-semibold text-white backdrop-blur-xs transition-all duration-200 hover:border-white hover:bg-[#244976]/70 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:h-11 sm:px-6"
            >
              <span>{heroTexts?.ctaSecondary ?? copy.heroCtaSecondary}</span>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Bottom Grounded Metric Strip — 4 Foundation Pillars */}
      <div className="border-t border-white/12 bg-[#0F2036]/80 backdrop-blur-xs">
        <div className="mx-auto grid max-w-[1360px] grid-cols-2 divide-x divide-white/12 rtl:divide-x-reverse sm:grid-cols-4">
          <div className="px-5 py-2.5 sm:px-6 sm:py-3 lg:px-10">
            <p className="font-mono-tech text-[12px] uppercase tracking-wider text-[#B4B8BB] sm:text-[10.5px]">
              {heroTexts?.statEstablishedLabel ?? (isRtl ? "سنة التأسيس" : "ESTABLISHED")}
            </p>
            <p className="mt-0.5 text-[13px] font-semibold text-white sm:text-[15px]">
              {heroTexts?.statEstablishedValue ?? (isRtl ? "1989 · جدة" : "1989 · Jeddah")}
            </p>
          </div>
          <div className="px-5 py-2.5 sm:px-6 sm:py-3 lg:px-10">
            <p className="font-mono-tech text-[12px] uppercase tracking-wider text-[#B4B8BB] sm:text-[10.5px]">
              {heroTexts?.statSectorsLabel ?? (isRtl ? "قطاعات المجموعة" : "CORE SECTORS")}
            </p>
            <p className="mt-0.5 text-[12px] font-semibold text-white sm:text-[13.5px]">
              {heroTexts?.statSectorsValue ??
                (isRtl
                  ? "المضخات · المقاولات · العقار"
                  : "Pumps · Contracting · Real Estate")}
            </p>
          </div>
          <div className="border-t border-white/12 px-5 py-2.5 sm:border-t-0 sm:px-6 sm:py-3 lg:px-10">
            <p className="font-mono-tech text-[12px] uppercase tracking-wider text-[#B4B8BB] sm:text-[10.5px]">
              {heroTexts?.statProjectsLabel ?? (isRtl ? "سجل المشاريع" : "PROJECT REGISTRY")}
            </p>
            <p className="mt-0.5 text-[13px] font-semibold text-white sm:text-[15px]">
              {heroTexts?.statProjectsValue ??
                (isRtl ? `${projectsCount} سجلاً هندسياً بالمملكة` : `${projectsCount} Project Records in KSA`)}
            </p>
          </div>
          <div className="border-t border-white/12 px-5 py-2.5 sm:border-t-0 sm:px-6 sm:py-3 lg:px-10">
            <p className="font-mono-tech text-[12px] uppercase tracking-wider text-[#B4B8BB] sm:text-[10.5px]">
              {heroTexts?.statBrandsLabel ?? (isRtl ? "علامات التصنيع" : "GLOBAL BRANDS")}
            </p>
            <p className="mt-0.5 text-[13px] font-semibold text-white sm:text-[15px]">
              {heroTexts?.statBrandsValue ??
                (isRtl ? `${partnersCount} علامات تصنيع عالمية` : `${partnersCount} Manufacturing Leaders`)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
