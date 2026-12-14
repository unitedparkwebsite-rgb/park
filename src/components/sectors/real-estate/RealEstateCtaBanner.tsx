"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/MotionProvider";

interface Props {
  locale: string;
}

export function RealEstateCtaBanner({ locale }: Props) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-16 sm:py-20">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-8 border border-[#DCE1E8] bg-white p-8 sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                {isRtl ? "القنوات الاستثمارية والعقارية" : "INVESTMENT & DEVELOPMENT INQUIRIES"}
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                {isRtl
                  ? "تواصل مع فريق بارك للاستثمار والتطوير العقاري"
                  : "Connect with Park Real Estate Investment & Development"}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#465466] sm:text-base">
                {isRtl
                  ? "نرحب بالاستفسارات المباشرة حول الفرص العقارية، ودراسات التطوير، والشراكات الاستثمارية عبر بوابة الطلبات الرسمية للمجموعة."
                  : "We welcome direct inquiries regarding real estate opportunities, development initiatives, and investment partnerships through our official group portal."}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <Link
                href={`/${locale}/request-service?sector=park-real-estate`}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#244976] px-7 py-3 text-sm font-semibold text-white transition-[background-color] duration-200 hover:bg-[#0F2036]"
              >
                <span>{isRtl ? "تقديم استفسار عقاري" : "Submit Real Estate Inquiry"}</span>
                <Arrow className="h-4 w-4" />
              </Link>
              <Link
                href={`/${locale}/businesses`}
                className="inline-flex min-h-[44px] items-center justify-center border border-[#DCE1E8] bg-white px-6 py-3 text-sm font-semibold text-[#0F2036] transition-[border-color,color] duration-200 hover:border-[#244976] hover:text-[#244976]"
              >
                <span>{isRtl ? "استعراض جميع القطاعات" : "Explore All Sectors"}</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
