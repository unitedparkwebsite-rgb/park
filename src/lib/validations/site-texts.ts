import { z } from "zod";
import { COMPANY_INFO, GROUP_SECTORS } from "@/data/company";
import { UI_COPY, type Locale } from "@/lib/i18n";

export const SITE_TEXT_GROUPS = [
  "home",
  "sectors",
  "about",
  "general",
] as const;

export type SiteTextGroup = (typeof SITE_TEXT_GROUPS)[number];
export type SiteTextKind = "line" | "paragraph";

export const SITE_TEXT_ALLOWED_VARS = [
  "projects_count",
  "partners_count",
] as const;

export type SiteTextVar = (typeof SITE_TEXT_ALLOWED_VARS)[number];

export const SITE_TEXT_VAR_META: Record<
  SiteTextVar,
  { labelAr: string; sampleValue: string }
> = {
  projects_count: {
    labelAr: "عدد المشاريع الظاهرة",
    sampleValue: "90",
  },
  partners_count: {
    labelAr: "عدد علامات التصنيع",
    sampleValue: "8",
  },
};

export const SITE_TEXT_GROUP_META: Record<
  SiteTextGroup,
  { labelAr: string; descriptionAr: string; previewHrefAr: string }
> = {
  home: {
    labelAr: "الرئيسية",
    descriptionAr:
      "نصوص واجهة الهيرو، إحصاءات التأسيس، نبذة عن المجموعة، الهوية والرؤية، وعناوين أقسام الصفحة الرئيسية.",
    previewHrefAr: "/ar",
  },
  sectors: {
    labelAr: "القطاعات",
    descriptionAr:
      "الوصف العام لصفحة القطاعات والوصف المختصر والتفصيلي للقطاعات الثلاثة في الرئيسية وصفحة القطاعات.",
    previewHrefAr: "/ar/businesses",
  },
  about: {
    labelAr: "من نحن",
    descriptionAr:
      "عنوان وتفاصيل المسيرة التاريخية لمجموعة بارك المتحدة في صفحة من نحن.",
    previewHrefAr: "/ar/about",
  },
  general: {
    labelAr: "عام",
    descriptionAr:
      "وصف الشركة المختصر في التذييل (الفوتر) وعنوان ووصف محركات البحث (SEO) للصفحة الرئيسية.",
    previewHrefAr: "/ar",
  },
};

export interface SiteTextDefinition {
  readonly key: string;
  readonly group: SiteTextGroup;
  readonly labelAr: string;
  readonly descriptionAr: string;
  readonly kind: SiteTextKind;
  readonly maxLength: number;
  readonly allowedVars: readonly SiteTextVar[];
  readonly previewPathAr: string;
  readonly previewPathEn: string;
  readonly defaultAr: string;
  readonly defaultEn: string;
}

const pumpsSector = GROUP_SECTORS[0];
const contractingSector = GROUP_SECTORS[1];
const realEstateSector = GROUP_SECTORS[2];

