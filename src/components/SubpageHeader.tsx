import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { Reveal } from "@/components/MotionProvider";

interface SubpageHeaderProps {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
  metaBadge?: string;
}

export function SubpageHeader({
  locale,
  eyebrow,
  title,
  description,
  breadcrumbLabel,
  metaBadge,
}: SubpageHeaderProps) {
  const isRtl = locale === "ar";

  return (
    <section className="border-b border-[#DCE1E8] bg-white bg-architectural-grid">
      <div className="mx-auto max-w-[1360px] px-6 py-12 sm:py-16 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE1E8] pb-4 text-xs text-[#767E80]">
          <div className="flex items-center gap-2">
            <Link href={`/${locale}`} className="inline-flex min-h-[44px] items-center -my-2 hover:text-[#244976] lg:my-0 lg:min-h-0">
              {isRtl ? "الرئيسية" : "Home"}
            </Link>
            <span>/</span>
            <span className="font-medium text-[#244976]">{breadcrumbLabel}</span>
          </div>
          {metaBadge && (
            <span className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#244976]">
              {metaBadge}
            </span>
          )}
        </div>

        <Reveal>
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#244976]">
                {eyebrow}
              </p>
              <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-[#0F2036] sm:text-4xl lg:text-[44px]">
                {title}
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-[#465466] sm:text-[15px]">
                {description}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
