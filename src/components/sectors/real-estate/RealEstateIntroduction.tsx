"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/MotionProvider";

interface Props {
  locale: string;
}

export function RealEstateIntroduction({ locale }: Props) {
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section id="sector-details" className="border-b border-[#DCE1E8] bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-6">
            <Reveal>
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                {isRtl ? "الرؤية المؤسسية والتموضع" : "INSTITUTIONAL POSITIONING"}
              </p>

              <h2 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-[#0F2036] sm:text-4xl">
                {isRtl
                  ? "امتداد استثماري وعمراني يرتكز على خبرة المجموعة منذ عام 1989"
                  : "An Architectural & Investment Arm Built on Group Heritage Since 1989"}
              </h2>

              <p className="mt-5 text-[15px] leading-relaxed text-[#465466] sm:text-base">
                {isRtl
                  ? "تمثل شركة بارك للاستثمار والتطوير العقاري الذراع الاستثماري والعمراني لمجموعة بارك المتحدة، حيث تتجه نحو تطوير أصول عقارية نوعية في المراكز الاقتصادية الحيوية بالمملكة العربية السعودية برؤية ترتكز على الاستدامة وجودة البيئة العمرانية."
                  : "As the real estate investment and development arm of United Park Group, the company directs capital and planning toward purposeful urban assets across Saudi Arabia's active economic corridors, prioritizing architectural longevity and sustainable value."}
              </p>

              {/* Measured Architectural Divider */}
              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#DCE1E8] pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-[#244976]">
                    {isRtl ? "النطاق الجغرافي المستهدف" : "Geographic Focus"}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#0F2036]">
                    {isRtl
                      ? "المراكز الاقتصادية والحضرية بالمملكة"
                      : "Key Economic & Urban Hubs in KSA"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#244976]">
                    {isRtl ? "المواءمة الاستراتيجية" : "Strategic Alignment"}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#0F2036]">
                    {isRtl
                      ? "مستهدفات التحول العمراني لرؤية 2030"
                      : "Saudi Vision 2030 Urban Transformation"}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={`/${locale}/request-service?sector=park-real-estate`}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#0F2036] px-6 py-2.5 text-sm font-semibold text-white transition-[background-color] duration-200 hover:bg-[#244976]"
                >
                  <span>{isRtl ? "التواصل بشأن الفرص العقارية" : "Discuss Real Estate Opportunities"}</span>
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  href={`/${locale}/about`}
                  className="inline-flex min-h-[44px] items-center border border-[#DCE1E8] px-6 py-2.5 text-sm font-semibold text-[#0F2036] transition-[border-color,color] duration-200 hover:border-[#244976] hover:text-[#244976]"
                >
                  <span>{isRtl ? "عن مجموعة بارك المتحدة" : "About United Park Group"}</span>
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Architectural Frame Column */}
          <div className="lg:col-span-6">
            <Reveal delay={0.08}>
              <div className="border border-[#DCE1E8] bg-[#F7F8FA] p-3">
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#EFF2F5]">
                  <Image
                    src="/images/sectors/real-estate.jpg"
                    alt={
                      isRtl
                        ? "نموذج للعمارة التجارية والحضرية الحديثة في المملكة"
                        : "Contemporary commercial and urban architecture in Saudi Arabia"
                    }
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between px-2 pt-3 pb-1 text-xs text-[#6C7785]">
                  <span>
                    {isRtl
                      ? "تطوير الأصول التجارية والمنشآت الحضرية"
                      : "Commercial & Urban Asset Development"}
                  </span>
                  <span className="font-mono-tech text-[12px] sm:text-[11px] text-[#244976]">01</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