export const SITE_TEXT_REGISTRY = [
  // ======================== HOME ========================
  {
    key: "home.hero_title_line1",
    group: "home",
    labelAr: "عنوان الهيرو الرئيسي (السطر الأول)",
    descriptionAr: "السطر الأول من العنوان الكبير أعلى الصفحة الرئيسية.",
    kind: "line",
    maxLength: 140,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: UI_COPY.ar.heroTitleLine1,
    defaultEn: UI_COPY.en.heroTitleLine1,
  },
  {
    key: "home.hero_title_line2",
    group: "home",
    labelAr: "عنوان الهيرو الرئيسي (السطر الثاني)",
    descriptionAr: "السطر الثاني المكمل لعنوان الهيرو في الصفحة الرئيسية.",
    kind: "line",
    maxLength: 140,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: UI_COPY.ar.heroTitleLine2,
    defaultEn: UI_COPY.en.heroTitleLine2,
  },
  {
    key: "home.hero_subtitle",
    group: "home",
    labelAr: "الفقرة التعريفية تحت عنوان الهيرو",
    descriptionAr: "الفقرة المختصرة الظاهرة أسفل العنوان الرئيسي في الهيرو.",
    kind: "paragraph",
    maxLength: 500,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: UI_COPY.ar.heroSubtitle,
    defaultEn: UI_COPY.en.heroSubtitle,
  },
  {
    key: "home.hero_cta_primary",
    group: "home",
    labelAr: "نص زر الهيرو الأول (المشاريع)",
    descriptionAr: "نص الزر الأبيض الرئيسي في الهيرو المؤدي إلى سجل المشاريع.",
    kind: "line",
    maxLength: 80,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: UI_COPY.ar.heroCtaPrimary,
    defaultEn: UI_COPY.en.heroCtaPrimary,
  },
  {
    key: "home.hero_cta_secondary",
    group: "home",
    labelAr: "نص زر الهيرو الثاني (القطاعات)",
    descriptionAr: "نص الزر الثاني في الهيرو المؤدي إلى صفحة قطاعات المجموعة.",
    kind: "line",
    maxLength: 80,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: UI_COPY.ar.heroCtaSecondary,
    defaultEn: UI_COPY.en.heroCtaSecondary,
  },
  {
    key: "home.stat_established_label",
    group: "home",
    labelAr: "تسمية إحصائية التأسيس (الهيرو)",
    descriptionAr: "التسمية الصغيرة أعلى البطاقة الأولى في شريط إحصاءات الهيرو.",
    kind: "line",
    maxLength: 80,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "سنة التأسيس",
    defaultEn: "ESTABLISHED",
  },
  {
    key: "home.stat_established_value",
    group: "home",
    labelAr: "قيمة إحصائية التأسيس (الهيرو)",
    descriptionAr: "النص البارز داخل البطاقة الأولى في شريط إحصاءات الهيرو.",
    kind: "line",
    maxLength: 100,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "1989 · جدة",
    defaultEn: "1989 · Jeddah",
  },
  {
    key: "home.stat_sectors_label",
    group: "home",
    labelAr: "تسمية إحصائية قطاعات المجموعة (الهيرو)",
    descriptionAr: "التسمية الصغيرة أعلى البطاقة الثانية في شريط إحصاءات الهيرو.",
    kind: "line",
    maxLength: 80,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "قطاعات المجموعة",
    defaultEn: "CORE SECTORS",
  },
  {
    key: "home.stat_sectors_value",
    group: "home",
    labelAr: "قيمة إحصائية قطاعات المجموعة (الهيرو)",
    descriptionAr: "النص البارز داخل البطاقة الثانية في شريط إحصاءات الهيرو.",
    kind: "line",
    maxLength: 120,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "المضخات · المقاولات · العقار",
    defaultEn: "Pumps · Contracting · Real Estate",
  },
  {
    key: "home.stat_projects_label",
    group: "home",
    labelAr: "تسمية إحصائية سجل المشاريع (الهيرو)",
    descriptionAr: "التسمية الصغيرة أعلى البطاقة الثالثة في شريط إحصاءات الهيرو.",
    kind: "line",
    maxLength: 80,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "سجل المشاريع",
    defaultEn: "PROJECT REGISTRY",
  },
  {
    key: "home.stat_projects_value",
    group: "home",
    labelAr: "قيمة إحصائية سجل المشاريع (الهيرو)",
    descriptionAr:
      "النص الديناميكي داخل البطاقة الثالثة في شريط إحصاءات الهيرو (يدعم المتغير {projects_count}).",
    kind: "line",
    maxLength: 120,
    allowedVars: ["projects_count"],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "{projects_count} سجلاً هندسياً بالمملكة",
    defaultEn: "{projects_count} Project Records in KSA",
  },
  {
    key: "home.stat_brands_label",
    group: "home",
    labelAr: "تسمية إحصائية علامات التصنيع (الهيرو)",
    descriptionAr: "التسمية الصغيرة أعلى البطاقة الرابعة في شريط إحصاءات الهيرو.",
    kind: "line",
    maxLength: 80,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "علامات التصنيع",
    defaultEn: "GLOBAL BRANDS",
  },
  {
    key: "home.stat_brands_value",
    group: "home",
    labelAr: "قيمة إحصائية علامات التصنيع (الهيرو)",
    descriptionAr:
      "النص الديناميكي داخل البطاقة الرابعة في شريط إحصاءات الهيرو (يدعم المتغير {partners_count}).",
    kind: "line",
    maxLength: 120,
    allowedVars: ["partners_count"],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "{partners_count} علامات تصنيع عالمية",
    defaultEn: "{partners_count} Manufacturing Leaders",
  },
  {
    key: "home.heritage_caption",
    group: "home",
    labelAr: "السطر بجانب سنة 1989 (نبذة عن المجموعة)",
    descriptionAr: "النص المصاحب للرقم 1989 في قسم نبذة عن المجموعة بالرئيسية.",
    kind: "line",
    maxLength: 160,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "تأسست في جدة · تغطية شاملة لكافة مناطق المملكة",
    defaultEn: "Founded in Jeddah · Nationwide Coverage",
  },
  {
    key: "home.heritage_paragraph",
    group: "home",
    labelAr: "فقرة نبذة عن المجموعة (الرئيسية)",
    descriptionAr: "الفقرة الرئيسية تحت سنة التأسيس 1989 في الصفحة الرئيسية.",
    kind: "paragraph",
    maxLength: 600,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr:
      "تخدم مجموعة بارك المتحدة عملاءها عبر مقرها الرئيسي بجدة وفرعها بالرياض وورشتي الصيانة المركزية بمكة المكرمة والرياض، مع تغطية هندسية وميدانية للمنطقة الشرقية وكافة مناطق المملكة.",
    defaultEn:
      "United Park Group serves clients from its corporate headquarters in Jeddah, Riyadh branch, and central maintenance workshops in Makkah and Riyadh, with field engineering coverage across the Eastern Province and all Saudi regions.",
  },
  {
    key: "home.identity_title",
    group: "home",
    labelAr: "عنوان قسم الهوية والرؤية (الرئيسية)",
    descriptionAr: "العنوان الرئيسي في عمود الهوية والرؤية بالصفحة الرئيسية.",
    kind: "line",
    maxLength: 140,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: COMPANY_INFO.nameAr,
    defaultEn: COMPANY_INFO.nameEn,
  },
  {
    key: "home.identity_paragraph",
    group: "home",
    labelAr: "الفقرة التعريفية في الهوية والرؤية ومن نحن",
    descriptionAr:
      "الفقرة التعريفية الرئيسية للمجموعة (تظهر في الرئيسية قسم الهوية والرؤية وفي أعلى ومقدمة صفحة من نحن).",
    kind: "paragraph",
    maxLength: 750,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: COMPANY_INFO.whoWeAreAr,
    defaultEn: COMPANY_INFO.whoWeAreEn,
  },
  {
    key: "home.vision",
    group: "home",
    labelAr: "نص الرؤية (الرئيسية وصفحة من نحن)",
    descriptionAr: "بيان رؤية المجموعة المعروض في الرئيسية وصفحة من نحن.",
    kind: "paragraph",
    maxLength: 550,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: COMPANY_INFO.visionAr,
    defaultEn: COMPANY_INFO.visionEn,
  },
  {
    key: "home.mission",
    group: "home",
    labelAr: "نص الرسالة (الرئيسية وصفحة من نحن)",
    descriptionAr: "بيان رسالة المجموعة المعروض في الرئيسية وصفحة من نحن.",
    kind: "paragraph",
    maxLength: 550,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: COMPANY_INFO.missionAr,
    defaultEn: COMPANY_INFO.missionEn,
  },
  {
    key: "home.sectors_title",
    group: "home",
    labelAr: "عنوان قسم القطاعات الثلاثة (الرئيسية)",
    descriptionAr: "عنوان قسم قطاعات الأعمال التخصصية في الصفحة الرئيسية.",
    kind: "line",
    maxLength: 160,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "القطاعات الثلاثة لمجموعة بارك المتحدة",
    defaultEn: "The Three Pillars of United Park Group",
  },
  {
    key: "home.presence_title",
    group: "home",
    labelAr: "عنوان قسم تواجدنا في المملكة",
    descriptionAr: "العنوان الرئيسي أعلى الخريطة التفاعلية للتواجد بالمملكة.",
    kind: "line",
    maxLength: 180,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "نخدم مختلف مناطق ومشاريع المملكة العربية السعودية",
    defaultEn: "Serving Key Infrastructure Projects Across Saudi Arabia",
  },
  {
    key: "home.presence_paragraph",
    group: "home",
    labelAr: "فقرة قسم تواجدنا في المملكة",
    descriptionAr: "الفقرة التعريفية تحت عنوان خريطة التواجد في المملكة.",
    kind: "paragraph",
    maxLength: 550,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr:
      "منظومة هندسية وتشغيلية متكاملة تنطلق من مقرنا الرئيسي بجدة، وتغطي المشاريع الاستراتيجية والتجارية والصناعية في شتى مناطق المملكة وفق أعلى المعايير المعتمدة.",
    defaultEn:
      "An integrated engineering and supply network originating from our Corporate HQ in Jeddah, serving strategic, commercial, and industrial sites across Saudi Arabia.",
  },
  {
    key: "home.projects_title",
    group: "home",
    labelAr: "عنوان قسم المشاريع البارزة (الرئيسية)",
    descriptionAr: "العنوان الرئيسي لقسم المشاريع البارزة في الصفحة الرئيسية.",
    kind: "line",
    maxLength: 160,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "مشاريع بارزة من سجل المجموعة",
    defaultEn: "Selected Landmark Installations Across Saudi Arabia",
  },
  {
    key: "home.clients_title",
    group: "home",
    labelAr: "عنوان قسم العملاء (الرئيسية)",
    descriptionAr: "العنوان الرئيسي لقسم العملاء والاعتمادات في الصفحة الرئيسية.",
    kind: "line",
    maxLength: 180,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "شراكات واعتمادات هندسية لدى كبرى الجهات الوطنية",
    defaultEn: "Serving & Approved Across Saudi Arabia's Premier Institutions",
  },
  {
    key: "home.clients_note",
    group: "home",
    labelAr: "النص الجانبي لقسم العملاء (الرئيسية)",
    descriptionAr: "النص المرافق لعنوان قسم العملاء في الصفحة الرئيسية.",
    kind: "line",
    maxLength: 140,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "جهات حكومية ومؤسسات وطنية كبرى",
    defaultEn: "TIER-1 CORPORATE & PUBLIC ENTITIES",
  },
  {
    key: "home.brands_title",
    group: "home",
    labelAr: "عنوان قسم علامات التصنيع (الرئيسية)",
    descriptionAr: "العنوان الرئيسي لقسم علامات التصنيع في الصفحة الرئيسية.",
    kind: "line",
    maxLength: 180,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "علامات التصنيع وتقنيات الضخ والتحكم العالمية",
    defaultEn: "Global Pumping, Fire Protection & Control Brands",
  },
  {
    key: "home.methodology_title",
    group: "home",
    labelAr: "عنوان قسم منهجية الخدمة (الرئيسية)",
    descriptionAr:
      "العنوان الرئيسي لقسم منهجية الخدمة والدعم الميداني في الصفحة الرئيسية.",
    kind: "line",
    maxLength: 180,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "التزام متكامل من الاستشارة الأولية وحتى خدمات ما بعد البيع",
    defaultEn: "Lifecycle Engineering from Assessment to Field Support",
  },

  // ======================== SECTORS ========================
  {
    key: "sectors.overview_description",
    group: "sectors",
    labelAr: "الوصف العام لصفحة القطاعات (/businesses)",
    descriptionAr: "الفقرة التعريفية في ترويسة صفحة قطاعات أعمالنا الثلاثة.",
    kind: "paragraph",
    maxLength: 600,
    allowedVars: [],
    previewPathAr: "/ar/businesses",
    previewPathEn: "/en/businesses",
    defaultAr:
      "تعمل مجموعة بارك المتحدة عبر ثلاثة قطاعات رئيسية متكاملة: شركة بارك لحلول وأنظمة ضخ المياه، شركة بارك للمقاولات العامة والإلكتروميكانيكا، وشركة بارك للاستثمار والتطوير العقاري.",
    defaultEn:
      "United Park Group operates across three specialized, synergistic pillars: Park Water Pumping Solutions & Systems, Park General Contracting & Electromechanical, and Park Real Estate Investment & Development.",
  },
  {
    key: "sectors.pumps_tagline",
    group: "sectors",
    labelAr: "الوصف المختصر لقطاع المضخات",
    descriptionAr:
      "السطر التعريفي لقطاع بارك لضخ المياه (يظهر في الرئيسية وصفحة القطاعات وصفحة من نحن).",
    kind: "paragraph",
    maxLength: 360,
    allowedVars: [],
    previewPathAr: "/ar/businesses",
    previewPathEn: "/en/businesses",
    defaultAr: pumpsSector.taglineAr,
    defaultEn: pumpsSector.taglineEn,
  },
  {
    key: "sectors.pumps_description",
    group: "sectors",
    labelAr: "الوصف الأطول لقطاع المضخات",
    descriptionAr:
      "الفقرة التفصيلية لقطاع بارك لضخ المياه في الرئيسية وصفحة القطاعات وصفحة من نحن.",
    kind: "paragraph",
    maxLength: 750,
    allowedVars: [],
    previewPathAr: "/ar/businesses",
    previewPathEn: "/en/businesses",
    defaultAr: pumpsSector.descriptionAr,
    defaultEn: pumpsSector.descriptionEn,
  },
  {
    key: "sectors.contracting_tagline",
    group: "sectors",
    labelAr: "الوصف المختصر لقطاع المقاولات",
    descriptionAr:
      "السطر التعريفي لقطاع بارك للمقاولات (يظهر في الرئيسية وصفحة القطاعات وصفحة من نحن).",
    kind: "paragraph",
    maxLength: 360,
    allowedVars: [],
    previewPathAr: "/ar/businesses",
    previewPathEn: "/en/businesses",
    defaultAr: contractingSector.taglineAr,
    defaultEn: contractingSector.taglineEn,
  },
  {
    key: "sectors.contracting_description",
    group: "sectors",
    labelAr: "الوصف الأطول لقطاع المقاولات",
    descriptionAr:
      "الفقرة التفصيلية لقطاع بارك للمقاولات في الرئيسية وصفحة القطاعات وصفحة من نحن.",
    kind: "paragraph",
    maxLength: 750,
    allowedVars: [],
    previewPathAr: "/ar/businesses",
    previewPathEn: "/en/businesses",
    defaultAr: contractingSector.descriptionAr,
    defaultEn: contractingSector.descriptionEn,
  },
  {
    key: "sectors.real_estate_tagline",
    group: "sectors",
    labelAr: "الوصف المختصر لقطاع العقار",
    descriptionAr:
      "السطر التعريفي لقطاع بارك للعقار (يظهر في الرئيسية وصفحة القطاعات وصفحة من نحن).",
    kind: "paragraph",
    maxLength: 360,
    allowedVars: [],
    previewPathAr: "/ar/businesses",
    previewPathEn: "/en/businesses",
    defaultAr: realEstateSector.taglineAr,
    defaultEn: realEstateSector.taglineEn,
  },
  {
    key: "sectors.real_estate_description",
    group: "sectors",
    labelAr: "الوصف الأطول لقطاع العقار",
    descriptionAr:
      "الفقرة التفصيلية لقطاع بارك للعقار في الرئيسية وصفحة القطاعات وصفحة من نحن.",
    kind: "paragraph",
    maxLength: 750,
    allowedVars: [],
    previewPathAr: "/ar/businesses",
    previewPathEn: "/en/businesses",
    defaultAr: realEstateSector.descriptionAr,
    defaultEn: realEstateSector.descriptionEn,
  },

  // ======================== ABOUT ========================
  {
    key: "about.heritage_title",
    group: "about",
    labelAr: "عنوان قسم المسيرة في صفحة من نحن",
    descriptionAr: "العنوان الرئيسي في القسم الأول من صفحة من نحن.",
    kind: "line",
    maxLength: 180,
    allowedVars: [],
    previewPathAr: "/ar/about",
    previewPathEn: "/en/about",
    defaultAr: "أكثر من 35 عاماً من الخبرة الهندسية وتنفيذ المشاريع بالمملكة",
    defaultEn: "Over 35 Years Serving Saudi Infrastructure & Industrial Growth",
  },
  {
    key: "about.history_paragraph",
    group: "about",
    labelAr: "فقرة تاريخ المجموعة في صفحة من نحن",
    descriptionAr: "الفقرة الثانية في التعريف التاريخي ضمن صفحة من نحن.",
    kind: "paragraph",
    maxLength: 850,
    allowedVars: [],
    previewPathAr: "/ar/about",
    previewPathEn: "/en/about",
    defaultAr: COMPANY_INFO.historyAr,
    defaultEn: COMPANY_INFO.historyEn,
  },

  // ======================== GENERAL ========================
  {
    key: "general.footer_description",
    group: "general",
    labelAr: "وصف الشركة المختصر في الفوتر",
    descriptionAr: "النص المختصر بجانب الشعار في أعلى التذييل بجميع الصفحات العامة.",
    kind: "paragraph",
    maxLength: 360,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr:
      "شركة هندسية ومؤسسية متخصصة في أنظمة الضخ ومعالجة المياه والمقاولات والتطوير العقاري في المملكة العربية السعودية منذ عام 1989.",
    defaultEn:
      "Integrated Saudi engineering and corporate group specializing in pumping systems, contracting, and strategic real estate since 1989.",
  },
  {
    key: "general.home_seo_title",
    group: "general",
    labelAr: "عنوان SEO للصفحة الرئيسية (Title)",
    descriptionAr: "العنوان الذي يظهر في تبويب المتصفح ونتائج البحث للصفحة الرئيسية.",
    kind: "line",
    maxLength: 180,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr: "مجموعة بارك المتحدة | أنظمة المضخات والمقاولات والتطوير العقاري",
    defaultEn: "United Park Group | Pumping Systems, Contracting & Real Estate",
  },
  {
    key: "general.home_seo_description",
    group: "general",
    labelAr: "وصف SEO للصفحة الرئيسية (Meta Description)",
    descriptionAr: "الوصف التعريفي المختصر لمحركات البحث ومشاركة الرابط للصفحة الرئيسية.",
    kind: "paragraph",
    maxLength: 360,
    allowedVars: [],
    previewPathAr: "/ar",
    previewPathEn: "/en",
    defaultAr:
      "مجموعة بارك المتحدة — حلول متكاملة لأنظمة الضخ ومعالجة المياه والمقاولات والتطوير العقاري في المملكة العربية السعودية منذ عام 1989.",
    defaultEn:
      "United Park Group — Integrated pumping systems, water treatment, engineering contracting, and strategic real estate development in Saudi Arabia since 1989.",
  },
] as const satisfies readonly SiteTextDefinition[];

