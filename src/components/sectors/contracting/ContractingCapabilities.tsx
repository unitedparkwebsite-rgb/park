import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { Reveal } from "@/components/MotionProvider";

interface CapabilityItem {
  code: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  image: string;
  imageAltAr: string;
  imageAltEn: string;
  tagAr: string;
  tagEn: string;
  highlightsAr: string[];
  highlightsEn: string[];
}

const CAPABILITIES: CapabilityItem[] = [
  {
    code: "01",
    titleAr: "المقاولات العامة والإنشاءات الصناعية والمدنية",
    titleEn: "General Contracting, Civil & Industrial Structures",
    tagAr: "موثق ميدانياً · مصنع دار الزيتون والمنشآت العسكرية",
    tagEn: "Site Documented · Industrial & Institutional Builds",
    descAr:
      "تنفيذ المنشآت الصناعية والمباني الإدارية والمستودعات ومباني أجهزة المحاكاة العسكرية، بدءاً من أعمال الحفر والأساسات والخرسانة المسلحة والمنشآت المعدنية وحتى تسليم الموقع وساحات التشغيل.",
    descEn:
      "Turnkey execution of industrial plants, administrative buildings, warehouses, and defense simulator facilities—from excavation, reinforced concrete foundations, and pre-engineered steel structures to facade completion and asphalt yards.",
    image: "/images/projects/pq2026/olive-factory-01-steel-structure.webp",
    imageAltAr: "الإنشاءات المعدنية والخرسانية في مصنع دار الزيتون بمدينة الملك عبدالله الاقتصادية",
    imageAltEn: "Steel structure and civil works at Dar Al Zaytoon Factory in KAEC",
    highlightsAr: [
      "الخرسانة المسلحة والنجارة والحدادة والأساسات",
      "المباني المعدنية والهياكل الصناعية والمستودعات",
      "مباني التدريب والمنشآت العسكرية والإدارية",
      "تسليم الواجهات والساحات والأعمال المدنية المتكاملة",
    ],
    highlightsEn: [
      "Reinforced concrete frameworks, formwork & foundations",
      "Pre-engineered steel structures & industrial facilities",
      "Defense simulator halls, warehouses & institutional builds",
      "Turnkey architectural finishing & external site yards",
    ],
  },
  {
    code: "02",
    titleAr: "الأعمال الكهروميكانيكية وأنظمة التكييف والغلايات (MEP)",
    titleEn: "Electromechanical Works, Chillers, Boilers & HVAC (MEP)",
    tagAr: "موثق ميدانياً · مدينة الملك عبدالعزيز العسكرية وجيلاتين السعودية",
    tagEn: "Site Documented · Chiller Plants, Boilers & HVAC",
    descAr:
      "توريد وتركيب وتشغيل محطات التبريد والمبردات الهوائية، والغلايات المركزية، والمبادلات الحرارية، ووحدات مناولة الهواء (AHU)، وشبكات الأنابيب المعزولة ومجاري الهواء، إضافة إلى حفر وتمديد الكابلات الكهربائية.",
    descEn:
      "Execution and commissioning of air-cooled chiller plants, central heating boilers, calorifiers/heat exchangers, air handling units (AHU), insulated chilled-water risers, ductwork, and underground power cabling works.",
    image: "/images/projects/pq2026/saudi-gelatin-01-hvac-plumbing.webp",
    imageAltAr: "الأعمال الكهروميكانيكية وشبكات التكييف والأنابيب في مصنع الجيلاتين بمكة",
    imageAltEn: "Industrial HVAC ductwork and chilled water piping at Saudi Gelatin Factory",
    highlightsAr: [
      "محطات التشيلر ووحدات مناولة الهواء ومجاري التكييف",
      "الغلايات المركزية والمبادلات الحرارية وعزل الأنابيب",
      "حفر وتمديد الكابلات الأرضية وأعمدة الإنارة",
      "ربط أنظمة الطاقة الاحتياطية والمولدات ولوحات التشغيل",
    ],
    highlightsEn: [
      "Air-cooled chiller plants, AHU platforms & industrial ducting",
      "Central heating boilers, calorifiers & insulated piping",
      "Underground multi-duct power cabling & lighting feeds",
      "Backup diesel generator integration & power distribution",
    ],
  },
  {
    code: "03",
    titleAr: "محطات الضخ وشبكات المياه والصرف الصحي والتحلية",
    titleEn: "Pumping Stations, Water Utilities & Sewage Networks",
    tagAr: "موثق بالصور وشهادات الإنجاز · جامعة أم القرى والمحطات الحكومية",
    tagEn: "Photographed & Certified · Pumping Stations & Utilities",
    descAr:
      "تنفيذ وإعادة تأهيل محطات الضخ الرئيسية وشبكات مياه الشرب وتصريف السيول والصرف الصحي، شاملاً مجمعات الصمامات والسكادا (SCADA/HMI)، ولوحات التوزيع الكهربائية والمولدات ومجموعات تعزيز الضغط.",
    descEn:
      "Rehabilitation and construction of main water pumping stations, municipal sewage lifting systems, stormwater drainage stations, SCADA/HMI monitoring rooms, electrical switchgear, and booster packages.",
    image: "/images/projects/pq2026/uqu-water-01-valves-header.webp",
    imageAltAr: "إعادة تأهيل محطة المياه الرئيسية بجامعة أم القرى",
    imageAltEn: "Rehabilitated main water station valves and manifolds at Umm Al-Qura University",
    highlightsAr: [
      "تأهيل محطات الضخ الرئيسية وغرف الصمامات والخطوط الناقلة",
      "محطات رفع مياه الصرف الصحي وتصريف مياه الأمطار والسيول",
      "دمج أنظمة SCADA والمحركات متغيرة التردد (VFD)",
      "الاختبارات الهيدروستاتيكية والتسليم الابتدائي والنهائي",
    ],
    highlightsEn: [
      "Main pumping station rehabilitation, headers & valve rooms",
      "Municipal wastewater lifting & stormwater drainage stations",
      "SCADA/HMI automation & VFD variable-speed drive cabinets",
      "Hydrostatic pressure testing & formal client handover",
    ],
  },
  {
    code: "04",
    titleAr: "منظومات ومجموعات مكافحة الحريق المعتمدة (UL/FM)",
    titleEn: "Certified Fire Protection & Pumping Packages (UL/FM)",
    tagAr: "أنظمة سلامة ومضخات إطفاء للمصانع والمرافق",
    tagEn: "Industrial & Institutional Fire Life-Safety",
    descAr:
      "توريد وتركيب واختبار مجموعات مضخات الحريق الكهربائية والديزل والـ Jockey، وشبكات الإطفاء والأنابيب الرئيسية للمصانع والمجمعات والمستشفيات والمباني الحكومية وفق الاشتراطات المعتمدة.",
    descEn:
      "Engineering installation, hydrostatic testing, and commissioning of electric, diesel, and jockey fire pump skids and main fire suppression distribution networks for factories, medical cities, and government complexes.",
    image: "/images/projects/pq2026/olive-factory-06-fire-pump-skid.webp",
    imageAltAr: "مجموعة مضخات الحريق الكهربائية والديزل الميدانية",
    imageAltEn: "Field installed electric and diesel UL/FM fire pump skid",
    highlightsAr: [
      "حزم مضخات الحريق الكهربائية والديزل المعتمدة",
      "شبكات الأنابيب الرئيسية والصمامات المعزولة للسلامة",
      "اختبارات الأداء والاعتماد لدى الجهات والاستشاريين",
      "التكامل مع خزانات الحريق الاستراتيجية للمنشآت",
    ],
    highlightsEn: [
      "Electric, diesel & jockey fire pump skid installations",
      "Main fire protection headers, risers & isolation valves",
      "Performance witness testing & consultant approvals",
      "Integration with strategic facility fire water reservoirs",
    ],
  },
  {
    code: "05",
    titleAr: "التشغيل والصيانة وإعادة تأهيل المحطات والمنشآت",
    titleEn: "Operations, Rehabilitation & Lifecycle Plant Maintenance",
    tagAr: "مدعومة بورش الصيانة المركزية في مكة والرياض",
    tagEn: "Backed by Makkah & Riyadh Maintenance Workshops",
    descAr:
      "برامج تأهيل وصيانة وتشغيل مستمر للمحطات الميكانيكية، وشبكات الغلايات والتكييف، ومرافق الضخ في القطاعات الدفاعية والتعليمية والصحية، بالاستناد إلى كادر متخصص وورش صيانة مركزية.",
    descEn:
      "Continuous O&M programs and plant rehabilitation for boiler rooms, chilled-water facilities, and water utilities across defense, healthcare, and university campuses backed by central Makkah & Riyadh workshops.",
    image: "/images/projects/pq2026/taif-land-forces-01-boiler-room.jpg",
    imageAltAr: "أعمال تأهيل وصيانة غرف الغلايات والتدفئة الميكانيكية",
    imageAltEn: "Boiler room mechanical heating plant rehabilitation and maintenance",
    highlightsAr: [
      "تأهيل وتحديث محطات المياه والغلايات القديمة",
      "فحوصات ميدانية ومراقبة اهتزازات وعزل كهربائي",
      "ورشتان مركزيتان لصيانة المعدات بمكة والرياض",
      "كادر ميداني من 28 فنياً ومهندساً لخدمات ما بعد البيع",
    ],
    highlightsEn: [
      "Rehabilitation of legacy water stations & boiler rooms",
      "Condition diagnostics, insulation checks & balancing",
      "Central workshops in Makkah & Riyadh Regions",
      "28 after-sales specialists for responsive field service",
    ],
  },
];

