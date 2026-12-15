import type { Locale } from "@/lib/i18n";
import { Reveal } from "@/components/MotionProvider";

interface ProcessStage {
  step: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  deliverableAr: string;
  deliverableEn: string;
}

const STAGES: ProcessStage[] = [
  {
    step: "01",
    titleAr: "الدراسة الهندسية والتخطيط",
    titleEn: "Engineering Study & Planning",
    descAr:
      "المراجعة الدقيقة للمخططات التنفيذية وجداول الكميات المعتمدة، وتدقيق المسارات الكهروميكانيكية، وجدولة الموارد والمراحل الزمنية للمشروع.",
    descEn:
      "Detailed review of shop drawings, verified BOQs, electromechanical alignments, and critical path scheduling before site mobilization.",
    deliverableAr: "خطة التنفيذ والمسار الزمني",
    deliverableEn: "Project Baseline Schedule",
  },
  {
    step: "02",
    titleAr: "التحضير والتنسيق الميداني",
    titleEn: "Preparation & Mobilization",
    descAr:
      "تجهيز الموقع والكوادر الفنية، وتوريد المواد والمعدات المعتمدة، والتنسيق المسبق بين الفرق الإنشائية والميكانيكية لتفادي أي تعارضات.",
    descEn:
      "Site setup, deployment of qualified teams, approved material procurement, and rigorous cross-discipline coordination between civil and MEP scopes.",
    deliverableAr: "اعتماد المواد والتجهيز الميداني",
    deliverableEn: "Material Approvals & Mobilization",
  },
  {
    step: "03",
    titleAr: "التنفيذ والتركيبات المتكاملة",
    titleEn: "Field Construction & MEP Works",
    descAr:
      "مباشرة الأعمال الإنشائية والخرسانية وشبكات التمديد وتركيب غرف المعدات والمضخات تحت إشراف هندسي مباشر وبأعلى معايير الدقة.",
    descEn:
      "Execution of structural concrete works, MEP routing, plant room assemblies, and utility networks under direct engineering oversight.",
    deliverableAr: "التنفيذ المرحلي وضبط المخططات",
    deliverableEn: "Milestone Execution & Inspections",
  },
  {
    step: "04",
    titleAr: "الإشراف وضبط الجودة والسلامة",
    titleEn: "QA/QC & Safety Supervision",
    descAr:
      "الفحص الميداني المرحلي، ومطابقة المواصفات الهندسية واشتراطات السلامة المعتمدة لكل مشروع، لحماية الكوادر الفنية والمعدات والمنشآت.",
    descEn:
      "Milestone site inspections, engineering specification compliance, and approved safety protocols safeguarding workforce, equipment, and structural integrity.",
    deliverableAr: "سجلات الفحص وتقارير السلامة",
    deliverableEn: "Inspection Logs & Safety Reports",
  },
  {
    step: "05",
    titleAr: "الاختبار والتشغيل والتسليم",
    titleEn: "Testing, Commissioning & Handover",
    descAr:
      "إجراء الفحوصات الهيدروستاتيكية والكهربائية ومعايرة الأنظمة، وتدريب المشغلين، وتسليم المخططات الختامية (As-Built) وشهادات الإنجاز.",
    descEn:
      "Hydrostatic pressure and electrical load testing, system calibration, client training, as-built documentation, and final project handover.",
    deliverableAr: "التشغيل التجريبي والتسليم النهائي",
    deliverableEn: "Full Commissioning & Handover",
  },
];

export function ContractingExecutionProcess({ locale }: { locale: Locale }) {
  const isRtl = locale === "ar";

  return (
    <section className="border-b border-[#DCE1E8] bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Header */}
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                <span className="h-2 w-2 bg-[#244976]" />
                <span>{isRtl ? "مسار العمل الهندسي المنضبط" : "ENGINEERING WORKFLOW"}</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl lg:text-4xl">
                {isRtl ? "منهجية تنفيذ المشاريع" : "Project Execution Approach"}
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-[#465466]">
              {isRtl
                ? "تتبع شركة بارك مسار عمل هندسي مرحلي منضبط، يضمن إدارة وتنسيق كافة مراحل المشروع بدءاً من المراجعة الأولية للمخططات وحتى الاختبار والتشغيل والتسليم المعتمد."
                : "Park follows a disciplined phased delivery workflow, ensuring seamless coordination from initial drawing validation to rigorous testing, commissioning, and formal handover."}
            </p>
          </div>
        </Reveal>

        {/* Timeline Component (Horizontal on Desktop, Vertical on Mobile) */}
        <div className="mt-14">
          {/* Desktop Horizontal Timeline Track */}
          <div className="hidden lg:block relative">
            {/* Continuous Connecting Line */}
            <div className="absolute top-[32px] start-[6%] end-[6%] h-0.5 bg-[#DCE1E8] -z-0" />

            <div className="grid grid-cols-5 gap-6">
              {STAGES.map((stage, idx) => (
                <Reveal key={stage.step} delay={0.08 * idx} duration={0.5}>
                  <div className="relative flex flex-col items-center text-center group">
                    {/* Step Circle Node */}
                    <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-none border-2 border-[#244976] bg-white text-base font-bold font-mono-tech text-[#244976] shadow-sm transition-colors duration-300 group-hover:bg-[#244976] group-hover:text-white">
                      {stage.step}
                    </div>

                    {/* Step Body */}
                    <div className="mt-6 flex flex-col items-center">
                      <span className="font-mono-tech text-[12px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#767E80]">
                        PHASE {stage.step}
                      </span>
                      <h3 className="mt-1.5 text-base font-bold text-[#0F2036] leading-snug">
                        {isRtl ? stage.titleAr : stage.titleEn}
                      </h3>
                      <p className="mt-3 text-xs leading-relaxed text-[#465466]">
                        {isRtl ? stage.descAr : stage.descEn}
                      </p>

                      <div className="mt-4 border-t border-[#DCE1E8] pt-2 w-full">
                        <span className="font-mono-tech text-[12px] sm:text-[10px] text-[#244976] font-semibold">
                          {isRtl ? stage.deliverableAr : stage.deliverableEn}
                        </span>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Mobile & Tablet Vertical Timeline Track */}
          <div className="lg:hidden relative border-s-2 border-[#244976] ms-4 space-y-8 ps-6">
            {STAGES.map((stage, idx) => (
              <Reveal key={stage.step} delay={0.05 * idx} duration={0.4}>
                <div className="relative">
                  {/* Node on Vertical Track */}
                  <div className="absolute -start-[35px] top-0 flex h-8 w-8 items-center justify-center border-2 border-[#244976] bg-white font-mono-tech text-xs font-bold text-[#244976]">
                    {stage.step}
                  </div>

                  <div className="border border-[#DCE1E8] bg-[#F7F8FA] p-5">
                    <span className="font-mono-tech text-[12px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#767E80]">
                      PHASE {stage.step}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-[#0F2036]">
                      {isRtl ? stage.titleAr : stage.titleEn}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#465466]">
                      {isRtl ? stage.descAr : stage.descEn}
                    </p>
                    <div className="mt-3 border-t border-[#DCE1E8] pt-2">
                      <span className="font-mono-tech text-[12px] sm:text-[11px] font-semibold text-[#244976]">
                        {isRtl ? stage.deliverableAr : stage.deliverableEn}
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
