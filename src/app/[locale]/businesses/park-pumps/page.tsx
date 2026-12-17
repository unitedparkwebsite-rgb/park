import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
} from "lucide-react";
import { GrundfosPortfolioSection } from "@/components/sectors/GrundfosPortfolioSection";
import { PumpsTechnicalHero } from "@/components/sectors/PumpsTechnicalHero";
import {
  COMPANY_INFO,
  ENGINEERING_APPLICATIONS,
  GROUP_SECTORS,
  PUMPS_DELIVERY_TIERS,
  WARRANTY_GOVERNANCE,
} from "@/data/company";
import { SECTOR_CATEGORY_LABELS } from "@/data/projects";
import { isValidLocale } from "@/lib/i18n";
import { getMergedProjects } from "@/lib/supabase/projects";
import { resolveProjectImageSrc } from "@/lib/validations/projects-cms";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isRtl = locale === "ar";
  return {
    title: isRtl
      ? "شركة بارك لحلول وأنظمة ضخ المياه | مجموعة بارك المتحدة"
      : "Park Water Pumping Solutions & Systems | United Park Group",
    description: isRtl
      ? "توريد وهندسة أنظمة ضخ المياه ومكافحة الحريق من العلامات العالمية Grundfos وReflex وAmeriflo وWilo، مع خدمات الفحص والتركيب الاختيارية وورش الصيانة المركزية في مكة والرياض."
      : "Engineering selection and supply of Grundfos, Reflex, Ameriflo, and Wilo water pumping & fire protection systems, backed by optional T&C/installation and central workshops in Makkah & Riyadh.",
  };
}

