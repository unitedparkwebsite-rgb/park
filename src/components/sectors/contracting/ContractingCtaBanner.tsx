import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, FileText, PhoneCall } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { Reveal } from "@/components/MotionProvider";

interface CtaBannerProps {
  locale: Locale;
}

export function ContractingCtaBanner({ locale }: CtaBannerProps) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const highlights = [
    {
      ar: "دراسة هندسية متكاملة لمتطلبات المشروع",
      en: "Comprehensive Blueprint & Engineering Review",
    },
    {
      ar: "التزام صارم بالجدول الزمني ومواصفات المشروع",
      en: "Strict Adherence to Timelines & Project Specs",
    },
    {
      ar: "كوادر فنية متخصصة وإشراف ميداني مستمر",
      en: "Dedicated Technical Crew & Continuous Site Supervision",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#0A1526] py-16 text-white sm:py-24">
      {/* Background Architectural Grid Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(#38BDF8 1px, transparent 1px), linear-gradient(90deg, #38BDF8 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      {/* Radial Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-radial-[circle_at_top] from-transparent via-[#0A1526]/80 to-[#0A1526]"
      />

      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            {/* Header Telemetry Badge */}
            <div className="inline-flex items-center gap-2 border border-[#38BDF8]/40 bg-[#0284C7]/20 px-3 py-1 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
              <Building2 className="h-3.5 w-3.5" />
              <span>{isRtl ? "بدء التعاون الهندسي" : "START YOUR PROJECT"}</span>
            </div>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {isRtl
                ? "جاهزون لتنفيذ مشاريعكم بأعلى معايير الدقة والالتزام"
                : "Ready to Deliver Your Next Project With Engineering Precision"}
            </h2>

            <p className="mt-4 text-base leading-relaxed text-[#C5D2E0] sm:text-lg">
              {isRtl
                ? "فريقنا الهندسي في شركة بارك للمقاولات العامة والإلكتروميكانيكا مستعد لدراسة المخططات وتقديم عروض الأسعار وحلول التنفيذ المتكاملة لمشروعكم القادم."
                : "Our engineering and project management teams are ready to analyze your technical specifications and provide detailed execution proposals for your upcoming development."}
            </p>

            {/* Value Highlights */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {highlights.map((h, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-[#E2E8F0]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                  <span>{isRtl ? h.ar : h.en}</span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={`/${locale}/request-service?sector=park-contracting`}
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#0284C7] px-8 text-sm font-semibold text-white shadow-lg shadow-sky-950/50 transition-all duration-200 hover:bg-[#0369A1]"
              >
                <span>{isRtl ? "طلب استشارة أو تسعير مشروع" : "Request Project Consultation & Quote"}</span>
                <Arrow className="h-4 w-4" />
              </Link>

              <Link
                href={`/${locale}/contact`}
                className="inline-flex h-12 items-center justify-center gap-2 border border-white/30 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:border-white hover:bg-white/20"
              >
                <PhoneCall className="h-4 w-4 text-[#38BDF8]" />
                <span>{isRtl ? "التواصل مع الإدارة" : "Contact Management"}</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