export type SiteTextKey = (typeof SITE_TEXT_REGISTRY)[number]["key"];

export const SITE_TEXT_DEFINITION_MAP = new Map<string, SiteTextDefinition>(
  SITE_TEXT_REGISTRY.map((def) => [def.key, def])
);

export type ResolvedSiteTextsMap = Record<
  SiteTextKey,
  { ar: string; en: string }
>;

export interface SiteTextDbRow {
  key: string;
  value_ar: string | null;
  value_en: string | null;
  updated_at: string;
  updated_by_email: string | null;
}

export interface AdminSiteTextItem {
  definition: SiteTextDefinition;
  currentAr: string;
  currentEn: string;
  dbValueAr: string | null;
  dbValueEn: string | null;
  isModifiedAr: boolean;
  isModifiedEn: boolean;
  isModified: boolean;
  updatedAt: string | null;
  updatedByEmail: string | null;
}

export function getSiteTextDefinition(
  key: string
): SiteTextDefinition | null {
  return SITE_TEXT_DEFINITION_MAP.get(key) ?? null;
}

export function getDefaultSiteTextsMap(): ResolvedSiteTextsMap {
  const map: Record<string, { ar: string; en: string }> = {};
  for (const def of SITE_TEXT_REGISTRY) {
    map[def.key] = { ar: def.defaultAr, en: def.defaultEn };
  }
  return map as ResolvedSiteTextsMap;
}

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Strips any HTML tags & unsafe control characters so only plain text is saved.
 * Preserves newlines for "paragraph" kind and collapses whitespace for "line" kind.
 */
