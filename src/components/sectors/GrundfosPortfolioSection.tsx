"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileText,
} from "lucide-react";
import {
  GRUNDFOS_FAMILIES,
  type GrundfosFamilyCardData,
} from "@/data/grundfos";
import type { Locale } from "@/lib/i18n";

interface GrundfosPortfolioSectionProps {
  locale: Locale;
}

function GrundfosFamilyCard({
  family,
  locale,
}: {
  family: GrundfosFamilyCardData;
  locale: Locale;
}) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [specsOpen, setSpecsOpen] = useState(false);

  const active = family.models[selectedIdx] ?? family.models[0];
  const hasMultipleModels = family.models.length > 1;

  return (
    <article className="group flex flex-col justify-between border border-[#DCE1E8] bg-white p-5 transition-colors duration-200 hover:border-[#244976]">
      <div>
        {/* Unified Studio Image Frame (100% unclipped via object-contain on crisp white stage) */}
        <div className="relative mb-4 flex h-56 w-full items-center justify-center overflow-hidden border border-[#DCE1E8]/80 bg-white p-5">
          <Image
            src={active.image}
            alt={isRtl ? active.altAr : active.altEn}
            width={active.width}
            height={active.height}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 44vw, 390px"
            className="max-h-44 h-auto w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute end-2.5 top-2.5 border border-[#DCE1E8] bg-white/95 px-2.5 py-0.5 font-mono-tech text-[12px] sm:text-[11px] font-bold text-[#0F2036]">
            {active.code}
          </span>
        </div>

        {/* Model Selector Tabs (for families with multiple Grundfos series) */}
        <div
          className="mb-3 flex flex-wrap items-center gap-1.5"
          role={hasMultipleModels ? "tablist" : undefined}
          aria-label={isRtl ? family.familyTitleAr : family.familyTitleEn}
        >
          {family.models.map((m, idx) => {
            const isSelected = idx === selectedIdx;
            if (!hasMultipleModels) {
              return (
                <span
                  key={m.id}
                  className="inline-flex min-h-[30px] items-center border border-[#0F2036]/20 bg-[#EEF3F8] px-2.5 py-1 font-mono-tech text-[12px] sm:text-[11px] font-bold text-[#0F2036]"
                >
                  {m.code}
                </span>
              );
            }
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedIdx(idx)}
                className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border px-2.5 py-1 font-mono-tech text-[12px] sm:text-[11px] font-bold transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] lg:min-h-[32px] lg:min-w-0 ${
                  isSelected
                    ? "border-[#0F2036] bg-[#0F2036] text-white"
                    : "border-[#DCE1E8] bg-[#F4F7FA] text-[#244976] hover:border-[#244976]/50 hover:bg-[#E7EEF6]"
                }`}
              >
                {m.code}
              </button>
            );
          })}
        </div>

        {/* Verified Model Title & Series Classification */}
        <p className="text-[12px] sm:text-[11px] font-semibold text-[#244976]">
          {isRtl ? active.typeAr : active.typeEn}
        </p>
        <h4 className="mt-1 text-base font-bold leading-snug text-[#0F2036] transition-colors group-hover:text-[#244976]">
          {isRtl ? active.nameAr : active.nameEn}
        </h4>

        {/* Concise Verified Technical Description */}
        <p className="mt-2 text-xs leading-relaxed text-[#465466]">
          {isRtl ? active.summaryAr : active.summaryEn}
        </p>

        {/* Progressive Disclosure: Verified Specs & Applications from Profile */}
        <div className="mt-3">
          <button
            type="button"
            aria-expanded={specsOpen}
            onClick={() => setSpecsOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 py-2 text-xs font-semibold text-[#244976] transition-colors hover:text-[#0F2036] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] lg:min-h-0 lg:py-1"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" />
            <span>
              {isRtl
                ? "المواصفات والاستخدامات الموثقة"
                : "Verified Specs & Applications"}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                specsOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {specsOpen && (
            <div className="mt-2.5 space-y-2.5 border border-[#DCE1E8] bg-[#F7F9FC] p-3 text-xs">
              <dl className="space-y-1.5">
                {active.specs.map((sp) => (
                  <div key={sp.labelEn}>
                    <dt className="font-semibold text-[#0F2036]">
                      {isRtl ? sp.labelAr : sp.labelEn}:
                    </dt>
                    <dd className="text-[#465466]">
                      {isRtl ? sp.valueAr : sp.valueEn}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="border-t border-[#DCE1E8] pt-2">
                <p className="font-semibold text-[#0F2036]">
                  {isRtl ? "التطبيقات الموثقة:" : "Documented Applications:"}
                </p>
                <ul className="mt-1 space-y-1">
                  {(isRtl ? active.applicationsAr : active.applicationsEn).map(
                    (app) => (
                      <li
                        key={app}
                        className="flex items-start gap-1.5 text-[#465466]"
                      >
                        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[#244976]" />
                        <span>{app}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <p className="border-t border-[#DCE1E8] pt-1.5 text-[12px] sm:text-[11px] text-[#5C6773]">
                {isRtl ? "المرجع: " : "Source: "}
                {isRtl ? active.profileSourceAr : active.profileSourceEn}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 border-t border-[#DCE1E8]/80 pt-3">
        <Link
          href={`/${locale}/request-service?sector=park-pumps`}
          className="inline-flex items-center gap-1.5 font-mono-tech text-[12px] sm:text-[11px] font-bold text-[#244976] transition-colors hover:text-[#0F2036] max-lg:min-h-[44px]"
        >
          <span>
            {isRtl ? "طلب مواصفات فنية أو فحص" : "Request Technical Specs"}
          </span>
          <Arrow className="h-3 w-3 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
        </Link>
      </div>
    </article>
  );
}

export function GrundfosPortfolioSection({
  locale,
}: GrundfosPortfolioSectionProps) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="border border-[#DCE1E8] bg-[#F7F8FA] p-6 sm:p-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-2xl font-bold text-[#0F2036] sm:text-3xl">
              Grundfos
            </h3>
            <span className="border border-[#244976]/30 bg-white px-2.5 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold text-[#244976]">
              PRIMARY SUPPLY LINE
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-[#244976]">
            {isRtl
              ? "توريد أنظمة الضخ المتكاملة وخدمات الصيانة والفحص"
              : "Integrated Pumping Systems Supply & Service Solutions (Denmark)"}
          </p>
          <p className="mt-1 text-xs text-[#465466]">
            {isRtl
              ? "تقنيات متقدمة لتعزيز الضغط ومحطات الضخ والرفع البلدية والصناعية — اختر الموديل داخل كل عائلة لاستعراض الصورة والمواصفات الموثقة"
              : "Advanced fluid engineering, multistage boosters & municipal stations — select any series pill inside a family card to inspect all 12 documented models"}
          </p>
        </div>

        <Link
          href={`/${locale}/request-service?sector=park-pumps`}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 border border-[#244976] bg-white px-5 text-xs font-semibold text-[#244976] transition-colors hover:bg-[#244976] hover:text-white max-lg:h-11"
        >
          <span>
            {isRtl ? "طلب تسعير منتجات Grundfos" : "Inquire About Grundfos"}
          </span>
          <Arrow className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {GRUNDFOS_FAMILIES.map((family) => (
          <GrundfosFamilyCard key={family.id} family={family} locale={locale} />
        ))}
      </div>
    </div>
  );
}
