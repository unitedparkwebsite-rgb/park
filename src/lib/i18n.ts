export type Locale = "ar" | "en";

export function isValidLocale(val: string): val is Locale {
  return val === "ar" || val === "en";
}

export const NAV_ITEMS = [
  { key: "home", href: "", en: "Home", ar: "الرئيسية" },
  { key: "about", href: "/about", en: "About Us", ar: "من نحن" },
  { key: "businesses", href: "/businesses", en: "Our Businesses", ar: "قطاعاتنا" },
  { key: "projects", href: "/projects", en: "Projects", ar: "مشاريعنا" },
  { key: "partners", href: "/partners", en: "Partners & Clients", ar: "الشركاء والعملاء" },
  { key: "contact", href: "/contact", en: "Contact Us", ar: "تواصل معنا" },
] as const;

import { PROJECTS } from "@/data/projects";

export const UI_COPY = {
  en: {
    brandShort: "United Park Group",
    requestService: "Request a Service",
    viewProjects: `Explore Project Registry (${PROJECTS.length} Records)`,
    viewSector: "View Sector Profile",
    learnMore: "Corporate Profile",
    allCities: "All Locations",
    allApps: "All Applications",
    searchPlaceholder: "Search project name, city, or pump model...",
    projectsEyebrow: "PORTFOLIO OF EXCELLENCE · 1989–PRESENT",
    projectsTitle: "Landmark Projects",
    projectsSubtitle:
      `A unified engineering registry comprising ${PROJECTS.length} documented project and work-package records across Saudi Arabia—spanning water infrastructure, electromechanical contracting, government & defense complexes, healthcare, education, and commercial landmarks.`,
    showingCount: (shown: number, total: number) =>
      `Showing ${shown} of ${total} documented records`,
    clearFilters: "Reset Filters",
    noResults: "No documented projects match the selected criteria.",
    locationLabel: "Location",
    productsLabel: "Systems / Equipment",
    applicationLabel: "Application",
    sourceLabel: "Documented Source",
    auditLabel: "Engineering Note",
    undocumentedNote:
      "Note: Contract value, execution year, and scope role are omitted where not documented on the original source.",
    close: "Close",
    heroEyebrow: "UNITED PARK GROUP · ESTABLISHED JEDDAH 1989",
    heroTitle: "Engineering Progress. Building the Future.",
    heroTitleLine1: "Engineering Progress.",
    heroTitleLine2: "Building the Future.",
    heroSubtitle:
      "United Park Group delivers integrated excellence across pumping infrastructure, industrial contracting, and strategic real estate development throughout Saudi Arabia.",
    heroCtaPrimary: "Our Projects",
    heroCtaSecondary: "Our Three Sectors",
    videoSlotHint: "SAUDI ARABIA · ENGINEERING EXCELLENCE",
  },
  ar: {
    brandShort: "مجموعة بارك المتحدة",
    requestService: "طلب خدمة",
    viewProjects: `استعراض سجل المشاريع (${PROJECTS.length} سجلاً)`,
    viewSector: "استعراض ملف القطاع",
    learnMore: "الملف المؤسسي",
    allCities: "جميع المدن",
    allApps: "جميع التطبيقات",
    searchPlaceholder: "ابحث باسم المشروع أو المدينة أو نوع التطبيق...",
    projectsEyebrow: "سجل الإنجازات الهندسية · منذ عام 1989",
    projectsTitle: "مشاريعنا الاستراتيجية",
    projectsSubtitle:
      `قاعدة بيانات السجل الهندسي للمجموعة وتضم ${PROJECTS.length} سجلاً موثقاً للمشاريع وحزم الأعمال المنفذة في مختلف مناطق المملكة، من المطارات الدولية والمدن الطبية والجامعية والمشاريع الحكومية والعسكرية، إلى محطات الضخ والمنشآت الصناعية والتجارية الكبرى.`,
    showingCount: (shown: number, total: number) =>
      `عرض ${shown} من أصل ${total} سجلاً موثقاً`,
    clearFilters: "إعادة ضبط الفلاتر",
    noResults: "لا توجد مشاريع مطابقة لمعايير التصفية الحالية.",
    locationLabel: "الموقع الجغرافي",
    productsLabel: "الأنظمة والمعدات",
    applicationLabel: "التطبيق الهندسي",
    sourceLabel: "المصدر والتوثيق",
    auditLabel: "ملاحظة هندسية",
    undocumentedNote:
      "تنبيه التوثيق: لا تُعرض قيمة العقد أو سنة التنفيذ لعدم توثيقها في المصدر الأصلي.",
    close: "إغلاق",
    heroEyebrow: "مجموعة بارك المتحدة · تأسست في جدة عام 1989",
    heroTitle: "ريادة هندسية تصنع الأثر.. وتبني المستقبل",
    heroTitleLine1: "ريادة هندسية تصنع الأثر",
    heroTitleLine2: "وتبني المستقبل",
    heroSubtitle:
      "حلول كهروميكانيكية وإنشائية متكاملة تقودها مجموعة بارك المتحدة عبر ثلاثة قطاعات استراتيجية: هندسة وتوريد أنظمة المضخات، المقاولات، والتطوير العقاري في المملكة العربية السعودية.",
    heroCtaPrimary: "استعراض المشاريع",
    heroCtaSecondary: "قطاعات المجموعة الثلاثة",
    videoSlotHint: "المملكة العربية السعودية · التميز الهندسي",
  },
} as const;

export function formatViewProjectsLabel(locale: Locale, count: number): string {
  return locale === "ar"
    ? `استعراض سجل المشاريع (${count} سجلاً)`
    : `Explore Project Registry (${count} Records)`;
}

export function formatProjectsSubtitle(locale: Locale, count: number): string {
  return locale === "ar"
    ? `قاعدة بيانات السجل الهندسي للمجموعة وتضم ${count} سجلاً موثقاً للمشاريع وحزم الأعمال المنفذة في مختلف مناطق المملكة، من المطارات الدولية والمدن الطبية والجامعية والمشاريع الحكومية والعسكرية، إلى محطات الضخ والمنشآت الصناعية والتجارية الكبرى.`
    : `A unified engineering registry comprising ${count} documented project and work-package records across Saudi Arabia—spanning water infrastructure, electromechanical contracting, government & defense complexes, healthcare, education, and commercial landmarks.`;
}