export function sanitizePlainSiteText(
  raw: string,
  kind: SiteTextKind
): string {
  const withoutTags = raw
    .replace(CONTROL_CHARS_RE, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "");

  if (kind === "line") {
    return withoutTags.replace(/\s+/g, " ").trim();
  }

  return withoutTags
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Finds any `{...}` placeholder tokens that are not explicitly listed in `allowedVars`,
 * as well as unbalanced `{` or `}` characters.
 */
export function findDisallowedPlaceholders(
  text: string,
  allowedVars: readonly SiteTextVar[]
): string[] {
  const allowedSet = new Set<string>(allowedVars);
  const invalid: string[] = [];

  const withoutValid = text.replace(/\{([^{}]*)\}/g, (full, inner: string) => {
    const token = inner.trim();
    if (!token || token !== inner || !allowedSet.has(token)) {
      invalid.push(full);
    }
    return "";
  });

  if (withoutValid.includes("{") || withoutValid.includes("}")) {
    invalid.push("{...}");
  }

  return Array.from(new Set(invalid));
}

/**
 * Replaces only explicitly allowed `{var}` tokens in plain text templates.
 */
export function interpolateSiteText(
  template: string,
  vars: Partial<Record<SiteTextVar, string | number>>,
  allowedVars: readonly SiteTextVar[]
): string {
  const allowedSet = new Set<string>(allowedVars);
  return template.replace(/\{([a-z0-9_]+)\}/g, (full, name: string) => {
    if (!allowedSet.has(name)) return full;
    const val = vars[name as SiteTextVar];
    return val !== undefined && val !== null ? String(val) : full;
  });
}

const rawUpdateSchema = z.object({
  valueAr: z.string().nullable().optional(),
  valueEn: z.string().nullable().optional(),
});

export type ValidatedSiteTextUpdateResult =
  | {
      ok: true;
      definition: SiteTextDefinition;
      valueAr: string | null;
      valueEn: string | null;
      isResetToDefault: boolean;
    }
  | {
      ok: false;
      message: string;
    };

export function validateSiteTextUpdate(
  key: string,
  rawInput: unknown
): ValidatedSiteTextUpdateResult {
  const def = getSiteTextDefinition(key);
  if (!def) {
    return {
      ok: false,
      message: "مفتاح النص المطلوب غير موجود في سجل النصوص المسموحة.",
    };
  }

  const parsed = rawUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, message: "صيغة بيانات التعديل غير صالحة." };
  }

  const rawAr = parsed.data.valueAr;
  const rawEn = parsed.data.valueEn;

  const cleanAr =
    typeof rawAr === "string" ? sanitizePlainSiteText(rawAr, def.kind) : "";
  const cleanEn =
    typeof rawEn === "string" ? sanitizePlainSiteText(rawEn, def.kind) : "";

  if (cleanAr.length > def.maxLength) {
    return {
      ok: false,
      message: `النص العربي يتجاوز الحد الأقصى المسموح (${def.maxLength} حرفًا).`,
    };
  }
  if (cleanEn.length > def.maxLength) {
    return {
      ok: false,
      message: `النص الإنجليزي يتجاوز الحد الأقصى المسموح (${def.maxLength} حرفًا).`,
    };
  }

  const badVarsAr = findDisallowedPlaceholders(cleanAr, def.allowedVars);
  if (badVarsAr.length > 0) {
    return {
      ok: false,
      message: `النص العربي يحتوي متغيرات غير مسموحة: ${badVarsAr.join("، ")}`,
    };
  }

  const badVarsEn = findDisallowedPlaceholders(cleanEn, def.allowedVars);
  if (badVarsEn.length > 0) {
    return {
      ok: false,
      message: `النص الإنجليزي يحتوي متغيرات غير مسموحة: ${badVarsEn.join("، ")}`,
    };
  }

  const nextAr = cleanAr && cleanAr !== def.defaultAr ? cleanAr : null;
  const nextEn = cleanEn && cleanEn !== def.defaultEn ? cleanEn : null;

  return {
    ok: true,
    definition: def,
    valueAr: nextAr,
    valueEn: nextEn,
    isResetToDefault: nextAr === null && nextEn === null,
  };
}