export function ContractingCapabilities({ locale }: { locale: Locale }) {
  const isRtl = locale === "ar";

  return (
    <section className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-16 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Section Header */}
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                <span className="h-2 w-2 bg-[#244976]" />
                <span>{isRtl ? "مجالات أعمالنا المعتمدة" : "OUR CAPABILITIES & SCOPE"}</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl lg:text-4xl">
                {isRtl ? "مجالات أعمالنا" : "Scope of Capabilities"}
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-[#465466]">
              {isRtl
                ? "تتكامل قدراتنا الإنشائية والكهروميكانيكية لنقدم حلولاً هندسية دقيقة تشمل تنفيذ البنية التحتية، وشبكات MEP، ومحطات الضخ، وأنظمة الإطفاء المتوافقة مع أعلى المعايير."
                : "Integrating structural construction and specialized electromechanical engineering across infrastructure, advanced MEP networks, pumping stations, and certified life-safety systems."}
            </p>
          </div>
        </Reveal>

        {/* Editorial Rows */}
        <div className="mt-12 space-y-12">
          {CAPABILITIES.map((cap, idx) => (
            <Reveal key={cap.code} delay={idx * 0.08}>
              <div className="group border border-[#DCE1E8] bg-white p-6 shadow-xs transition-all duration-300 hover:border-[#244976]/40 hover:shadow-md sm:p-8 lg:p-10">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                  {/* Visual Asset Container (Editorial Sizing) */}
                  <div
                    className={`relative aspect-[16/10] overflow-hidden border border-[#DCE1E8] bg-[#EFF2F5] lg:col-span-5 ${
                      idx % 2 === 1 ? "lg:order-last" : ""
                    }`}
                  >
                    <Image
                      src={cap.image}
                      alt={isRtl ? cap.imageAltAr : cap.imageAltEn}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0A1526]/60 via-transparent to-transparent opacity-80"
                    />
                    <span className="absolute bottom-3 start-3 border border-white/20 bg-[#0A1526]/80 px-2.5 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold text-white backdrop-blur-xs">
                      {isRtl ? cap.tagAr : cap.tagEn}
                    </span>
                  </div>

                  {/* Editorial Content */}
                  <div className="flex flex-col justify-between lg:col-span-7">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="border border-[#244976]/20 bg-[#EEF3F8] px-2.5 py-0.5 font-mono-tech text-xs font-bold text-[#244976]">
                          {cap.code}
                        </span>
                        <h3 className="text-xl font-bold text-[#0F2036] sm:text-2xl">
                          {isRtl ? cap.titleAr : cap.titleEn}
                        </h3>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#465466] sm:text-base">
                        {isRtl ? cap.descAr : cap.descEn}
                      </p>

                      {/* Structural Highlights Grid */}
                      <div className="mt-6 border-t border-[#DCE1E8] pt-6">
                        <span className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#244976]">
                          {isRtl ? "نطاق الاختصاص والتنفيذ:" : "CORE SPECIFICATIONS & SCOPE:"}
                        </span>
                        <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {(isRtl ? cap.highlightsAr : cap.highlightsEn).map((h, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-[#0F2036]">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#244976]" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
