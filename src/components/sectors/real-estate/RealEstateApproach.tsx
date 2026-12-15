"use client";

import { Reveal, StaggerContainer, StaggerItem } from "@/components/MotionProvider";

interface Props {
  locale: string;
}

export function RealEstateApproach({ locale }: Props) {
  const isRtl = locale === "ar";

  const pillars = [
    {
      step: "01",
      titleAr: "تقييم الفرص ودراسات الجدوى",
      titleEn: "Opportunity Assessment & Feasibility",
      descAr:
        "تخضع كل فرصة عقارية لتقييم اقتصادي ومكاني متأنٍ يدرس حيوية الموقع، واحتياجات السوق المحيط، والجدوى الاستثمارية على المدى الطويل.",
      descEn:
        "Every real estate opportunity undergoes structured economic and spatial feasibility review to evaluate location dynamics and long-term viability.",
      noteAr: "تحليل اقتصادي ومكاني",
      noteEn: "Economic & Spatial Review",
    },
    {
      step: "02",
      titleAr: "جودة التطوير والاستدامة العمرانية",
      titleEn: "Sustainable Urban Development",
      descAr:
        "الاعتماد على معايير عمرانية متزنة تعزز كفاءة الأصول واستدامتها التشغيلية، مع الاستفادة من البيئة الهندسية المتكاملة داخل المجموعة.",
      descEn:
        "Prioritizing durable architectural standards and operational sustainability, supported by United Park Group's broader engineering heritage.",
      noteAr: "استدامة وكفاءة الأصول",
      noteEn: "Long-Term Asset Quality",
    },
    {
      step: "03",
      titleAr: "تعظيم القيمة والشراكات الاستثمارية",
      titleEn: "Value Creation & Partnerships",
      descAr:
        "العمل على تنمية الأصول العقارية وتعظيم عائدها المعنوي والمادي بما يواكب التحول الاقتصادي والعمراني في المملكة، مع الترحيب بالشراكات النوعية.",
      descEn:
        "Cultivating asset value in step with Saudi Arabia's urban transformation while welcoming direct dialogue on strategic investment partnerships.",
      noteAr: "شراكات ونمو مستدام",
      noteEn: "Strategic Value Growth",
    },
  ];

  return (
    <section className="border-b border-[#DCE1E8] bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
              {isRtl ? "منهجية الاستثمار والتطوير" : "INVESTMENT & DEVELOPMENT APPROACH"}
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-4xl">
              {isRtl
                ? "رؤية هادئة ومنضبطة في دراسة وتنمية الأصول"
                : "A Disciplined, Measured Approach to Real Estate Stewardship"}
            </h2>
          </div>
        </Reveal>

        <StaggerContainer
          staggerDelay={0.08}
          className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3"
        >
          {pillars.map((p) => (
            <StaggerItem key={p.step}>
              <article className="flex h-full flex-col justify-between border-t-2 border-[#0F2036] bg-[#F7F8FA] p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-bold text-[#244976]">
                      {p.step}
                    </span>
                    <span className="text-[12px] sm:text-[11px] font-medium text-[#6C7785]">
                      {isRtl ? p.noteAr : p.noteEn}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-[#0F2036]">
                    {isRtl ? p.titleAr : p.titleEn}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#465466]">
                    {isRtl ? p.descAr : p.descEn}
                  </p>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
