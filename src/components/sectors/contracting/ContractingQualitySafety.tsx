import { CheckCircle2, ClipboardCheck, FileCheck, HardHat, Shield, ShieldAlert, ShieldCheck } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { Reveal } from "@/components/MotionProvider";

interface QualitySafetyProps {
  locale: Locale;
}

export function ContractingQualitySafety({ locale }: QualitySafetyProps) {
  const isRtl = locale === "ar";

  const pillars = [
    {
      icon: Shield,
      number: "01",
      titleAr: "الامتثال لأنظمة الجودة والسلامة المعتمدة (ISO 9001 / 14001 / 45001)",
      titleEn: "ISO Management Systems & Engineering Conformance",
      descAr:
        "تنفذ الأعمال ضمن منظومة الإدارة المتكاملة للشركة المالكة (ISO 9001:2015 للجودة، ISO 14001:2015 للبيئة، ISO 45001:2018 للسلامة والصحة المهنية)، وضمن إطار عضوية الهيئة السعودية للمقاولين واعتماد المخططات التنفيذية من استشاري كل مشروع.",
      descEn:
        "Operations follow the parent group's certified management systems (ISO 9001:2015 Quality, ISO 14001:2015 Environmental, ISO 45001:2018 OH&S) held under United Park Co. Ltd., alongside Saudi Contractors Authority (SCA) membership and project consultant submittal approvals.",
      specAr: "منظومة ISO للمجموعة وعضوية SCA",
      specEn: "Group ISO Systems & SCA Framework",
    },
    {
      icon: HardHat,
      number: "02",
      titleAr: "تدابير السلامة والصحة المهنية الميدانية",
      titleEn: "Site Health & Occupational Safety Measures",
      descAr:
        "تطبيق تدابير وقائية صارمة في مواقع العمل تشمل إلزامية معدات الوقاية الشخصية (PPE)، وإجراءات العمل الآمن، وإرشادات حماية الكوادر الفنية والمعدات الميدانية لمنع الحوادث والمخاطر.",
      descEn:
        "Rigorous on-site preventive safety measures including mandatory PPE compliance, safe operating procedures, and site hazard controls safeguarding workforce, equipment, and structural integrity.",
      specAr: "تدابير وقائية ميدانية معتمدة",
      specEn: "Field Safety Protocols",
    },
    {
      icon: CheckCircle2,
      number: "03",
      titleAr: "ضبط الجودة والمطابقة الميدانية (QA/QC)",
      titleEn: "Quality Assurance & Stage Inspections",
      descAr:
        "منظومة مرحلية لضبط الجودة تبدأ من فحص واعتماد عينات المواد، وتوثيق سجلات التوريد، وإجراء الاختبارات الهيدروستاتيكية والكهربائية الميدانية قبل أعمال الإغلاق والتسليم النهائي للمشروع.",
      descEn:
        "Structured multi-stage quality control from consultant material sampling and delivery verification to documented hydrostatic and electrical pre-closure checks prior to formal handover.",
      specAr: "اعتماد استشاري وفحص موثق",
      specEn: "Consultant Verified Inspections",
    },
  ];

  return (
    <section className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-16 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Section Header */}
        <Reveal>
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
              <ShieldCheck className="h-4 w-4" />
              <span>{isRtl ? "معايير السلامة وضبط الجودة" : "SAFETY & QA/QC PROTOCOLS"}</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-4xl">
              {isRtl ? "الجودة والسلامة في التنفيذ" : "Execution Quality & Site Safety"}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#465466]">
              {isRtl
                ? "تعتبر الجودة الهندسية وسلامة مواقع التنفيذ من الركائز الأساسية التي تلتزم بها شركة بارك للمقاولات العامة والإلكتروميكانيكا، متوافقة مع متطلبات المشاريع والمواصفات المعتمدة بالمملكة."
                : "Engineering quality and workforce safety represent foundational commitments at Park General Contracting & Electromechanical, adhering to project specifications across Saudi Arabia."}
            </p>
          </div>
        </Reveal>

        {/* Two-Column Layout: Clean Typographic Engineering Frame & Content */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Clean Architectural / Typographic Engineering Composition (No fake photos) */}
          <div className="relative flex flex-col justify-between overflow-hidden border border-[#1E3A5F] bg-[#0A1526] p-7 text-white lg:col-span-5">
            {/* Subtle Blueprint Grid Pattern */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  "linear-gradient(#38BDF8 1px, transparent 1px), linear-gradient(90deg, #38BDF8 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />

            {/* Corner Precision Crosshairs */}
            <div aria-hidden="true" className="pointer-events-none absolute top-2 start-2 font-mono-tech text-[12px] sm:text-[10px] text-[#38BDF8]/40">+</div>
            <div aria-hidden="true" className="pointer-events-none absolute top-2 end-2 font-mono-tech text-[12px] sm:text-[10px] text-[#38BDF8]/40">+</div>
            <div aria-hidden="true" className="pointer-events-none absolute bottom-2 start-2 font-mono-tech text-[12px] sm:text-[10px] text-[#38BDF8]/40">+</div>
            <div aria-hidden="true" className="pointer-events-none absolute bottom-2 end-2 font-mono-tech text-[12px] sm:text-[10px] text-[#38BDF8]/40">+</div>

            {/* Header Telemetry */}
            <div className="relative border-b border-white/10 pb-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[12px] sm:text-[10px] uppercase tracking-widest text-[#38BDF8]">
                  {isRtl ? "منهجية الفحص وضبط الجودة" : "QA/QC VERIFICATION MATRIX"}
                </span>
                <span className="border border-[#38BDF8]/40 bg-[#0284C7]/20 px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold text-[#38BDF8]">
                  PARK PROTOCOL
                </span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-white sm:text-xl">
                {isRtl ? "محددات الجودة والمطابقة الميدانية" : "Quality Gates & Field Verification"}
              </h3>
            </div>

            {/* Structured Typographic Quality Gates */}
            <div className="relative my-6 space-y-4">
              <div className="border-s-2 border-[#38BDF8] bg-white/5 p-3.5 backdrop-blur-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[12px] sm:text-[11px] font-bold text-[#38BDF8]">
                    {isRtl ? "بوابة 01 · اعتماد التوريدات" : "GATE 01 · MATERIAL SUBMITTALS"}
                  </span>
                  <FileCheck className="h-4 w-4 text-[#38BDF8]" />
                </div>
                <p className="mt-1 text-xs text-[#CBD5E1]">
                  {isRtl
                    ? "مطابقة العينات والمواصفات واعتمادها من استشاري المشروع قبل التوريد الميداني."
                    : "Prior consultant material approval and technical compliance checks before delivery."}
                </p>
              </div>

              <div className="border-s-2 border-amber-400 bg-white/5 p-3.5 backdrop-blur-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[12px] sm:text-[11px] font-bold text-amber-400">
                    {isRtl ? "بوابة 02 · السلامة والمطابقة" : "GATE 02 · SITE SAFETY & ALIGNMENT"}
                  </span>
                  <HardHat className="h-4 w-4 text-amber-400" />
                </div>
                <p className="mt-1 text-xs text-[#CBD5E1]">
                  {isRtl
                    ? "فحص تدابير الوقاية المهنية ومعدات السلامة والتأكد من مسارات التركيب الدقيقة."
                    : "Enforcing workforce PPE, site safety barriers, and structural alignment checks."}
                </p>
              </div>

              <div className="border-s-2 border-emerald-400 bg-white/5 p-3.5 backdrop-blur-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[12px] sm:text-[11px] font-bold text-emerald-400">
                    {isRtl ? "بوابة 03 · الفحص والتشغيل" : "GATE 03 · TESTING & COMMISSIONING"}
                  </span>
                  <ClipboardCheck className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="mt-1 text-xs text-[#CBD5E1]">
                  {isRtl
                    ? "الاختبار الهيدروستاتيكي والكهربائي ومعايرة الحساسات قبل محضر التسليم."
                    : "Hydrostatic, electrical load testing and sensor calibration prior to client handover."}
                </p>
              </div>
            </div>

            {/* Bottom Status & Disclaimer */}
            <div className="relative border-t border-white/10 pt-4">
              <p className="font-mono-tech text-[12px] sm:text-[11px] text-[#94A3B8]">
                {isRtl
                  ? "* إجراءات الجودة والسلامة تخضع للمطابقة مع متطلبات كل مشروع وباعتماد استشاري العميل."
                  : "* Field QA/QC protocols subject to project-specific consultant requirements."}
              </p>
            </div>
          </div>

          {/* Pillars Column */}
          <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.number} delay={idx * 0.1}>
                  <div className="group border border-[#DCE1E8] bg-white p-6 transition-all duration-200 hover:border-[#244976]/40 hover:shadow-xs sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#EEF3F8] text-[#244976] transition-colors group-hover:bg-[#244976] group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-bold text-[#0F2036] transition-colors group-hover:text-[#244976]">
                          {isRtl ? pillar.titleAr : pillar.titleEn}
                        </h3>
                      </div>
                      <span className="shrink-0 border border-[#244976]/20 bg-[#F7F8FA] px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-semibold text-[#244976]">
                        {isRtl ? pillar.specAr : pillar.specEn}
                      </span>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-[#465466]">
                      {isRtl ? pillar.descAr : pillar.descEn}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
