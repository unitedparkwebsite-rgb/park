import type {
  ApplicationCategory,
  CityKey,
  ProjectSectorCategory,
  WorkScopeCategory,
} from "@/data/projects";

export const CITY_LABELS: Record<CityKey, { en: string; ar: string }> = {
  jeddah: { en: "Jeddah", ar: "جدة" },
  makkah: { en: "Makkah", ar: "مكة المكرمة" },
  madinah: { en: "Madinah", ar: "المدينة المنورة" },
  riyadh: { en: "Riyadh", ar: "الرياض" },
  "dammam-khobar": { en: "Dammam / Khobar / Dhahran", ar: "الدمام / الخبر / الظهران" },
  taif: { en: "Taif", ar: "الطائف" },
  tabuk: { en: "Tabuk", ar: "تبوك" },
  yanbu: { en: "Yanbu", ar: "ينبع" },
  buraidah: { en: "Buraidah", ar: "بريدة" },
  qassim: { en: "Qassim", ar: "القصيم" },
  abha: { en: "Abha / Asir", ar: "أبها / عسير" },
  "al-ahsa": { en: "Al-Ahsa", ar: "الأحساء" },
  hail: { en: "Hail", ar: "حائل" },
  baha: { en: "Al-Baha", ar: "الباحة" },
  bisha: { en: "Bisha", ar: "بيشة" },
  "al-kharj": { en: "Al-Kharj", ar: "الخرج" },
  "al-lith": { en: "Al-Lith", ar: "الليث" },
  arar: { en: "Arar", ar: "عرعر" },
  sharoura: { en: "Sharoura", ar: "شرورة" },
  kaec: { en: "KAEC", ar: "مدينة الملك عبدالله الاقتصادية" },
  jazan: { en: "Jazan", ar: "جازان" },
  qunfudah: { en: "Al-Qunfudah", ar: "القنفذة" },
  "unspecified-ksa": { en: "Saudi Arabia (Multi-Site / Nationwide)", ar: "المملكة العربية السعودية" },
};

export const SECTOR_CATEGORY_LABELS: Record<
  ProjectSectorCategory,
  { en: string; ar: string }
> = {
  government: { en: "Government & Royal Protocol", ar: "الجهات الحكومية والمراسم" },
  "defense-security": { en: "Defense, Military & Security", ar: "الدفاع والقطاع العسكري والأمني" },
  healthcare: { en: "Healthcare & Medical Cities", ar: "الرعاية الصحية والمستشفيات" },
  education: { en: "Universities & Education", ar: "الجامعات والتعليم" },
  infrastructure: { en: "Water Utilities & Infrastructure", ar: "المياه والبنية التحتية" },
  industrial: { en: "Industrial & Manufacturing", ar: "المصانع والقطاع الصناعي" },
  commercial: { en: "Commercial & Malls", ar: "المجمعات التجارية والأبراج" },
  "hospitality-sports": { en: "Hospitality & Sports", ar: "الضيافة والمنشآت الرياضية" },
};

export const WORK_SCOPE_LABELS: Record<
  WorkScopeCategory,
  { en: string; ar: string }
> = {
  pumps: { en: "Pumps & Boosting", ar: "المضخات وتعزيز الضغط" },
  mep: { en: "Electromechanical / MEP", ar: "الأعمال الكهروميكانيكية MEP" },
  "pumping-stations": { en: "Pumping Stations & Networks", ar: "محطات الضخ والشبكات" },
  "civil-construction": { en: "Civil & Construction", ar: "الإنشاءات والمقاولات" },
  "industrial-works": { en: "Industrial Plant Works", ar: "الأعمال الصناعية" },
  "fire-fighting": { en: "Fire Fighting (UL/FM)", ar: "مكافحة الحريق" },
  hvac: { en: "HVAC & Chillers", ar: "التكييف والتبريد والغلايات" },
  "drainage-sewage": { en: "Drainage & Sewage", ar: "الصرف الصحي والتصريف" },
  "maintenance-om": { en: "Operations, O&M & Rehab", ar: "التشغيل والصيانة والتأهيل" },
};

export const APPLICATION_LABELS: Record<
  ApplicationCategory,
  { en: string; ar: string }
> = {
  "pressure-boosting": { en: "Pressure Boosting", ar: "تعزيز الضغط" },
  hvac: { en: "Air Conditioning / HVAC", ar: "التكييف والتبريد" },
  "drainage-sewage": { en: "Drainage & Sewage", ar: "الصرف الصحي والتصريف" },
  "fire-fighting": { en: "Fire Fighting (UL/FM)", ar: "مكافحة الحريق (UL/FM)" },
  "water-transfer": { en: "Water Transfer", ar: "نقل المياه" },
  circulation: { en: "Circulation", ar: "التدوير" },
  pumps: { en: "Pumping Systems", ar: "أنظمة الضخ" },
};