/**
 * Pure deterministic merger between fixed code defaults and `site_texts` DB rows.
 * - Missing row -> both locales use default.
 * - Row with only one locale set -> other locale falls back cleanly to default.
 * - Any disallowed vars or oversized/tag-corrupted DB strings safely fall back to default.
 */
export function mergeSiteTextsWithDbRows(dbRows: readonly SiteTextDbRow[]): {
  resolved: ResolvedSiteTextsMap;
  adminItems: AdminSiteTextItem[];
} {
  const rowByKey = new Map<string, SiteTextDbRow>();
  for (const row of dbRows) {
    if (SITE_TEXT_DEFINITION_MAP.has(row.key)) {
      rowByKey.set(row.key, row);
    }
  }

  const resolved: Record<string, { ar: string; en: string }> = {};
  const adminItems: AdminSiteTextItem[] = [];

  for (const def of SITE_TEXT_REGISTRY) {
    const row = rowByKey.get(def.key);

    let dbAr: string | null = null;
    if (row && typeof row.value_ar === "string") {
      const cleaned = sanitizePlainSiteText(row.value_ar, def.kind);
      if (
        cleaned.length > 0 &&
        cleaned.length <= def.maxLength &&
        cleaned !== def.defaultAr &&
        findDisallowedPlaceholders(cleaned, def.allowedVars).length === 0
      ) {
        dbAr = cleaned;
      }
    }

    let dbEn: string | null = null;
    if (row && typeof row.value_en === "string") {
      const cleaned = sanitizePlainSiteText(row.value_en, def.kind);
      if (
        cleaned.length > 0 &&
        cleaned.length <= def.maxLength &&
        cleaned !== def.defaultEn &&
        findDisallowedPlaceholders(cleaned, def.allowedVars).length === 0
      ) {
        dbEn = cleaned;
      }
    }

    const currentAr = dbAr ?? def.defaultAr;
    const currentEn = dbEn ?? def.defaultEn;
    const isModifiedAr = dbAr !== null;
    const isModifiedEn = dbEn !== null;

    resolved[def.key] = { ar: currentAr, en: currentEn };
    adminItems.push({
      definition: def,
      currentAr,
      currentEn,
      dbValueAr: dbAr,
      dbValueEn: dbEn,
      isModifiedAr,
      isModifiedEn,
      isModified: isModifiedAr || isModifiedEn,
      updatedAt: row?.updated_at || null,
      updatedByEmail: row?.updated_by_email ?? null,
    });
  }

  return {
    resolved: resolved as ResolvedSiteTextsMap,
    adminItems,
  };
}

export function pickSiteText(
  texts: ResolvedSiteTextsMap,
  key: SiteTextKey,
  locale: Locale
): string {
  return texts[key][locale];
}