export default async function ParkPumpsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const sector = GROUP_SECTORS.find((s) => s.id === "park-pumps")!;
  const mergedProjects = await getMergedProjects();
  const pumpsProjectsCount = mergedProjects.filter((p) =>
    p.divisions.includes("park-pumps")
  ).length;
  const featuredPumpCodes = [
    "PRJ-01",
    "PRJ-02",
    "PRJ-04",
    "PRJ-19",
    "PRJ-31",
    "PRJ-32",
  ];
  const featuredPumpProjects = featuredPumpCodes
    .map((c) => mergedProjects.find((p) => p.code === c))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const productPortfolios = [
    {
      brand: "Reflex Winkelmann GmbH",
      roleEn: "Strategic Engineering & Pressurization Solutions (Germany)",
      roleAr: "حلول أوعية التمدد وتثبيت الضغط ومعالجة الشبكات",
      taglineEn: "German Precision in Expansion Vessels, Vacuum Degassing & Water Softening",
      taglineAr: "الدقة الألمانية في أوعية التمدد وتثبيت الضغط وإزالة الغازات من الشبكات",
      badge: "DIN / EN 13831",
      products: [
        {
          code: "REFIX DC & DE",
          nameEn: "Potable Water Expansion & Pressure Vessels",
          nameAr: "أوعية التمدد وخزانات الضغط لمياه الشرب (WRAS)",
          descEn: "WRAS-approved bladder expansion tanks with replaceable membranes and anti-corrosive coatings.",
          descAr: "خزانات تمدد معتمدة لمياه الشرب بأغشية قابلة للاستبدال ومقاومة للتآكل لمجموعات الضغط.",
          image: "/images/products/reflex-de-tank.png",
        },
        {
          code: "REFLEX G & SL",
          nameEn: "Heating & Chilled Water Expansion Vessels",
          nameAr: "أوعية التمدد لأنظمة التدفئة والتبريد المغلقة",
          descEn: "Engineered per DIN EN 13831 for central chilled water and closed-loop heating plants.",
          descAr: "مصممة وفق المعايير الأوروبية للشبكات المغلقة ومحطات التبريد والتسخين المركزي.",
          image: "/images/products/reflex-g-expansion.png",
        },
        {
          code: "REFLEXOMAT & VARIOMAT",
          nameEn: "Automated Compressor & Pump Pressurization Units",
          nameAr: "وحدات تثبيت الضغط التلقائية وإزالة الغازات الذائبة",
          descEn: "Microprocessor-controlled pressure maintenance with automatic water make-up and vacuum degassing.",
          descAr: "وحدات تحكم إلكترونية لتثبيت الضغط والتعويض التلقائي للمياه وإزالة الفقاعات الغازية.",
          image: "/images/products/reflex-variomat.png",
        },
        {
          code: "EXDIRT & EXVOID",
          nameEn: "Air Microbubble & 5.0 µm Dirt Separators",
          nameAr: "فواصل الفقاعات الهوائية وشوائب الشبكة حتى 5 ميكرون",
          descEn: "Permanent removal of circulating air bubbles and micro-particulates protecting boilers and chillers.",
          descAr: "تصفية مستمرة للفقاعات الهوائية والشوائب الدقيقة حتى 5 ميكرون لحماية الغلايات والمبردات.",
          image: "/images/products/reflex-air-separator.png",
        },
        {
          code: "FILLSOFT & REFIX WD",
          nameEn: "Water Softening Filtration & Water Hammer Arrestors",
          nameAr: "أنظمة تليين المياه وموانع الصدمات الهيدروليكية",
          descEn: "VDI 2035 compliant softening cartridges and water hammer arrestors mitigating pipeline pressure spikes.",
          descAr: "معالجة عسر المياه ومخمدات المطرقة المائية لحماية المواسير والصمامات من صدمات الضغط.",
          image: "/images/products/reflex-fillsoft.png",
        },
      ],
    },
    {
      brand: "Ameriflo",
      roleEn: "UL/FM Fire Protection Pumping Packages & Controls (USA)",
      roleAr: "حزم ومضخات مكافحة الحريق المعتمدة UL/FM ولوحات التحكم",
      taglineEn: "UL Listed & FM Approved Fire Pumping Systems & Packaged Skids",
      taglineAr: "مجموعات ضخ مكافحة الحريق المعتمدة عالمياً (UL/FM)",
      badge: "UL / FM CERTIFIED",
      products: [
        {
          code: "5030 SC & SC(2)",
          nameEn: "Axially Split-Case Fire Protection Pumps",
          nameAr: "مضخات مكافحة الحريق ذات الغلاف المشطور أفقياً",
          descEn: "Electric or diesel-driven split-case fire pumps delivering small to high-flow capabilities.",
          descAr: "وحدات إطفاء كهربائية أو بمحركات ديزل لتغطية معدلات التدفق الكبيرة في المنشآت والمطارات.",
          image: "/images/products/ameriflo-5030-sc.png",
        },
        {
          code: "5020 VI & 5010 ES",
          nameEn: "Vertical Inline & End-Suction Fire Pumps",
          nameAr: "مضخات حريق رأسية مدمجة وسحب طرفي للمساحات المحدودة",
          descEn: "Third-party certified fire protection pumps engineered for commercial plant rooms.",
          descAr: "مضخات حريق معتمدة توفر السلامة مع توفير المساحة داخل غرف المضخات الميكانيكية.",
          image: "/images/products/ameriflo-5020-vi.png",
        },
        {
          code: "5040 VT & 4770 ST",
          nameEn: "Vertical & Submersible Turbine Pumping Sets",
          nameAr: "مضخات التوربين الرأسية والغاطسة للخزانات الأرضية والآبار",
          descEn: "Specialized vertical turbine assemblies for wet wells and unpressurized underground reservoirs.",
          descAr: "أنظمة توربينية رأسية لمصادر المياه من الآبار العميقة والخزانات الأرضية.",
          image: "/images/products/ameriflo-5040-vt.png",
        },
        {
          code: "SERIES 9050 & 9070",
          nameEn: "Certified Diesel Engine Drivers & UL Fuel Tanks",
          nameAr: "محركات ديزل مخصصة مع خزانات وقود UL معتمدة",
          descEn: "Heavy-duty diesel drivers with vibration isolation cradles and certified supply tanks.",
          descAr: "محركات ديزل معزولة الاهتزازات مع خزانات وقود معتمدة بمواصفات UL.",
          image: "/images/products/ameriflo-series-9050-diesel.png",
        },
        {
          code: "GENESYS 50X5",
          nameEn: "GEN-PAC Pre-Engineered Booster Skids",
          nameAr: "مجموعات الضخ المجمعة مسبقاً (Skid Packages)",
          descEn: "Complete packaged skids integrating End Suction, Vertical Inline, Split Case, and controls.",
          descAr: "منظومات ضخ هندسية مجمعة ومختبرة مسبقاً لتقليص زمن التركيب الميداني.",
          image: "/images/products/ameriflo-series-50x5-skid.png",
        },
      ],
    },
    {
      brand: "Wilo",
      roleEn: "Water Supply, Transfer & Wastewater Pumping Systems",
      roleAr: "توريد ودعم أنظمة الضخ الألمانية في مشاريع المياه والصرف الصحي",
      taglineEn: "German Water Supply, Transfer & Wastewater Solutions",
      taglineAr: "حلول الضخ ونقل المياه والصرف الصحي مع خدمات الدعم والصيانة وقطع الغيار",
      badge: "SUPPORTED BRAND LINE",
      products: [
        {
          code: "Helix V & IL",
          nameEn: "Vertical Multistage & High-Efficiency Inline Pumps",
          nameAr: "مضخات رأسية متعددة المراحل ومضخات دوران مضمنة",
          descEn: "Corrosion-resistant compact inline centrifugal pumps for water supply and HVAC circulation.",
          descAr: "مضخات مدمجة مقاومة للتآكل لشبكات التغذية المائية والتبريد المركزي.",
          image: "/images/products/wilo-helix-v.png",
        },
        {
          code: "ATMOS TERA-SCH-HE & SCP",
          nameEn: "Horizontal Split-Case High-Flow Water Transport",
          nameAr: "مضخات السحب المزدوج لنقل المياه للمشاريع الكبرى",
          descEn: "Heavy-duty split-case pumps designed for high flow rates and continuous municipal water transport.",
          descAr: "مضخات لنقل المياه عبر مسافات طويلة بتدفقات عالية واستقرار هيدروليكي.",
          image: "/images/products/wilo-atmos-tera.png",
        },
        {
          code: "REXA CUT & REXA PRO",
          nameEn: "Submersible Sewage Cutting & Solids Handling Pumps",
          nameAr: "مضخات الصرف الصحي الغاطسة المزودة بأنظمة تقطيع",
          descEn: "Submersible wastewater pumps engineered with cutting systems for fibrous effluent.",
          descAr: "مضخات غاطسة بنظام تقطيع فولاذي لضخ مياه الصرف المحملة بالألياف والشوائب.",
          image: "/images/products/wilo-rexa-cut.png",
        },
        {
          code: "FA & TWI",
          nameEn: "Non-Clog Wastewater & Deep Well Submersibles",
          nameAr: "مضخات الصرف غير القابلة للانسداد ومضخات الآبار العميقة",
          descEn: "Heavy non-clog impellers for untreated wastewater and stainless-steel deep well submersibles.",
          descAr: "مضخات لا تسد للصرف الخام، ومضخات غاطسة لاستخراج المياه من الآبار العميقة.",
          image: "/images/products/wilo-fa.png",
        },
      ],
    },
  ];

  const lifecycleServices = [
    {
      icon: Truck,
      titleEn: "Central Workshops & Mobile Field Fleet",
      titleAr: "ورشتا الصيانة المركزية (مكة والرياض) والفرق الميدانية",
      descEn:
        "Equipped central workshops in Makkah and Riyadh Regions plus mobile field engineers executing diagnostics, motor alignment, impeller balancing, and inspections across Saudi Arabia.",
      descAr:
        "ورشتا صيانة مركزية في منطقتي مكة المكرمة والرياض مدعومتان بكادر من 28 متخصصاً لخدمات ما بعد البيع لتنفيذ الفحص الميداني وموازنة المحاور والإصلاح بالمواقع.",
      metric: isRtl ? "ورشتان مركزيتان · 28 فنياً" : "Makkah & Riyadh Workshops",
    },
    {
      icon: Zap,
      titleEn: "16 Sales & 04 Application Engineers",
      titleAr: "16 مهندس مبيعات و04 مهندسي تطبيقات فنية",
      descEn:
        "Dedicated engineering desk delivering equipment sizing, system curve selection, CAD/BIM technical submittals, and ISO 9906 test curve review.",
      descAr:
        "مكتب هندسي متخصص في اختيار المضخات وإعداد المخططات ومطابقة الاعتمادات ومنحنيات الأداء القياسية (ISO 9906) وتوفير ملفات BIM/CAD.",
      metric: isRtl ? "92% كفاءة ميدانية (2020–2025)" : "92% Efficiency (2020–2025)",
    },
    {
      icon: ShieldCheck,
      titleEn: "Genuine Spare Parts & Control Gear",
      titleAr: "قطع الغيار الأصلية ولوحات التحكم الذكية",
      descEn:
        "Local availability of mechanical seals, impellers, overhaul kits, Reflex membranes, Schneider Electric switchgear, BMS/SCADA integration, and VFD cabinets.",
      descAr:
        "توفير قطع الغيار الأصلية وموانع التسرب وأغشية خزانات الضغط ولوحات التحكم والمشغلات متغيرة التردد (VFD) وأنظمة الربط SCADA/BMS.",
      metric: isRtl ? "قطع غيار وتحكم أصلية" : "Genuine Parts & Controls",
    },
    {
      icon: Wrench,
      titleEn: "Optional Installation & Commissioning (T&C)",
      titleAr: "خدمات التركيب والاختبار والتشغيل التجريبي الاختيارية",
      descEn:
        "Available by commercial agreement: pre-installation verification, hydrostatic testing, electrical load & dry-running calibration, and client TOC handover.",
      descAr:
        "متاحة ضمن العقود المخصصة: فحوصات ما قبل التركيب، الاختبارات الهيدروستاتيكية، معايرة الحماية من التشغيل الجاف، والتشغيل التجريبي والتدريب.",
      metric: isRtl ? "حسب نطاق العرض المعتمد" : "Per Approved Contract",
    },
  ];

  const heroDescription = isRtl
    ? "توريد وهندسة أنظمة ضخ المياه، وتعزيز الضغط، ومكافحة الحريق، ولوحات التحكم عبر علامات عالمية رائدة وورش صيانة مركزية في مكة والرياض."
    : "Integrated engineering selection and supply of water pumping, fire protection, and control packages backed by central workshops in Makkah & Riyadh.";

  return (
    <>
      <PumpsTechnicalHero
        locale={locale}
        title={isRtl ? sector.nameAr : sector.nameEn}
        description={heroDescription}
      />

      {/* Sector Executive Summary */}
      <section id="sector-details" className="border-b border-[#DCE1E8] bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
              <span className="h-2 w-2 rounded-full bg-[#244976]" />
              <span>{isRtl ? "الريادة في حلول وهندسة المياه" : "LEADERSHIP IN WATER SYSTEMS"}</span>
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-4xl">
              {isRtl
                ? "موردون ومزودو حلول هندسية متكاملة لكبرى العلامات العالمية"
                : "Integrated Pumping Engineering & Supply for Global Water Brands"}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#465466]">
              {isRtl ? sector.descriptionAr : sector.descriptionEn}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#767E80]">
              {isRtl
                ? `انطلاقاً من خبرتنا الممتدة منذ 1989 وكادر يتجاوز ${COMPANY_INFO.workforce.totalEmployees} موظف، تقدم شركة بارك منظومة واضحة تفصل بين التوريد الأساسي والتركيب والتشغيل الاختياريين لضمان الشفافية التعاقدية في المشاريع الحكومية والخاصة.`
                : `Backed by experience since 1989 and ${COMPANY_INFO.workforce.totalEmployees} staff, United Park delivers structured pumping packages clearly separating core equipment supply from optional installation, T&C, and periodic inspection scopes.`}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href={`/${locale}/request-service?sector=park-pumps`}
                className="inline-flex h-12 items-center gap-2 bg-[#244976] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#1B385C]"
              >
                <span>{isRtl ? "طلب استشارة أو عرض سعر لأنظمة الضخ" : "Request Pumping Systems Quote"}</span>
                <Arrow className="h-4 w-4" />
              </Link>
              <Link
                href={`/${locale}/projects`}
                className="inline-flex h-12 items-center border border-[#244976] px-7 text-sm font-semibold text-[#244976] transition-colors hover:bg-[#EEF3F8]"
              >
                <span>
                  {isRtl
                    ? `استعراض سجلات المضخات والمياه (${pumpsProjectsCount})`
                    : `View Pumping Records (${pumpsProjectsCount})`}
                </span>
              </Link>
            </div>
          </div>

          {/* Visual Sector Assets & Warranty Summary Box */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="relative flex aspect-square flex-col items-center justify-center border border-[#DCE1E8] bg-white p-5 shadow-xs">
                <Image
                  src="/images/sectors/pumps-vertical.webp"
                  alt={isRtl ? "مضخات متعددة المراحل عمودية" : "Vertical Multistage Pumps"}
                  width={1312}
                  height={1199}
                  sizes="(max-width: 1024px) 45vw, 240px"
                  className="max-h-40 w-auto object-contain"
                />
                <span className="font-mono-tech mt-3 text-[12px] sm:text-[11px] font-semibold text-[#244976]">
                  {isRtl ? "مضخات متعددة المراحل" : "Multistage Booster Sets"}
                </span>
              </div>
              <div className="relative flex aspect-square flex-col items-center justify-center border border-[#DCE1E8] bg-white p-5 shadow-xs">
                <Image
                  src="/images/sectors/pumps-industrial.webp"
                  alt={isRtl ? "مضخات السحب الأفقي الصناعية" : "Industrial End-Suction Pump"}
                  width={1536}
                  height={1024}
                  sizes="(max-width: 1024px) 45vw, 240px"
                  className="max-h-40 w-auto object-contain"
                />
                <span className="font-mono-tech mt-3 text-[12px] sm:text-[11px] font-semibold text-[#244976]">
                  {isRtl ? "مضخات السحب الأفقي" : "End-Suction Industrial"}
                </span>
              </div>
            </div>

            <div className="border border-[#244976]/30 bg-[#EEF3F8] p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#244976]">
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {isRtl ? WARRANTY_GOVERNANCE.periodAr : WARRANTY_GOVERNANCE.periodEn}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#465466]">
                {isRtl
                  ? WARRANTY_GOVERNANCE.commencementAr
                  : WARRANTY_GOVERNANCE.commencementEn}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTRACTUAL DELIVERY MODEL & WARRANTY GOVERNANCE (2026 PQ p.48-49 & p.289) */}
      <section className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-14 sm:py-20">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                {isRtl ? "نطاق التوريد والتركيب والضمان الموثق" : "DELIVERY TIERS & WARRANTY GOVERNANCE"}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                {isRtl
                  ? "مستويات التعاقد: التوريد الأساسي مقابل الخدمات الاختيارية"
                  : "Core Supply vs. Optional Installation, T&C & Inspections"}
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#767E80]">
              {isRtl ? "نطاق التعاقد والخدمة القياسي" : "STANDARD CONTRACTUAL DELIVERY TIERS"}
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PUMPS_DELIVERY_TIERS.map((tier) => (
              <div
                key={tier.code}
                className="flex flex-col justify-between border border-[#DCE1E8] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-xs font-bold text-[#244976]">
                      {tier.code}
                    </span>
                    <span
                      className={`border px-2 py-0.5 text-[12px] sm:text-[10px] font-semibold ${
                        tier.tierType === "core"
                          ? "border-[#244976]/30 bg-[#EEF3F8] text-[#244976]"
                          : "border-amber-200 bg-amber-50 text-amber-900"
                      }`}
                    >
                      {isRtl ? tier.badgeAr : tier.badgeEn}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#0F2036]">
                    {isRtl ? tier.titleAr : tier.titleEn}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#465466]">
                    {isRtl ? tier.descAr : tier.descEn}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Warranty Terms & Exclusions Panel */}
          <div className="mt-8 border border-[#DCE1E8] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] pb-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F2036]">
                <ShieldCheck className="h-5 w-5 text-[#244976]" />
                <span>
                  {isRtl
                    ? "ضوابط وشروط الضمان الهندسي المحدود لمدة سنتين"
                    : "Two-Year Limited Equipment Warranty Governance"}
                </span>
              </div>
              <span className="font-mono-tech text-[12px] sm:text-[11px] text-[#767E80]">
                {isRtl ? "يسري وفق شروط التشغيل القياسية والعقد المعتمد" : "SUBJECT TO STANDARD O&M COMPLIANCE"}
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#465466] sm:text-sm">
              {isRtl ? WARRANTY_GOVERNANCE.coverageAr : WARRANTY_GOVERNANCE.coverageEn}
            </p>

            <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {(isRtl
                ? WARRANTY_GOVERNANCE.conditionsAndExclusionsAr
                : WARRANTY_GOVERNANCE.conditionsAndExclusionsEn
              ).map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 border border-[#DCE1E8] bg-[#F7F8FA] p-3.5 text-xs leading-relaxed text-[#465466]"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#244976]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PRODUCTS & SOLUTIONS CATALOG (BY BRAND & APPLICATION) */}
      <section id="products-catalog" className="border-b border-[#DCE1E8] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                {isRtl ? "محفظة المنتجات والأنظمة الهندسية" : "PRODUCTS & SYSTEMS PORTFOLIO"}
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F2036] sm:text-4xl">
                {isRtl
                  ? "منتجات وأنظمة الضخ والحريق وتثبيت الضغط"
                  : "Pumping, Fire Protection & Pressurization Systems by Brand"}
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#767E80]">
              {isRtl ? "مواصفات قياسية عالمية" : "GLOBAL ENGINEERING STANDARDS"}
            </span>
          </div>

          <div className="mt-12 space-y-12">
            <GrundfosPortfolioSection locale={locale} />

            {productPortfolios.map((portfolio) => (
              <div
                key={portfolio.brand}
                className="border border-[#DCE1E8] bg-[#F7F8FA] p-6 sm:p-10"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 lg:flex-row lg:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-2xl font-bold text-[#0F2036] sm:text-3xl">
                        {portfolio.brand}
                      </h3>
                      <span className="border border-[#244976]/30 bg-white px-2.5 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold text-[#244976]">
                        {portfolio.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#244976]">
                      {isRtl ? portfolio.roleAr : portfolio.roleEn}
                    </p>
                    <p className="mt-1 text-xs text-[#767E80]">
                      {isRtl ? portfolio.taglineAr : portfolio.taglineEn}
                    </p>
                  </div>

                  <Link
                    href={`/${locale}/request-service?sector=park-pumps`}
                    className="inline-flex h-10 items-center justify-center gap-2 border border-[#244976] bg-white px-5 text-xs font-semibold text-[#244976] transition-colors hover:bg-[#244976] hover:text-white max-lg:h-11"
                  >
                    <span>{isRtl ? `طلب تسعير منتجات ${portfolio.brand}` : `Inquire About ${portfolio.brand}`}</span>
                    <Arrow className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {portfolio.products.map((prod) => (
                    <div
                      key={prod.code}
                      className="group flex flex-col justify-between border border-[#DCE1E8] bg-white p-5 transition-all duration-300 hover:border-[#244976] hover:shadow-md"
                    >
                      <div>
                        <div className="relative mb-4 flex h-48 w-full items-center justify-center overflow-hidden rounded-xs border border-slate-100 bg-[#F9FAFC] p-3 transition-transform duration-300 group-hover:scale-102">
                          <Image
                            src={prod.image}
                            alt={isRtl ? prod.nameAr : prod.nameEn}
                            width={300}
                            height={220}
                            sizes="300px"
                            className="max-h-40 w-auto object-contain transition-transform duration-300"
                          />
                          <span className="absolute end-2 top-2 rounded-xs border border-slate-200/80 bg-white/90 px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-bold text-[#244976]">
                            {prod.code}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-xs font-bold text-[#244976]">
                            {prod.code}
                          </span>
                          <span className="h-1.5 w-1.5 rounded-full bg-[#B4B8BB] transition-colors group-hover:bg-[#244976]" />
                        </div>
                        <h4 className="mt-2 text-base font-bold text-[#0F2036] transition-colors group-hover:text-[#244976]">
                          {isRtl ? prod.nameAr : prod.nameEn}
                        </h4>
                        <p className="mt-2 text-xs leading-relaxed text-[#465466]">
                          {isRtl ? prod.descAr : prod.descEn}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-[#DCE1E8]/70 pt-3">
                        <Link
                          href={`/${locale}/request-service?sector=park-pumps`}
                          className="inline-flex items-center gap-1.5 font-mono-tech text-[12px] sm:text-[11px] font-bold text-[#244976] transition-colors hover:text-[#0F2036] max-lg:min-h-[44px]"
                        >
                          <span>{isRtl ? "طلب مواصفات فنية أو فحص" : "Request Technical Specs"}</span>
                          <Arrow className="h-3 w-3 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PUMPING INSTALLATIONS */}
      <section className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-14 sm:py-20">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                <Building2 className="h-4 w-4" />
                <span>{isRtl ? "سجل مشاريع الضخ والمحطات" : "SELECTED PUMPING INSTALLATIONS"}</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                {isRtl
                  ? "مشاريع موثقة في أنظمة الضخ ومحطات المياه"
                  : "Documented Pumping Systems & Utility Stations"}
              </h2>
            </div>
            <Link
              href={`/${locale}/projects`}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#244976] hover:underline max-lg:min-h-[44px]"
            >
              <span>
                {isRtl
                  ? `عرض جميع سجلات الضخ (${pumpsProjectsCount})`
                  : `Browse All ${pumpsProjectsCount} Pumping Records`}
              </span>
              <Arrow className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredPumpProjects.map((project) => {
              const sec = SECTOR_CATEGORY_LABELS[project.sectorCategory];
              const projImg = resolveProjectImageSrc(project.image);
              return (
                <Link
                  key={project.id}
                  href={`/${locale}/projects/${project.slug}`}
                  className="group flex flex-col justify-between border border-[#DCE1E8] bg-white transition-all hover:border-[#244976]/60 hover:shadow-md"
                >
                  <div>
                    <div className="relative aspect-16/10 w-full overflow-hidden bg-[#EFF2F5]">
                      {projImg && (
                        <Image
                          src={projImg.src}
                          alt={isRtl ? project.nameAr : project.nameEn}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          {...(projImg.unoptimized ? { unoptimized: true } : {})}
                        />
                      )}
                      <span className="absolute top-3 start-3 border border-white/25 bg-[#0F2036]/85 px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold text-white">
                        {project.code}
                      </span>
                    </div>
                    <div className="p-5">
                      <span className="font-mono-tech text-[12px] sm:text-[10px] font-semibold text-[#244976]">
                        {isRtl ? sec.ar : sec.en}
                      </span>
                      <h3 className="mt-1.5 text-base font-bold text-[#0F2036] group-hover:text-[#244976]">
                        {isRtl ? project.nameAr : project.nameEn}
                      </h3>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#767E80]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#244976]" />
                        <span>{isRtl ? project.locationAr : project.locationEn}</span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#465466] line-clamp-2">
                        {isRtl ? project.scopeAr : project.scopeEn}
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-[#DCE1E8] px-5 py-3 text-xs font-semibold text-[#244976]">
                    <span className="inline-flex items-center gap-1">
                      <span>{isRtl ? "عرض التفاصيل" : "View Case Study"}</span>
                      <Arrow className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* LIFECYCLE ENGINEERING & AFTER-SALES SERVICES */}
      <section className="border-b border-[#DCE1E8] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
              {isRtl ? "خدمات الصيانة والتشغيل" : "LIFECYCLE ENGINEERING & SUPPORT"}
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F2036] sm:text-4xl">
              {isRtl
                ? "خدمات ما بعد البيع، الورش المركزية، والاختبار الميداني"
                : "After-Sales Support, Central Workshops & Field Testing"}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#465466]">
              {isRtl
                ? "تستمر خدماتنا بعد التوريد عبر ورشتي الصيانة المركزية في مكة والرياض وكادر الدعم الفني المتخصص وتوافر قطع الغيار الأصلية."
                : "Support extends throughout the system lifecycle via central maintenance workshops in Makkah and Riyadh Regions, trained field engineers, and genuine parts stock."}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-px border border-[#DCE1E8] bg-[#DCE1E8] sm:grid-cols-2 lg:grid-cols-4">
            {lifecycleServices.map((srv, idx) => {
              const Icon = srv.icon;
              return (
                <div
                  key={idx}
                  className="group flex flex-col justify-between bg-white p-7 transition-all duration-300 hover:bg-[#F9FAFC]"
                >
                  <div>
                    <div className="flex h-12 w-12 items-center justify-center border border-[#244976]/30 bg-[#EEF3F8] text-[#244976]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-mono-tech mt-4 block text-[12px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#244976]">
                      {srv.metric}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-[#0F2036]">
                      {isRtl ? srv.titleAr : srv.titleEn}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#465466]">
                      {isRtl ? srv.descAr : srv.descEn}
                    </p>
                  </div>
                  <div className="mt-6 h-0.5 w-10 bg-[#DCE1E8] transition-all duration-300 group-hover:w-16 group-hover:bg-[#244976]" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* APPLICATION DOMAINS & ENGINEERING CAPABILITIES */}
      <section className="bg-[#0F2036] bg-architectural-grid-dark py-14 text-white sm:py-20">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B4B8BB]">
                {isRtl ? "النطاقات الهندسية المعتمدة" : "CAPABILITIES & APPLICATION MATRIX"}
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                {isRtl
                  ? "مجالات وتطبيقات الضخ والتحكم والاختبارات"
                  : "Pump Supply, Controls, BIM & Testing Capabilities"}
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#B4B8BB]">
              {isRtl
                ? `${ENGINEERING_APPLICATIONS.length} مجالات ونطاقات فنية`
                : `0${ENGINEERING_APPLICATIONS.length} ENGINEERING CAPABILITIES`}
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-px border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-3">
            {ENGINEERING_APPLICATIONS.map((app) => (
              <div key={app.code} className="bg-[#0F2036] p-6">
                <span className="font-mono-tech text-xs text-[#3B82F6]">
                  {app.code}
                </span>
                <h3 className="mt-2.5 text-base font-semibold text-white">
                  {isRtl ? app.titleAr : app.titleEn}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#E2E4E3]/80">
                  {isRtl ? app.descAr : app.descEn}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom Conversion Action */}
          <div className="mt-12 flex flex-col items-center justify-between gap-6 border-t border-white/15 pt-8 sm:flex-row">
            <div>
              <h4 className="text-xl font-bold text-white">
                {isRtl ? "هل لديك مشروع أو استفسار فني عن أنظمة الضخ؟" : "Have a Pumping Engineering Inquiry?"}
              </h4>
              <p className="mt-1 text-xs text-[#B4B8BB]">
                {isRtl
                  ? "مهندسونا جاهزون لمراجعة المتطلبات وتقديم التوصيف الفني المناسب."
                  : "Our engineering specialists are ready to evaluate project requirements and provide technical guidance."}
              </p>
            </div>
            <Link
              href={`/${locale}/request-service?sector=park-pumps`}
              className="inline-flex h-11 items-center gap-2 bg-[#244976] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#3B82F6]"
            >
              <span>{isRtl ? "تقديم طلب خدمة أو استشارة" : "Submit Pumping Service Request"}</span>
              <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
