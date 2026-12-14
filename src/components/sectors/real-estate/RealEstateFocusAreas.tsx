"use client";

import { Building2, Factory, Home, LineChart } from "lucide-react";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/MotionProvider";

interface Props {
  locale: string;
}

export function RealEstateFocusAreas({ locale }: Props) {
  const isRtl = locale === "ar";

  // Strictly grounded in verified company.ts sector highlights
  const focusAreas = [
    {
      code: "01",
      icon: Building2,
      titleAr: "تطوير الأصول التجارية والمجمعات اللوجستية",
      titleEn: "Commercial Assets & Logistics Park Development",
      descAr:
        "توجيه الاستثمارات نحو تطوير المرافق التجارية والمجمعات اللوجستية الحديثة التي تخدم الحركة الاقتصادية وسلاسل الإمداد في المدن الرئيسية.",
      descEn:
        "Channeling development focus into modern commercial properties and logistics parks designed to serve active trade and supply-chain corridors.",
      tagAr: "أصول تجارية ولوجستية",
      tagEn: "Commercial & Logistics",
    },
    {
      code: "02",
      icon: Factory,
      titleAr: "المنشآت والمرافق الصناعية الاستراتيجية",
      titleEn: "Strategic Industrial Facilities & Parks",
      descAr:
        "تطوير منشآت ومرافق صناعية نوعية تستجيب لمتطلبات النمو الصناعي في المملكة وتوفر بنية تشغيلية مرنة ومستدامة.",
      descEn:
        "Developing purpose-built industrial facilities aligned with the Kingdom's industrial expansion and resilient operational infrastructure needs.",
      tagAr: "مرافق صناعية",
      tagEn: "Industrial Sector",
    },
    {
      code: "03",
      icon: Home,
      titleAr: "المشاريع السكنية والتجمعات العمرانية الراقية",
      titleEn: "High-Value Residential Communities",
      descAr:
        "التركيز على المجتمعات السكنية والعمرانية ذات التصميم المتوازن الذي يرتقي بجودة الحياة ويحقق قيمة مستدامة للسكان والمستثمرين.",
      descEn:
        "Focusing on thoughtfully planned residential communities that elevate quality of living while preserving enduring architectural value.",
      tagAr: "مجتمعات عمرانية",
      tagEn: "Residential Living",
    },
    {
      code: "04",
      icon: LineChart,
      titleAr: "إدارة واستثمار الأصول المتوافقة مع رؤية 2030",
      titleEn: "Asset Management Aligned with Vision 2030",
      descAr:
        "إدارة وتنمية المحفظة العقارية وفق منهجية استثمارية متزنة تستهدف تعظيم قيمة الأصول ومواكبة التحول العمراني في المملكة.",
      descEn:
        "Managing and cultivating real estate assets through disciplined stewardship aimed at long-term value creation aligned with Saudi Vision 2030.",
      tagAr: "استدامة الأصول",
      tagEn: "Asset Stewardship",
    },
  ];

  return (
    <section className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-16 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-6 border-b border-[#DCE1E8] pb-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                {isRtl ? "مجالات التركيز العقاري" : "REAL ESTATE FOCUS AREAS"}
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-4xl">
                {isRtl
                  ? "أربعة مسارات استثمارية وتطويرية متوازنة"
                  : "Four Balanced Real Estate & Investment Pillars"}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#465466] lg:col-span-5">
              {isRtl
                ? "تتوزع اهتمامات الشركة العقارية على قطاعات نوعية تجمع بين الجدوى الاقتصادية والاحتياج العمراني الفعلي في السوق السعودي."
                : "Our real estate mandate spans targeted asset classes that balance long-term economic viability with Saudi Arabia's evolving urban demand."}
            </p>
          </div>
        </Reveal>

        {/* Architectural Ledger Rows — Distinct from typical SaaS cards */}
        <StaggerContainer staggerDelay={0.06} className="mt-4 divide-y divide-[#DCE1E8] border-b border-[#DCE1E8]">
          {focusAreas.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.code}>
                <div className="group grid grid-cols-1 gap-6 py-8 transition-colors duration-200 hover:bg-white/80 sm:px-4 lg:grid-cols-12 lg:items-center">
                  <div className="flex items-center gap-4 lg:col-span-2">
                    <span className="font-mono-tech text-sm font-semibold text-[#244976]">
                      {item.code}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center border border-[#DCE1E8] bg-white text-[#0F2036] transition-colors duration-200 group-hover:border-[#244976] group-hover:text-[#244976]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="lg:col-span-4">
                    <h3 className="text-lg font-bold text-[#0F2036] sm:text-xl">
                      {isRtl ? item.titleAr : item.titleEn}
                    </h3>
                  </div>

                  <div className="lg:col-span-4">
                    <p className="text-sm leading-relaxed text-[#465466]">
                      {isRtl ? item.descAr : item.descEn}
                    </p>
                  </div>

                  <div className="flex lg:col-span-2 lg:justify-end">
                    <span className="inline-flex items-center border border-[#DCE1E8] bg-white px-3 py-1 text-xs font-medium text-[#465466]">
                      {isRtl ? item.tagAr : item.tagEn}
                    </span>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
