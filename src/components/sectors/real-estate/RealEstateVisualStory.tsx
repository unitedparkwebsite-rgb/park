"use client";

import Image from "next/image";
import { Reveal } from "@/components/MotionProvider";

interface Props {
  locale: string;
}

export function RealEstateVisualStory({ locale }: Props) {
  const isRtl = locale === "ar";

  return (
    <section className="bg-[#0F2036] py-16 text-white sm:py-24">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Editorial Architectural Image */}
          <div className="lg:col-span-7">
            <Reveal>
              <div className="relative aspect-[16/9] w-full overflow-hidden border border-white/15 bg-[#0A1626]">
                <Image
                  src="/media/scene3-end.jpg"
                  alt={
                    isRtl
                      ? "تصور معماري يعكس التوجه العمراني لشركة بارك للاستثمار والتطوير العقاري"
                      : "Architectural perspective reflecting Park Real Estate urban development direction"
                  }
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2036]/75 via-transparent to-transparent"
                />
                <p className="absolute bottom-4 start-4 end-4 text-xs text-white/85">
                  {isRtl
                    ? "مشهد معماري تعبيري يجسد التوجه التصميمي في البيئات التجارية والعمرانية"
                    : "Illustrative architectural perspective reflecting our commercial and urban direction"}
                </p>
              </div>
            </Reveal>
          </div>

          {/* Typographic Architectural Narrative */}
          <div className="lg:col-span-5">
            <Reveal delay={0.08}>
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-sky-300">
                {isRtl ? "التوجه العمراني والمعماري" : "ARCHITECTURAL DIRECTION"}
              </p>

              <h2 className="mt-4 text-2xl font-bold leading-snug text-white sm:text-3xl">
                {isRtl
                  ? "بيئات أعمال ومجتمعات عمرانية مصممة للاستدامة والقيمة"
                  : "Commercial Environments & Communities Built for Lasting Value"}
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-[#C5D2E0] sm:text-base">
                {isRtl
                  ? "ننظر إلى التطوير العقاري بوصفه استثماراً طويل الأمد في المكان والإنسان؛ حيث يتكامل التخطيط العمراني المدروس مع متطلبات الأداء العملي لتشكيل أصول قادرة على مواكبة النمو الاقتصادي في المملكة."
                  : "We view real estate development as a long-term commitment to place and purpose — uniting disciplined spatial planning with practical performance to shape assets aligned with Saudi Arabia's economic growth."}
              </p>

              <div className="mt-8 space-y-4 border-t border-white/15 pt-6 text-sm text-[#E2E4E3]">
                <div className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-sky-400" />
                  <span>
                    {isRtl
                      ? "مواءمة التوجهات التطويرية مع المراكز الاقتصادية الحيوية"
                      : "Aligning development focus with high-activity economic corridors"}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-sky-400" />
                  <span>
                    {isRtl
                      ? "توازن بين الوظيفة التشغيلية والرصانة المعمارية"
                      : "Balancing operational utility with architectural restraint"}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-sky-400" />
                  <span>
                    {isRtl
                      ? "تقييم فرص الشراكات العقارية على أسس اقتصادية واضحة"
                      : "Evaluating real estate partnerships on clear economic fundamentals"}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
