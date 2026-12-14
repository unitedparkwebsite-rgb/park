export type CityKey =
  | "jeddah"
  | "makkah"
  | "madinah"
  | "riyadh"
  | "dammam-khobar"
  | "taif"
  | "tabuk"
  | "yanbu"
  | "buraidah"
  | "qassim"
  | "abha"
  | "al-ahsa"
  | "hail"
  | "baha"
  | "bisha"
  | "al-kharj"
  | "al-lith"
  | "arar"
  | "sharoura"
  | "kaec"
  | "jazan"
  | "qunfudah"
  | "unspecified-ksa";

export type ApplicationCategory =
  | "pressure-boosting"
  | "hvac"
  | "drainage-sewage"
  | "fire-fighting"
  | "water-transfer"
  | "circulation"
  | "pumps";

export type ProjectSectorCategory =
  | "government"
  | "healthcare"
  | "education"
  | "infrastructure"
  | "industrial"
  | "commercial"
  | "hospitality-sports"
  | "defense-security";

export type WorkScopeCategory =
  | "pumps"
  | "mep"
  | "pumping-stations"
  | "civil-construction"
  | "industrial-works"
  | "fire-fighting"
  | "hvac"
  | "drainage-sewage"
  | "maintenance-om";

export type AuditStatus = "verified" | "typo-corrected" | "needs-review";

export type SourceStatusInternal =
  | "completed-in-source"
  | "ongoing-list-p251"
  | "conflicting-ongoing-and-cert"
  | "dated-01-11-2026-p252";

export interface ProjectImageAsset {
  src: string;
  width: number;
  height: number;
  altEn: string;
  altAr: string;
  pdfPage?: number;
}

export interface ProjectSourceRef {
  doc: "legacy-web" | "company-profile" | "pq-2026";
  section?: string;
  pages?: number[];
  itemNo?: string;
}

export interface ProjectRecord {
  id: string;
  code: string;
  slug: string;
  legacyOrder: number;
  nameEn: string;
  nameAr: string;
  rawLegacyName?: string;
  cityKey: CityKey;
  locationEn: string;
  locationAr: string;
  rawLegacyLocation?: string;
  products: string[];
  rawLegacyProducts?: string;
  applicationsEn: string[];
  applicationsAr: string[];
  applicationCategories: ApplicationCategory[];
  rawLegacyApplication?: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  hasPhoto: boolean;
  images: ProjectImageAsset[];
  sourceUrl: string;
  sourceImageUrl?: string;
  featured: boolean;
  auditStatus: AuditStatus;
  auditNoteEn?: string;
  auditNoteAr?: string;
  sectorCategory: ProjectSectorCategory;
  workScopes: WorkScopeCategory[];
  divisions: ("park-pumps" | "park-contracting")[];
  isGovernment: boolean;
  clientEn?: string;
  clientAr?: string;
  consultantEn?: string;
  consultantAr?: string;
  scopeEn: string;
  scopeAr: string;
  executionPeriod?: string;
  completionState: "completed" | "neutral";
  sourceStatusInternal?: SourceStatusInternal;
  sources: ProjectSourceRef[];
}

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

export function hasRichCaseStudy(p: ProjectRecord): boolean {
  return Boolean(p.slug);
}

export const PROJECT_MERGE_METRICS = {
  "beforeMergeCount": 28,
  "completedGovSourceItems": 44,
  "ongoingGovSourceItems": 8,
  "lastThreeYearsSourceItems": 26,
  "newUniqueProjectsAdded": 62,
  "enrichedExistingRecords": 28,
  "duplicatesMergedAcrossLists": 23,
  "conflictedOrPendingRecords": 16,
  "totalUniqueAfterMerge": 90,
  "contractingProjectsCount": 36,
  "pumpsProjectsCount": 75,
  "photographedProjectsCount": 35
} as const;

export const PROJECTS: ProjectRecord[] = [
  {
    "id": "01",
    "code": "PRJ-01",
    "slug": "king-abdulaziz-international-airport",
    "legacyOrder": 1,
    "nameEn": "King Abdulaziz International Airport",
    "nameAr": "مطار الملك عبدالعزيز الدولي",
    "rawLegacyName": "King Abdulaziz International Airport",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah – Saudi Arabia",
    "products": [
      "Hydro Booster",
      "SL1",
      "NK"
    ],
    "rawLegacyProducts": "Hydro Booster / SL1 / NK",
    "applicationsEn": [
      "Air Conditioning",
      "Sewage",
      "Pressure Boosting"
    ],
    "applicationsAr": [
      "التكييف",
      "الصرف الصحي",
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "hvac",
      "drainage-sewage",
      "pressure-boosting"
    ],
    "rawLegacyApplication": "Air Conditioning , Sewage , Pressure Boosting",
    "image": "/images/projects/01.jpg",
    "imageWidth": 800,
    "imageHeight": 551,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/01.jpg",
        "width": 800,
        "height": 551,
        "altEn": "King Abdulaziz International Airport",
        "altAr": "مطار الملك عبدالعزيز الدولي"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/01.jpg",
    "featured": true,
    "auditStatus": "needs-review",
    "auditNoteEn": "Legacy archive & PQ-2026 Reference Sheet (p.253) list products 'Hydro Booster / SL1 / NK', whereas Corporate Presentation slide (p.18) lists 'Hydro Booster / SU / NK'. Preserved and flagged for client confirmation.",
    "auditNoteAr": "يذكر السجل السابق وصفحة المراجع بالملف الجديد (ص253) المنتجات (Hydro Booster / SL1 / NK)، بينما تذكر شريحة العرض التعريفي (ص18) الرمز (SU). تم توثيق الاختلاف للمراجعة.",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps",
      "hvac",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "General Authority of Civil Aviation (GACA)",
    "clientAr": "الهيئة العامة للطيران المدني",
    "scopeEn": "Supply and technical integration of potable pressure boosting sets, sewage lifting pumps (SL1/SU), and HVAC chilled-water circulation pumps (NK).",
    "scopeAr": "توريد وتكامل أنظمة تعزيز ضغط المياه، ومضخات رفع الصرف الصحي، ومضخات تدوير المياه المبردة لأنظمة التكييف المركزي بمطار الملك عبدالعزيز الدولي.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "01"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          18,
          253
        ],
        "itemNo": "1"
      }
    ]
  },
  {
    "id": "02",
    "code": "PRJ-02",
    "slug": "king-abdulaziz-university-hospital",
    "legacyOrder": 2,
    "nameEn": "King Abdulaziz University Hospital",
    "nameAr": "مستشفى جامعة الملك عبدالعزيز",
    "rawLegacyName": "King Abdulaziz University Hospital",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah – Saudi Arabia",
    "products": [
      "HS",
      "CR",
      "SEG"
    ],
    "rawLegacyProducts": "HS / CR / SEG",
    "applicationsEn": [
      "Air Conditioning",
      "Sewage",
      "Pressure Boosting",
      "Fire Fighting UL/FM"
    ],
    "applicationsAr": [
      "التكييف",
      "الصرف الصحي",
      "تعزيز الضغط",
      "مكافحة الحريق UL/FM"
    ],
    "applicationCategories": [
      "hvac",
      "drainage-sewage",
      "pressure-boosting",
      "fire-fighting"
    ],
    "rawLegacyApplication": "Air Conditioning , Sewage , Pressure Boosting , Fire Fighting UL/FM",
    "image": "/images/projects/02.jpg",
    "imageWidth": 1200,
    "imageHeight": 900,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/02.jpg",
        "width": 1200,
        "height": 900,
        "altEn": "King Abdulaziz University Hospital",
        "altAr": "مستشفى جامعة الملك عبدالعزيز"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/02-1024x768.jpg",
    "featured": true,
    "auditStatus": "verified",
    "sectorCategory": "healthcare",
    "workScopes": [
      "pumps",
      "hvac",
      "fire-fighting",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "King Abdulaziz University",
    "clientAr": "جامعة الملك عبدالعزيز",
    "scopeEn": "Water pressure boosting, HVAC chilled-water circulation, UL/FM certified fire fighting pump sets, and heavy sewage handling systems.",
    "scopeAr": "أنظمة تعزيز ضغط المياه، وتدوير مياه التكييف المركزي، ومجموعات مضخات الحريق المعتمدة (UL/FM)، ومضخات الصرف الصحي للمستشفى الجامعي.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "02"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          253
        ],
        "itemNo": "2"
      }
    ]
  },
  {
    "id": "03",
    "code": "PRJ-03",
    "slug": "kau-central-utility-plant-ii",
    "legacyOrder": 3,
    "nameEn": "KAU University Central Utility Plant II",
    "nameAr": "محطة المرافق المركزية الثانية – جامعة الملك عبدالعزيز",
    "rawLegacyName": "KAU University Central Utility Plant II",
    "cityKey": "jeddah",
    "locationEn": "King Abdulaziz University, Jeddah, Saudi Arabia",
    "locationAr": "جامعة الملك عبدالعزيز، جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "King Abdulaziz University – Jeddah – Saudi Arabia",
    "products": [
      "S1"
    ],
    "rawLegacyProducts": "S 1",
    "applicationsEn": [
      "Drainage / Sewage"
    ],
    "applicationsAr": [
      "التصريف / الصرف الصحي"
    ],
    "applicationCategories": [
      "drainage-sewage"
    ],
    "rawLegacyApplication": "Drainage / Sewage",
    "image": "/images/projects/03.webp",
    "imageWidth": 1591,
    "imageHeight": 988,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/03.webp",
        "width": 1591,
        "height": 988,
        "altEn": "KAU University Central Utility Plant II",
        "altAr": "محطة المرافق المركزية الثانية – جامعة الملك عبدالعزيز"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/03.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumps",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "King Abdulaziz University",
    "clientAr": "جامعة الملك عبدالعزيز",
    "scopeEn": "Drainage and sewage pumping systems (S1) for Central Utility Plant II at King Abdulaziz University campus.",
    "scopeAr": "توريد أنظمة ومضخات التصريف والصرف الصحي (S1) لمحطة المرافق المركزية الثانية بالمدينة الجامعية.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "03"
      },
      {
        "doc": "pq-2026",
        "section": "Project References",
        "pages": [
          253
        ],
        "itemNo": "3"
      }
    ]
  },
  {
    "id": "04",
    "code": "PRJ-04",
    "slug": "improving-and-upgrading-the-pumping-station-in-qunfudah-city",
    "legacyOrder": 4,
    "nameEn": "Improving and Upgrading the Pumping Station in Qunfudah City",
    "nameAr": "مشروع تحسين وتطوير محطة الضخ بمدينة القنفذة",
    "rawLegacyName": "Improving and upgrading the pumping station in Qunfudah city",
    "cityKey": "qunfudah",
    "locationEn": "Al-Qunfudah, Saudi Arabia",
    "locationAr": "القنفذة، المملكة العربية السعودية",
    "rawLegacyLocation": "Qunfudah - Saudi Arabia",
    "products": [
      "S1"
    ],
    "rawLegacyProducts": "S1",
    "applicationsEn": [
      "Water Transfer"
    ],
    "applicationsAr": [
      "نقل المياه"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "rawLegacyApplication": "Water Transfer",
    "image": "/images/projects/04.webp",
    "imageWidth": 1254,
    "imageHeight": 1254,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/04.webp",
        "width": 1254,
        "height": 1254,
        "altEn": "Improving and Upgrading the Pumping Station in Qunfudah City",
        "altAr": "مشروع تحسين وتطوير محطة الضخ بمدينة القنفذة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/04.jpg",
    "featured": false,
    "auditStatus": "verified",
    "auditNoteEn": "Fully verified against official Company Profile (Page 12, item 4). Official scope: Improving and upgrading the pumping station in Qunfudah city; Products: S1; Application: Water Transfer.",
    "auditNoteAr": "تم توثيق وتأكيد بيانات المشروع رسمياً من ملف الشركة المعتمد (صفحة 12، بند 4): تحسين وتطوير محطة الضخ بالقنفذة، مضخات S1، وتطبيق نقل المياه.",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps",
      "pumping-stations"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Environment, Water & Agriculture (Makkah Region Water Directorate)",
    "clientAr": "المديرية العامة للمياه بمنطقة مكة المكرمة – القنفذة",
    "scopeEn": "Improving and upgrading the municipal water transfer pumping station in Qunfudah City (S1 systems; cross-referenced with 1439H Qunfudah lifting pumps & panel supply).",
    "scopeAr": "تحسين وتطوير محطة ضخ نقل المياه بمدينة القنفذة (مضخات S1؛ ومرتبط سجلًا بمشروع تأمين مضخات الرفع ولوحة التحكم بالقنفذة).",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "04"
      },
      {
        "doc": "pq-2026",
        "section": "Project References & Gov Completed #27",
        "pages": [
          208,
          250,
          253
        ],
        "itemNo": "4 / Gov-27"
      }
    ]
  },
  {
    "id": "05",
    "code": "PRJ-05",
    "slug": "processing-and-pumping-plants-makkah",
    "legacyOrder": 5,
    "nameEn": "Processing and Pumping Plants",
    "nameAr": "محطات المعالجة والضخ – مكة المكرمة",
    "rawLegacyName": "Processing and Pumping Plants",
    "cityKey": "makkah",
    "locationEn": "Makkah, Saudi Arabia",
    "locationAr": "مكة المكرمة، المملكة العربية السعودية",
    "rawLegacyLocation": "Makkah – Saudi Arabia",
    "products": [
      "S1"
    ],
    "rawLegacyProducts": "Si",
    "applicationsEn": [
      "Water Transfer"
    ],
    "applicationsAr": [
      "نقل المياه"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "rawLegacyApplication": "Water Transfer",
    "image": "/images/projects/05.webp",
    "imageWidth": 1536,
    "imageHeight": 1024,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/05.webp",
        "width": 1536,
        "height": 1024,
        "altEn": "Processing and Pumping Plants",
        "altAr": "محطات المعالجة والضخ – مكة المكرمة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/05.jpg",
    "featured": false,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Legacy product code 'Si' normalized to 'S1'.",
    "auditNoteAr": "تم تصحيح رمز المنتج من 'Si' إلى 'S1'.",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps",
      "pumping-stations"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "scopeEn": "Water transfer S1 pumping units supplied for processing and pumping plants in Makkah.",
    "scopeAr": "مضخات نقل المياه لمحطات المعالجة والضخ في مكة المكرمة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "05"
      },
      {
        "doc": "pq-2026",
        "section": "Project References",
        "pages": [
          253
        ],
        "itemNo": "5"
      }
    ]
  },
  {
    "id": "06",
    "code": "PRJ-06",
    "slug": "king-khalid-university-abha",
    "legacyOrder": 6,
    "nameEn": "King Khalid University – Abha",
    "nameAr": "جامعة الملك خالد – أبها",
    "rawLegacyName": "King Khalid Univerity – Abha",
    "cityKey": "abha",
    "locationEn": "Abha, Saudi Arabia",
    "locationAr": "أبها، المملكة العربية السعودية",
    "rawLegacyLocation": "Abha- SauJi Arahia",
    "products": [
      "Hydro",
      "HS",
      "TP",
      "S Range",
      "AP"
    ],
    "rawLegacyProducts": "Hydro / HS /TP/S range / AP",
    "applicationsEn": [
      "Pressure Boosting",
      "Air Conditioning",
      "Sewage"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "التكييف",
      "الصرف الصحي"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "hvac",
      "drainage-sewage"
    ],
    "rawLegacyApplication": "Pressure Boosting, Air Conditioning & Sewage",
    "image": "/images/projects/06.jpg",
    "imageWidth": 1200,
    "imageHeight": 450,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/06.jpg",
        "width": 1200,
        "height": 450,
        "altEn": "King Khalid University – Abha",
        "altAr": "جامعة الملك خالد – أبها"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/06-1024x384.jpg",
    "featured": false,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected legacy spelling 'Univerity' -> 'University' and 'SauJi Arahia' -> 'Saudi Arabia'.",
    "auditNoteAr": "تم تصحيح الأخطاء المطبعية في اسم الجامعة واسم الدولة من الموقع القديم.",
    "sectorCategory": "education",
    "workScopes": [
      "pumps",
      "hvac",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "King Khalid University",
    "clientAr": "جامعة الملك خالد",
    "scopeEn": "Hydro pressure boosting sets, HVAC chilled water pumps (HS/TP), and S-range/AP drainage systems across KKU Abha campus.",
    "scopeAr": "مجموعات تعزيز الضغط، ومضخات تدوير التكييف المركزي، وشبكات الصرف الصحي للمدينة الجامعية بأبها.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "06"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          253
        ],
        "itemNo": "6"
      }
    ]
  },
  {
    "id": "07",
    "code": "PRJ-07",
    "slug": "king-faisal-specialist-hospital-jeddah",
    "legacyOrder": 7,
    "nameEn": "King Faisal Specialist Hospital – Jeddah",
    "nameAr": "مستشفى الملك فيصل التخصصي – جدة",
    "rawLegacyName": "King FAISAI Specialist Hospital-Jeddah",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah – Saudi Arabia",
    "products": [
      "NK",
      "CR(N)",
      "AP"
    ],
    "rawLegacyProducts": "NK/ CR(N) / AP",
    "applicationsEn": [
      "Air Conditioning",
      "Pressure Boosting",
      "Drainage / Sewage"
    ],
    "applicationsAr": [
      "التكييف",
      "تعزيز الضغط",
      "التصريف / الصرف الصحي"
    ],
    "applicationCategories": [
      "hvac",
      "pressure-boosting",
      "drainage-sewage"
    ],
    "rawLegacyApplication": "Air Conditioning, Pressure Boosting & Drainage / Sewage",
    "image": "/images/projects/07.webp",
    "imageWidth": 1647,
    "imageHeight": 955,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/07.webp",
        "width": 1647,
        "height": 955,
        "altEn": "King Faisal Specialist Hospital – Jeddah",
        "altAr": "مستشفى الملك فيصل التخصصي – جدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/07.jpg",
    "featured": false,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected legacy spelling 'FAISAI' -> 'Faisal'.",
    "auditNoteAr": "تم تصحيح الخطأ المطبعي 'FAISAI' إلى 'Faisal'.",
    "sectorCategory": "healthcare",
    "workScopes": [
      "pumps",
      "hvac",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "King Faisal Specialist Hospital & Research Centre",
    "clientAr": "مستشفى الملك فيصل التخصصي ومركز الأبحاث",
    "scopeEn": "Critical medical facility NK, CR(N), and AP pumping systems supporting air conditioning, pressure boosting, and drainage/sanitation.",
    "scopeAr": "مضخات التكييف وتعزيز الضغط والصرف الصحي لدعم البنية التحتية الحرجة بمستشفى الملك فيصل التخصصي بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "07"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          17,
          253
        ],
        "itemNo": "7"
      }
    ]
  },
  {
    "id": "08",
    "code": "PRJ-08",
    "slug": "king-abdullah-sports-city-jeddah",
    "legacyOrder": 8,
    "nameEn": "King Abdullah Sports City – Jeddah",
    "nameAr": "مدينة الملك عبدالله الرياضية – جدة",
    "rawLegacyName": "King Abdullah Sport City – Jeddah",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah -Saudi Arabia",
    "products": [
      "CR"
    ],
    "rawLegacyProducts": "CR",
    "applicationsEn": [
      "Pressure Boosting"
    ],
    "applicationsAr": [
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "rawLegacyApplication": "Pressure Boosting",
    "image": "/images/projects/08.jpg",
    "imageWidth": 1600,
    "imageHeight": 600,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/08.jpg",
        "width": 1600,
        "height": 600,
        "altEn": "King Abdullah Sports City – Jeddah",
        "altAr": "مدينة الملك عبدالله الرياضية – جدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/08-1024x384.jpg",
    "featured": true,
    "auditStatus": "verified",
    "sectorCategory": "hospitality-sports",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Saudi Aramco (Al-Jawhara Stadium Program)",
    "clientAr": "أرامكو السعودية",
    "scopeEn": "CR vertical multistage pressure boosting packages serving the King Abdullah Sports City (Al-Jawhara) stadium complex.",
    "scopeAr": "مجموعات تعزيز ضغط المياه متعددة المراحل (CR) لمرافق استاد مدينة الملك عبدالله الرياضية (الجوهرة المشعة) بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "08"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          20,
          253
        ],
        "itemNo": "8"
      }
    ]
  },
  {
    "id": "09",
    "code": "PRJ-09",
    "slug": "seaport-project-jeddah",
    "legacyOrder": 9,
    "nameEn": "Seaport Project – Jeddah",
    "nameAr": "مشروع ميناء جدة الإسلامي",
    "rawLegacyName": "Seaport Project – Jeddah",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah -Saudi Arabia",
    "products": [
      "HS"
    ],
    "rawLegacyProducts": "HS",
    "applicationsEn": [
      "Pressure Boosting"
    ],
    "applicationsAr": [
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "rawLegacyApplication": "Pressure eoosting",
    "image": "/images/projects/09.jpg",
    "imageWidth": 760,
    "imageHeight": 464,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/09.jpg",
        "width": 760,
        "height": 464,
        "altEn": "Seaport Project – Jeddah",
        "altAr": "مشروع ميناء جدة الإسلامي"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/09.jpg",
    "featured": true,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected legacy typo 'Pressure eoosting' -> 'Pressure Boosting'.",
    "auditNoteAr": "تم تصحيح الخطأ المطبعي 'Pressure eoosting' إلى 'Pressure Boosting'.",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Saudi Ports Authority (Jeddah Islamic Port)",
    "clientAr": "المؤسسة العامة للموانئ – ميناء جدة الإسلامي",
    "scopeEn": "Horizontal split-case (HS) pressure boosting pumping installation for Jeddah Seaport.",
    "scopeAr": "توريد أنظمة ضخ تعزيز الضغط الأفقية (HS) لمشروع ميناء جدة الإسلامي.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "09"
      },
      {
        "doc": "pq-2026",
        "section": "Project References",
        "pages": [
          253
        ],
        "itemNo": "9"
      }
    ]
  },
  {
    "id": "10",
    "code": "PRJ-10",
    "slug": "arar-pumping-station",
    "legacyOrder": 10,
    "nameEn": "Arar Pumping Station – Arar",
    "nameAr": "محطة ضخ عرعر – عرعر",
    "rawLegacyName": "Arar Pumping Station – ARAR",
    "cityKey": "arar",
    "locationEn": "Arar, Saudi Arabia",
    "locationAr": "عرعر، المملكة العربية السعودية",
    "rawLegacyLocation": "Arar",
    "products": [
      "HS"
    ],
    "rawLegacyProducts": "HS",
    "applicationsEn": [
      "Water Transfer"
    ],
    "applicationsAr": [
      "نقل المياه"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "rawLegacyApplication": "Water Transfer",
    "image": "/images/projects/10.webp",
    "imageWidth": 512,
    "imageHeight": 384,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/10.webp",
        "width": 512,
        "height": 384,
        "altEn": "Arar Pumping Station – Arar",
        "altAr": "محطة ضخ عرعر – عرعر"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/10.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps",
      "pumping-stations"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "scopeEn": "High-capacity HS water transfer pumping systems for Arar Pumping Station.",
    "scopeAr": "أنظمة نقل المياه عالية التدفق (HS) لمحطة ضخ عرعر.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "10"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          253
        ],
        "itemNo": "10"
      }
    ]
  },
  {
    "id": "11",
    "code": "PRJ-11",
    "slug": "sharoura-power-plant",
    "legacyOrder": 11,
    "nameEn": "Sharoura Power Plant – Sharoura",
    "nameAr": "محطة كهرباء شرورة – شرورة",
    "rawLegacyName": "Sharoura Power Plant – Sharoura",
    "cityKey": "sharoura",
    "locationEn": "Sharoura, Saudi Arabia",
    "locationAr": "شرورة، المملكة العربية السعودية",
    "rawLegacyLocation": "Sharoura Saudi Arabia",
    "products": [
      "CR"
    ],
    "rawLegacyProducts": "CR",
    "applicationsEn": [
      "Pressure Boosting"
    ],
    "applicationsAr": [
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "rawLegacyApplication": "Pressure Boosting",
    "image": "/images/projects/11.webp",
    "imageWidth": 1577,
    "imageHeight": 997,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/11.webp",
        "width": 1577,
        "height": 997,
        "altEn": "Sharoura Power Plant – Sharoura",
        "altAr": "محطة كهرباء شرورة – شرورة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/11.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Saudi Electricity / Power Sector",
    "clientAr": "قطاع توليد الطاقة الكهربائية",
    "scopeEn": "Vertical multistage CR pressure boosting packages for Sharoura Power Plant.",
    "scopeAr": "توريد مجموعات تعزيز الضغط متعددة المراحل (CR) لمحطة توليد كهرباء شرورة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "11"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          253
        ],
        "itemNo": "11"
      }
    ]
  },
  {
    "id": "12",
    "code": "PRJ-12",
    "slug": "civil-defence-heliports-utilities-riyadh",
    "legacyOrder": 12,
    "nameEn": "Civil Defence Heliports & Utilities – Four Sites",
    "nameAr": "مهابط ومرافق الدفاع المدني – أربعة مواقع",
    "rawLegacyName": "Civil Defence Heliports & Utilities – Four Sites",
    "cityKey": "riyadh",
    "locationEn": "Riyadh, Saudi Arabia",
    "locationAr": "الرياض، المملكة العربية السعودية",
    "rawLegacyLocation": "Riyadh -Saudi Arabia",
    "products": [
      "NB"
    ],
    "rawLegacyProducts": "NB",
    "applicationsEn": [
      "Water Transfer"
    ],
    "applicationsAr": [
      "نقل المياه"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "rawLegacyApplication": "Water Transfer",
    "image": "/images/projects/12.webp",
    "imageWidth": 1536,
    "imageHeight": 1024,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/12.webp",
        "width": 1536,
        "height": 1024,
        "altEn": "Civil Defence Heliports & Utilities – Four Sites",
        "altAr": "مهابط ومرافق الدفاع المدني – أربعة مواقع"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/12.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "General Directorate of Civil Defence",
    "clientAr": "المديرية العامة للدفاع المدني",
    "scopeEn": "End-suction water transfer pumping units (NB) delivered across four Civil Defence heliport and utility sites in Riyadh.",
    "scopeAr": "توريد مضخات نقل المياه (NB) لأربعة مواقع لمهابط ومرافق الدفاع المدني بمنطقة الرياض.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "12"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          253
        ],
        "itemNo": "12"
      }
    ]
  },
  {
    "id": "13",
    "code": "PRJ-13",
    "slug": "purification-plant-well-1-makkah",
    "legacyOrder": 13,
    "nameEn": "Purification Plant Well -1, Makkah",
    "nameAr": "محطة تنقية بئر (1) – مكة المكرمة",
    "rawLegacyName": "Purification Plant Well -1, Makkah",
    "cityKey": "makkah",
    "locationEn": "Makkah, Saudi Arabia",
    "locationAr": "مكة المكرمة، المملكة العربية السعودية",
    "rawLegacyLocation": "Makkah – Saudi Arabia",
    "products": [
      "S Range"
    ],
    "rawLegacyProducts": "S range",
    "applicationsEn": [
      "Drainage / Sewage"
    ],
    "applicationsAr": [
      "التصريف / الصرف الصحي"
    ],
    "applicationCategories": [
      "drainage-sewage"
    ],
    "rawLegacyApplication": "Drainage / Sewage",
    "image": "/images/projects/13.jpg",
    "imageWidth": 1000,
    "imageHeight": 665,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/13.jpg",
        "width": 1000,
        "height": 665,
        "altEn": "Purification Plant Well -1, Makkah",
        "altAr": "محطة تنقية بئر (1) – مكة المكرمة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/13.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "scopeEn": "S-range submersible drainage and wastewater pumping units at Purification Plant Well-1 in Makkah.",
    "scopeAr": "مضخات الصرف الصحي والتصريف الغاطسة لمحطة تنقية بئر (1) بمكة المكرمة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "13"
      },
      {
        "doc": "pq-2026",
        "section": "Project References",
        "pages": [
          253
        ],
        "itemNo": "13"
      }
    ]
  },
  {
    "id": "14",
    "code": "PRJ-14",
    "slug": "information-center-building-islamic-university",
    "legacyOrder": 14,
    "nameEn": "Information Center Building – Islamic University",
    "nameAr": "مبنى مركز المعلومات – الجامعة الإسلامية",
    "rawLegacyName": "Information Center Building – Islamic University",
    "cityKey": "madinah",
    "locationEn": "Madinah, Saudi Arabia",
    "locationAr": "المدينة المنورة، المملكة العربية السعودية",
    "rawLegacyLocation": "Madinah – Saudi Arabia",
    "products": [
      "NK",
      "AP",
      "CR"
    ],
    "rawLegacyProducts": "NK/ AP /CR",
    "applicationsEn": [
      "Pressure Boosting",
      "Sewage",
      "Fire Fighting"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "الصرف الصحي",
      "مكافحة الحريق"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "drainage-sewage",
      "fire-fighting"
    ],
    "rawLegacyApplication": "Pressure Boosting & Sewage & Fire Fighting",
    "image": "/images/projects/14.webp",
    "imageWidth": 1672,
    "imageHeight": 941,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/14.webp",
        "width": 1672,
        "height": 941,
        "altEn": "Information Center Building – Islamic University",
        "altAr": "مبنى مركز المعلومات – الجامعة الإسلامية"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/14.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumps",
      "fire-fighting",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Islamic University of Madinah",
    "clientAr": "الجامعة الإسلامية بالمدينة المنورة",
    "scopeEn": "NK, AP, and CR pumping packages for pressure boosting, sewage handling, and fire fighting at the Information Center Building.",
    "scopeAr": "مضخات تعزيز الضغط والصرف الصحي ومكافحة الحريق لمبنى مركز المعلومات بالجامعة الإسلامية.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "14"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          254
        ],
        "itemNo": "14"
      }
    ]
  },
  {
    "id": "15",
    "code": "PRJ-15",
    "slug": "mall-of-arabia-jeddah",
    "legacyOrder": 15,
    "nameEn": "Mall Of Arabia",
    "nameAr": "مول العرب – جدة",
    "rawLegacyName": "Mall Of Arabia",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah -Saudi Arabia",
    "products": [
      "NK",
      "CR"
    ],
    "rawLegacyProducts": "NK / CR",
    "applicationsEn": [
      "Pressure Boosting",
      "Chilled Water",
      "Fire Fighting UL/FM"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "المياه المبردة",
      "مكافحة الحريق UL/FM"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "hvac",
      "fire-fighting"
    ],
    "rawLegacyApplication": "Pressure Boosting, Chilled water & Fire Fighting UL/FM",
    "image": "/images/projects/15.jpg",
    "imageWidth": 1654,
    "imageHeight": 1120,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/15.jpg",
        "width": 1654,
        "height": 1120,
        "altEn": "Mall Of Arabia",
        "altAr": "مول العرب – جدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/15-1024x693.jpg",
    "featured": true,
    "auditStatus": "verified",
    "sectorCategory": "commercial",
    "workScopes": [
      "pumps",
      "hvac",
      "fire-fighting"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Mall of Arabia / Cenomi Centers",
    "clientAr": "مول العرب / المراكز العربية",
    "scopeEn": "NK and CR pumping systems supporting pressure boosting, chilled water HVAC circulation, and UL/FM fire fighting protection.",
    "scopeAr": "أنظمة ضخ لتعزيز الضغط، وتدوير المياه المبردة، ومكافحة الحريق المعتمدة (UL/FM) بمول العرب بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "15"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          19,
          254
        ],
        "itemNo": "15"
      }
    ]
  },
  {
    "id": "16",
    "code": "PRJ-16",
    "slug": "headquarter-tower-jeddah",
    "legacyOrder": 16,
    "nameEn": "Headquarter Tower",
    "nameAr": "برج هيدكوارتر للأعمال – جدة",
    "rawLegacyName": "Headquarter Tower",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah – Saudi Arabia",
    "products": [
      "Hydro 1000",
      "NK"
    ],
    "rawLegacyProducts": "Hydro 1000 / NK",
    "applicationsEn": [
      "Air Conditioning",
      "Pressure Boosting",
      "Fire Fighting UL/FM"
    ],
    "applicationsAr": [
      "التكييف",
      "تعزيز الضغط",
      "مكافحة الحريق UL/FM"
    ],
    "applicationCategories": [
      "hvac",
      "pressure-boosting",
      "fire-fighting"
    ],
    "rawLegacyApplication": "Air Conditioning & Pressure Boosting & Firefighting ML / FM",
    "image": "/images/projects/16.webp",
    "imageWidth": 940,
    "imageHeight": 1673,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/16.webp",
        "width": 940,
        "height": 1673,
        "altEn": "Headquarter Tower",
        "altAr": "برج هيدكوارتر للأعمال – جدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/16.jpg",
    "featured": false,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected legacy certification typo 'ML / FM' -> 'UL/FM'. Note: original portrait asset is low resolution (168x299).",
    "auditNoteAr": "تم تصحيح 'ML / FM' إلى 'UL/FM'. ملاحظة: الصورة الأصلية منخفضة الدقة (168×299).",
    "sectorCategory": "commercial",
    "workScopes": [
      "pumps",
      "hvac",
      "fire-fighting"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Headquarter Business Park",
    "clientAr": "برج هيدكوارتر للأعمال",
    "scopeEn": "Hydro 1000 booster sets and NK pumps for high-rise air conditioning, pressure boosting, and UL/FM fire fighting.",
    "scopeAr": "مضخات Hydro 1000 و NK لأنظمة التكييف المركزي وتعزيز الضغط ومكافحة الحريق UL/FM بالبرج.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "16"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          254
        ],
        "itemNo": "16"
      }
    ]
  },
  {
    "id": "17",
    "code": "PRJ-17",
    "slug": "al-taawoun-sports-club-buraidah",
    "legacyOrder": 17,
    "nameEn": "Al Taawoun Sports Club",
    "nameAr": "نادي التعاون الرياضي – بريدة",
    "rawLegacyName": "AI Taawoun Sports Club",
    "cityKey": "buraidah",
    "locationEn": "Buraidah, Saudi Arabia",
    "locationAr": "بريدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Buraidah – Saudi Arabia",
    "products": [
      "Hydro 2000 MS",
      "AP",
      "SL1"
    ],
    "rawLegacyProducts": "Hydro 2000 MS/ AP/ SL1",
    "applicationsEn": [
      "Pressure Boosting",
      "Circulator",
      "Sewage",
      "Fire Fighting UL/FM"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "مضخات التدوير",
      "الصرف الصحي",
      "مكافحة الحريق UL/FM"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "circulation",
      "drainage-sewage",
      "fire-fighting"
    ],
    "rawLegacyApplication": "Pressure Boosting, Circulator , Swage & £'ire Fighting UL/FM",
    "image": "/images/projects/17.webp",
    "imageWidth": 607,
    "imageHeight": 386,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/17.webp",
        "width": 607,
        "height": 386,
        "altEn": "Al Taawoun Sports Club",
        "altAr": "نادي التعاون الرياضي – بريدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/17.jpg",
    "featured": false,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected OCR typos 'AI Taawoun', 'Swage', and \"£'ire Fighting\" from legacy text.",
    "auditNoteAr": "تم تصحيح أخطاء المسح الضوئي (OCR) في الاسم ووصف التطبيقات من الموقع القديم.",
    "sectorCategory": "hospitality-sports",
    "workScopes": [
      "pumps",
      "fire-fighting",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Al Taawoun Sports Club",
    "clientAr": "نادي التعاون الرياضي",
    "scopeEn": "Hydro 2000 MS, AP, and SL1 packages for pressure boosting, circulation, sewage drainage, and UL/FM fire fighting.",
    "scopeAr": "مجموعات ضخ تعزيز الضغط والتدوير والصرف الصحي ومكافحة الحريق UL/FM لنادي التعاون الرياضي ببريدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "17"
      },
      {
        "doc": "pq-2026",
        "section": "Project References",
        "pages": [
          254
        ],
        "itemNo": "17"
      }
    ]
  },
  {
    "id": "18",
    "code": "PRJ-18",
    "slug": "pfizer-factory-kaec",
    "legacyOrder": 18,
    "nameEn": "Pfizer Factory",
    "nameAr": "مصنع فايزر – مدينة الملك عبدالله الاقتصادية",
    "rawLegacyName": "Pfizer Factor",
    "cityKey": "kaec",
    "locationEn": "KAEC, Saudi Arabia",
    "locationAr": "مدينة الملك عبدالله الاقتصادية، المملكة العربية السعودية",
    "rawLegacyLocation": "KAEC – Saudi Arabia",
    "products": [
      "CRN",
      "NK",
      "FF Set"
    ],
    "rawLegacyProducts": "CRN/ NK/ FF Set",
    "applicationsEn": [
      "Fire Fighting",
      "Pressure Boosting",
      "Air Conditioning"
    ],
    "applicationsAr": [
      "مكافحة الحريق",
      "تعزيز الضغط",
      "التكييف"
    ],
    "applicationCategories": [
      "fire-fighting",
      "pressure-boosting",
      "hvac"
    ],
    "rawLegacyApplication": "Fire Fighting, Pressure Boosting & Air Conditioning",
    "image": "/images/projects/18.jpg",
    "imageWidth": 700,
    "imageHeight": 335,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/18.jpg",
        "width": 700,
        "height": 335,
        "altEn": "Pfizer Factory",
        "altAr": "مصنع فايزر – مدينة الملك عبدالله الاقتصادية"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/18.jpg",
    "featured": true,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected legacy typo 'Pfizer Factor' -> 'Pfizer Factory'.",
    "auditNoteAr": "تم تصحيح الخطأ المطبعي 'Pfizer Factor' إلى 'Pfizer Factory'.",
    "sectorCategory": "industrial",
    "workScopes": [
      "pumps",
      "hvac",
      "fire-fighting"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Pfizer Pharmaceutical Manufacturing",
    "clientAr": "مصنع فايزر للصناعات الدوائية",
    "scopeEn": "CRN, NK, and FF Set fire fighting, pressure boosting, and air conditioning pump packages at KAEC.",
    "scopeAr": "أنظمة ضخ مكافحة الحريق وتعزيز الضغط والتكييف بمصنع فايزر في مدينة الملك عبدالله الاقتصادية.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "18"
      },
      {
        "doc": "pq-2026",
        "section": "Project References",
        "pages": [
          254
        ],
        "itemNo": "18"
      }
    ]
  },
  {
    "id": "19",
    "code": "PRJ-19",
    "slug": "jeddah-hilton-hotel",
    "legacyOrder": 19,
    "nameEn": "Jeddah Hilton Hotel",
    "nameAr": "فندق هيلتون جدة",
    "rawLegacyName": "Jeddah Hilton Hotel",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah – Saudi Arabia",
    "products": [
      "NK",
      "TP",
      "Hydro Boosters (1000 & 2000)"
    ],
    "rawLegacyProducts": "NK/ TP/ Hydro Bossters ( 1000 & 2000)",
    "applicationsEn": [
      "Air Conditioning",
      "Pressure Boosting"
    ],
    "applicationsAr": [
      "التكييف",
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "hvac",
      "pressure-boosting"
    ],
    "rawLegacyApplication": "Air Conditioning & Pressure Boosting",
    "image": "/images/projects/19.jpg",
    "imageWidth": 675,
    "imageHeight": 359,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/19.jpg",
        "width": 675,
        "height": 359,
        "altEn": "Jeddah Hilton Hotel",
        "altAr": "فندق هيلتون جدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/19.jpg",
    "featured": false,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected legacy spelling 'Hydro Bossters' -> 'Hydro Boosters'.",
    "auditNoteAr": "تم تصحيح الخطأ المطبعي 'Hydro Bossters' إلى 'Hydro Boosters'.",
    "sectorCategory": "hospitality-sports",
    "workScopes": [
      "pumps",
      "hvac"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Jeddah Hilton Hotel",
    "clientAr": "فندق هيلتون جدة",
    "scopeEn": "NK, TP, and Hydro Boosters (1000 & 2000) serving hotel HVAC circulation and potable pressure boosting.",
    "scopeAr": "مضخات التكييف وتدوير المياه وتعزيز الضغط (Hydro Boosters 1000 & 2000) لفندق هيلتون جدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "19"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          254
        ],
        "itemNo": "19"
      }
    ]
  },
  {
    "id": "20",
    "code": "PRJ-20",
    "slug": "alyasmeen-mall-jeddah",
    "legacyOrder": 20,
    "nameEn": "Al Yasmin Mall (Alyasmeen Mall)",
    "nameAr": "الياسمين مول – جدة",
    "rawLegacyName": "Alyasmeen Mall",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah – Saudi Arabia",
    "products": [
      "NK",
      "Hydro Multi-S",
      "AP",
      "S1"
    ],
    "rawLegacyProducts": "NK/ Hydro Multi-S / AP / S1",
    "applicationsEn": [
      "Air Conditioning",
      "Pressure Boosting",
      "Drainage / Sewage"
    ],
    "applicationsAr": [
      "التكييف",
      "تعزيز الضغط",
      "التصريف / الصرف الصحي"
    ],
    "applicationCategories": [
      "hvac",
      "pressure-boosting",
      "drainage-sewage"
    ],
    "rawLegacyApplication": "Air Conditioning, Pressure Boosting & Drainage / Sewage",
    "image": "/images/projects/20.jpg",
    "imageWidth": 1280,
    "imageHeight": 960,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/20.jpg",
        "width": 1280,
        "height": 960,
        "altEn": "Al Yasmin Mall (Alyasmeen Mall)",
        "altAr": "الياسمين مول – جدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/20-1024x768.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "commercial",
    "workScopes": [
      "pumps",
      "hvac",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Al Yasmin Mall",
    "clientAr": "الياسمين مول",
    "scopeEn": "NK, Hydro Multi-S, AP, and S1 pumping units for air conditioning, pressure boosting, and drainage/sewage.",
    "scopeAr": "أنظمة ضخ التكييف وتعزيز الضغط وتصريف الصرف الصحي بمجمع الياسمين مول بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "20"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          254
        ],
        "itemNo": "20"
      }
    ]
  },
  {
    "id": "21",
    "code": "PRJ-21",
    "slug": "king-fahd-armed-forces-hospital-jeddah",
    "legacyOrder": 21,
    "nameEn": "King Fahd Armed Forces Hospital",
    "nameAr": "مستشفى الملك فهد للقوات المسلحة – جدة",
    "rawLegacyName": "King Fahd Armed Forces Hospital",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah – Saudi Arabia",
    "products": [
      "SL1",
      "CR"
    ],
    "rawLegacyProducts": "SLl / CR",
    "applicationsEn": [
      "Pressure Boosting",
      "Drainage / Sewage"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "التصريف / الصرف الصحي"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "drainage-sewage"
    ],
    "rawLegacyApplication": "Pressure boosting,& Drainage / Sewage",
    "image": "/images/projects/21.jpg",
    "imageWidth": 1003,
    "imageHeight": 369,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/21.jpg",
        "width": 1003,
        "height": 369,
        "altEn": "King Fahd Armed Forces Hospital",
        "altAr": "مستشفى الملك فهد للقوات المسلحة – جدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/21.jpg",
    "featured": false,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Normalized legacy product code 'SLl' -> 'SL1'.",
    "auditNoteAr": "تم تصحيح رمز المضخة 'SLl' إلى 'SL1'.",
    "sectorCategory": "healthcare",
    "workScopes": [
      "pumps",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Defense — King Fahd Armed Forces Hospital",
    "clientAr": "وزارة الدفاع – مستشفى الملك فهد للقوات المسلحة بجدة",
    "scopeEn": "SL1 and CR pressure boosting and drainage/sewage pump supplies.",
    "scopeAr": "توريد مضخات تعزيز الضغط والصرف الصحي (SL1 / CR) لمستشفى الملك فهد للقوات المسلحة بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "21"
      },
      {
        "doc": "pq-2026",
        "section": "Project References & Receiving Record",
        "pages": [
          231,
          254
        ],
        "itemNo": "21"
      }
    ]
  },
  {
    "id": "22",
    "code": "PRJ-22",
    "slug": "granada-center-riyadh",
    "legacyOrder": 22,
    "nameEn": "Granada Center",
    "nameAr": "مركز غرناطة – الرياض",
    "rawLegacyName": "Granada Center",
    "cityKey": "riyadh",
    "locationEn": "Riyadh, Saudi Arabia",
    "locationAr": "الرياض، المملكة العربية السعودية",
    "rawLegacyLocation": "Riyadh – Saudi Arabia",
    "products": [
      "Hydro 2000",
      "HS"
    ],
    "rawLegacyProducts": "Hydro 2000/ HS",
    "applicationsEn": [
      "Pressure Boosting",
      "Circulator"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "مضخات التدوير"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "circulation"
    ],
    "rawLegacyApplication": "Pressure boosting & Circulator",
    "image": "/images/projects/22.webp",
    "imageWidth": 640,
    "imageHeight": 320,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/22.webp",
        "width": 640,
        "height": 320,
        "altEn": "Granada Center",
        "altAr": "مركز غرناطة – الرياض"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/22.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "commercial",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Granada Center",
    "clientAr": "مركز غرناطة – الرياض",
    "scopeEn": "Hydro 2000 booster sets and HS circulator pumps for Granada Center in Riyadh.",
    "scopeAr": "مجموعات تعزيز الضغط (Hydro 2000) ومضخات التدوير (HS) لمركز غرناطة بالرياض.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "22"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          254
        ],
        "itemNo": "22"
      }
    ]
  },
  {
    "id": "23",
    "code": "PRJ-23",
    "slug": "saudi-german-hospital-jeddah",
    "legacyOrder": 23,
    "nameEn": "Saudi German Hospital",
    "nameAr": "المستشفى السعودي الألماني – جدة",
    "rawLegacyName": "Saudi German Hospital",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah -Saudi Arabia",
    "products": [
      "Hydro 2000",
      "NK"
    ],
    "rawLegacyProducts": "Hydro 2000/ NK",
    "applicationsEn": [
      "Air Conditioning",
      "Pressure Boosting"
    ],
    "applicationsAr": [
      "التكييف",
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "hvac",
      "pressure-boosting"
    ],
    "rawLegacyApplication": "Air Conditioning& Pressure boosting",
    "image": "/images/projects/23.webp",
    "imageWidth": 640,
    "imageHeight": 430,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/23.webp",
        "width": 640,
        "height": 430,
        "altEn": "Saudi German Hospital",
        "altAr": "المستشفى السعودي الألماني – جدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/23.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "healthcare",
    "workScopes": [
      "pumps",
      "hvac"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Saudi German Health",
    "clientAr": "المجموعة السعودية الألمانية الصحية",
    "scopeEn": "Hydro 2000 and NK pumping packages for air conditioning and pressure boosting at Saudi German Hospital Jeddah.",
    "scopeAr": "أنظمة تعزيز الضغط والتكييف بمستشفى السعودي الألماني بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "23"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          254
        ],
        "itemNo": "23"
      }
    ]
  },
  {
    "id": "24",
    "code": "PRJ-24",
    "slug": "ohod-sports-club",
    "legacyOrder": 24,
    "nameEn": "Ohod Sports Club Facilities",
    "nameAr": "مرافق نادي أحد الرياضي",
    "rawLegacyName": "Ohod Sports Club",
    "cityKey": "madinah",
    "locationEn": "Madinah, Saudi Arabia",
    "locationAr": "المدينة المنورة، المملكة العربية السعودية",
    "rawLegacyLocation": "Buraidah – Saudi Arabia",
    "products": [
      "Hydro 2000 MS",
      "AP",
      "SL1"
    ],
    "rawLegacyProducts": "Hydro 2000 MS/ AP/ SL1",
    "applicationsEn": [
      "Pressure Boosting",
      "Circulator",
      "Sewage",
      "Fire Fighting UL/FM"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "مضخات التدوير",
      "الصرف الصحي",
      "مكافحة الحريق UL/FM"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "circulation",
      "drainage-sewage",
      "fire-fighting"
    ],
    "rawLegacyApplication": "Pressure Boosting, Circulator , Swage & Fire Fighting UL/FM",
    "image": "/images/projects/24.webp",
    "imageWidth": 796,
    "imageHeight": 460,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/24.webp",
        "width": 796,
        "height": 460,
        "altEn": "Ohod Sports Club Facilities",
        "altAr": "مرافق نادي أحد الرياضي"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/24.jpg",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Company Profile (Page 13, item 24) explicitly lists 'Place: Buraidah - Saudi Arabia' and products 'Hydro 2000 MS/ AP/ SL1'. Since Ohod Sports Club is historically headquartered in Madinah, this record is preserved and flagged for explicit client sign-off.",
    "auditNoteAr": "يذكر بروفايل الشركة المعتمد (صفحة 13، بند 24) نصاً: 'المكان: بريدة - المملكة العربية السعودية' وبمضخات SL1. ونظراً لأن مقر نادي أحد هو المدينة المنورة، تم الإبقاء على السجل مع رفعه لاعتماد العميل الصريح.",
    "sectorCategory": "hospitality-sports",
    "workScopes": [
      "pumps",
      "fire-fighting",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Ohod Sports Club",
    "clientAr": "نادي أحد الرياضي",
    "scopeEn": "Hydro 2000 MS, AP, and SL1 pumping systems for pressure boosting, circulation, sewage, and UL/FM fire fighting.",
    "scopeAr": "منظومات تعزيز الضغط والتدوير والصرف الصحي ومكافحة الحريق UL/FM بمرافق نادي أحد الرياضي.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "24"
      },
      {
        "doc": "pq-2026",
        "section": "Project References",
        "pages": [
          254
        ],
        "itemNo": "24"
      }
    ]
  },
  {
    "id": "25",
    "code": "PRJ-25",
    "slug": "holiday-inn-riyadh",
    "legacyOrder": 25,
    "nameEn": "Holiday Inn",
    "nameAr": "فندق هوليداي إن – الرياض",
    "rawLegacyName": "Holiday Inn",
    "cityKey": "riyadh",
    "locationEn": "Riyadh, Saudi Arabia",
    "locationAr": "الرياض، المملكة العربية السعودية",
    "rawLegacyLocation": "Riyadh – Sacdi Arabia",
    "products": [
      "NK",
      "HS",
      "Delta Controls",
      "Hydro 2000",
      "SEV"
    ],
    "rawLegacyProducts": "NK/ HS / Delta Controls / Hydro 2000/ SEV",
    "applicationsEn": [
      "Air Conditioning",
      "Pressure Boosting",
      "Sewage"
    ],
    "applicationsAr": [
      "التكييف",
      "تعزيز الضغط",
      "الصرف الصحي"
    ],
    "applicationCategories": [
      "hvac",
      "pressure-boosting",
      "drainage-sewage"
    ],
    "rawLegacyApplication": "Air Conditioning, Pressure Boosting & Sewage",
    "image": "/images/projects/25.jpg",
    "imageWidth": 4000,
    "imageHeight": 3000,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/25.jpg",
        "width": 4000,
        "height": 3000,
        "altEn": "Holiday Inn",
        "altAr": "فندق هوليداي إن – الرياض"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/25-1.jpg",
    "featured": false,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected legacy spelling 'Sacdi Arabia' -> 'Saudi Arabia'.",
    "auditNoteAr": "تم تصحيح الخطأ المطبعي 'Sacdi Arabia' إلى 'Saudi Arabia'.",
    "sectorCategory": "hospitality-sports",
    "workScopes": [
      "pumps",
      "hvac",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Holiday Inn Hotels",
    "clientAr": "فنادق هوليداي إن",
    "scopeEn": "NK, HS, Delta Controls, Hydro 2000, and SEV pumping packages serving HVAC, pressure boosting, and sewage systems.",
    "scopeAr": "أنظمة الضخ والتحكم (NK / HS / Delta Controls / Hydro 2000 / SEV) للتكييف وتعزيز الضغط والصرف الصحي.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "25"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          254
        ],
        "itemNo": "25"
      }
    ]
  },
  {
    "id": "26",
    "code": "PRJ-26",
    "slug": "centro-salama-hotel-jeddah",
    "legacyOrder": 26,
    "nameEn": "Centro Salama Hotel",
    "nameAr": "فندق سنترو سلامة – جدة",
    "rawLegacyName": "Centro Salama Hotel",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "rawLegacyLocation": "Jeddah – Saudi Arabia",
    "products": [
      "CR",
      "SEG",
      "NK"
    ],
    "rawLegacyProducts": "CR/SEG / NK",
    "applicationsEn": [
      "Pressure Boosting",
      "Drainage / Sewage",
      "Circulation",
      "Fire Fighting"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "التصريف / الصرف الصحي",
      "التدوير",
      "مكافحة الحريق"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "drainage-sewage",
      "circulation",
      "fire-fighting"
    ],
    "rawLegacyApplication": "Pressure Boosting , Drainage / Sewage, Circulation & Fire Fighting",
    "image": "/images/projects/26.jpg",
    "imageWidth": 1024,
    "imageHeight": 682,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/26.jpg",
        "width": 1024,
        "height": 682,
        "altEn": "Centro Salama Hotel",
        "altAr": "فندق سنترو سلامة – جدة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/26.jpg",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "hospitality-sports",
    "workScopes": [
      "pumps",
      "fire-fighting",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Centro Salama by Rotana",
    "clientAr": "فندق سنترو سلامة",
    "scopeEn": "CR, SEG, and NK pumps covering pressure boosting, drainage/sewage, circulation, and fire fighting in Jeddah.",
    "scopeAr": "مضخات تعزيز الضغط والتصريف والتدوير ومكافحة الحريق لفندق سنترو سلامة بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "26"
      },
      {
        "doc": "pq-2026",
        "section": "Project References",
        "pages": [
          254
        ],
        "itemNo": "26"
      }
    ]
  },
  {
    "id": "27",
    "code": "PRJ-27",
    "slug": "rehabilitation-of-jazan-general-hospital",
    "legacyOrder": 27,
    "nameEn": "Rehabilitation of Jazan General Hospital",
    "nameAr": "تأهيل مستشفى جازان العام",
    "rawLegacyName": "Rehibitation Of Jezan General Hospital",
    "cityKey": "jazan",
    "locationEn": "Jazan, Saudi Arabia",
    "locationAr": "جازان، المملكة العربية السعودية",
    "rawLegacyLocation": "Jezan – Saudi Arabia",
    "products": [
      "Hydro 2000",
      "AP"
    ],
    "rawLegacyProducts": "Hydo 2000/ AP",
    "applicationsEn": [
      "Pressure Boosting",
      "Drainage / Sewage"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "التصريف / الصرف الصحي"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "drainage-sewage"
    ],
    "rawLegacyApplication": "Pressure Boosting & Drainage / Sewage",
    "image": "/images/projects/27.jpg",
    "imageWidth": 1200,
    "imageHeight": 700,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/27.jpg",
        "width": 1200,
        "height": 700,
        "altEn": "Rehabilitation of Jazan General Hospital",
        "altAr": "تأهيل مستشفى جازان العام"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/27-1024x597.jpg",
    "featured": true,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected legacy spelling 'Rehibitation Of Jezan' -> 'Rehabilitation of Jazan' and 'Hydo 2000' -> 'Hydro 2000'.",
    "auditNoteAr": "تم تصحيح الأخطاء المطبعية في العنوان والمدينة واسم المنتج من الموقع القديم.",
    "sectorCategory": "healthcare",
    "workScopes": [
      "pumps",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Health — Jazan",
    "clientAr": "وزارة الصحة – جازان",
    "scopeEn": "Hydro 2000 and AP pressure boosting and drainage/sewage systems for Jazan General Hospital rehabilitation.",
    "scopeAr": "أنظمة تعزيز الضغط والتصريف بمشروع تأهيل مستشفى جازان العام.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "27"
      },
      {
        "doc": "pq-2026",
        "section": "Corporate Presentation & Project References",
        "pages": [
          16,
          254
        ],
        "itemNo": "27"
      }
    ]
  },
  {
    "id": "28",
    "code": "PRJ-28",
    "slug": "alnoor-mall-madinah",
    "legacyOrder": 28,
    "nameEn": "Alnoor Mall",
    "nameAr": "النور مول – المدينة المنورة",
    "rawLegacyName": "Alnoor Mall",
    "cityKey": "madinah",
    "locationEn": "Madinah, Saudi Arabia",
    "locationAr": "المدينة المنورة، المملكة العربية السعودية",
    "rawLegacyLocation": "Madinah – Saudi Arabia",
    "products": [
      "NK",
      "TP",
      "Hydro Boosters (1000 & 2000)"
    ],
    "rawLegacyProducts": "NK / TP / Hydro Bossters ( 1000 & 2000)",
    "applicationsEn": [
      "Fire Fighting",
      "Pressure Boosting",
      "Air Conditioning"
    ],
    "applicationsAr": [
      "مكافحة الحريق",
      "تعزيز الضغط",
      "التكييف"
    ],
    "applicationCategories": [
      "fire-fighting",
      "pressure-boosting",
      "hvac"
    ],
    "rawLegacyApplication": "Fire Fighting, Pressure Boosting & Air Conditioning",
    "image": "/images/projects/28.jpg",
    "imageWidth": 1500,
    "imageHeight": 740,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/28.jpg",
        "width": 1500,
        "height": 740,
        "altEn": "Alnoor Mall",
        "altAr": "النور مول – المدينة المنورة"
      }
    ],
    "sourceUrl": "https://park.com.sa/projects/",
    "sourceImageUrl": "https://park.com.sa/wp-content/uploads/2021/11/28-1024x505.jpg",
    "featured": true,
    "auditStatus": "typo-corrected",
    "auditNoteEn": "Corrected legacy spelling 'Hydro Bossters' -> 'Hydro Boosters'.",
    "auditNoteAr": "تم تصحيح الخطأ المطبعي 'Hydro Bossters' إلى 'Hydro Boosters'.",
    "sectorCategory": "commercial",
    "workScopes": [
      "pumps",
      "hvac",
      "fire-fighting"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Al Noor Mall",
    "clientAr": "النور مول",
    "scopeEn": "NK, TP, and Hydro Boosters (1000 & 2000) supporting fire fighting, pressure boosting, and air conditioning in Madinah.",
    "scopeAr": "مضخات مكافحة الحريق وتعزيز الضغط والتكييف بمجمع النور مول بالمدينة المنورة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "legacy-web",
        "section": "Approved Reference Projects",
        "pages": [
          12,
          13
        ],
        "itemNo": "28"
      },
      {
        "doc": "pq-2026",
        "section": "Project References",
        "pages": [
          254
        ],
        "itemNo": "28"
      }
    ]
  },
  {
    "id": "29",
    "code": "PRJ-29",
    "slug": "dar-al-zaytoon-olive-oil-factory-kaec",
    "legacyOrder": 29,
    "nameEn": "Dar Al Zaytoon Arab Olive Oil Factory — KAEC",
    "nameAr": "مصنع دار الزيتون العربية لزيت الزيتون – مدينة الملك عبدالله الاقتصادية",
    "cityKey": "kaec",
    "locationEn": "King Abdullah Economic City (Rabigh), Saudi Arabia",
    "locationAr": "مدينة الملك عبدالله الاقتصادية – رابغ، المملكة العربية السعودية",
    "products": [
      "Structural Steel",
      "HVAC Ducting",
      "Clarke Diesel Fire Pump Skid"
    ],
    "applicationsEn": [
      "General Construction & Civil Works",
      "Industrial Factory",
      "HVAC & MEP",
      "Fire Fighting UL/FM"
    ],
    "applicationsAr": [
      "المقاولات الإنشائية والمدنية",
      "المنشآت الصناعية",
      "أعمال التكييف والإلكتروميكانيك",
      "أنظمة مكافحة الحريق"
    ],
    "applicationCategories": [
      "hvac",
      "fire-fighting"
    ],
    "image": "/images/projects/pq2026/olive-factory-01-steel-structure.webp",
    "imageWidth": 2171,
    "imageHeight": 724,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/pq2026/olive-factory-01-steel-structure.webp",
        "width": 2171,
        "height": 724,
        "altEn": "Dar Al Zaytoon Arab Olive Oil Factory — KAEC — Site Photo 1",
        "altAr": "مصنع دار الزيتون العربية لزيت الزيتون – مدينة الملك عبدالله الاقتصادية — صورة ميدانية 1",
        "pdfPage": 268
      },
      {
        "src": "/images/projects/pq2026/olive-factory-02-interior-hvac.jpg",
        "width": 1377,
        "height": 485,
        "altEn": "Dar Al Zaytoon Arab Olive Oil Factory — KAEC — Site Photo 2",
        "altAr": "مصنع دار الزيتون العربية لزيت الزيتون – مدينة الملك عبدالله الاقتصادية — صورة ميدانية 2",
        "pdfPage": 268
      },
      {
        "src": "/images/projects/pq2026/olive-factory-03-foundations.jpg",
        "width": 1377,
        "height": 437,
        "altEn": "Dar Al Zaytoon Arab Olive Oil Factory — KAEC — Site Photo 3",
        "altAr": "مصنع دار الزيتون العربية لزيت الزيتون – مدينة الملك عبدالله الاقتصادية — صورة ميدانية 3",
        "pdfPage": 269
      },
      {
        "src": "/images/projects/pq2026/olive-factory-04-facade-completed.jpg",
        "width": 1092,
        "height": 508,
        "altEn": "Dar Al Zaytoon Arab Olive Oil Factory — KAEC — Site Photo 4",
        "altAr": "مصنع دار الزيتون العربية لزيت الزيتون – مدينة الملك عبدالله الاقتصادية — صورة ميدانية 4",
        "pdfPage": 269
      },
      {
        "src": "/images/projects/pq2026/olive-factory-05-asphalt-yard.webp",
        "width": 665,
        "height": 461,
        "altEn": "Dar Al Zaytoon Arab Olive Oil Factory — KAEC — Site Photo 5",
        "altAr": "مصنع دار الزيتون العربية لزيت الزيتون – مدينة الملك عبدالله الاقتصادية — صورة ميدانية 5",
        "pdfPage": 270
      },
      {
        "src": "/images/projects/pq2026/olive-factory-06-fire-pump-skid.webp",
        "width": 444,
        "height": 456,
        "altEn": "Dar Al Zaytoon Arab Olive Oil Factory — KAEC — Site Photo 6",
        "altAr": "مصنع دار الزيتون العربية لزيت الزيتون – مدينة الملك عبدالله الاقتصادية — صورة ميدانية 6",
        "pdfPage": 270
      },
      {
        "src": "/images/projects/pq2026/olive-factory-07-conduits-mep.webp",
        "width": 523,
        "height": 404,
        "altEn": "Dar Al Zaytoon Arab Olive Oil Factory — KAEC — Site Photo 7",
        "altAr": "مصنع دار الزيتون العربية لزيت الزيتون – مدينة الملك عبدالله الاقتصادية — صورة ميدانية 7",
        "pdfPage": 257
      },
      {
        "src": "/images/projects/pq2026/olive-factory-08-insulated-piping.webp",
        "width": 523,
        "height": 404,
        "altEn": "Dar Al Zaytoon Arab Olive Oil Factory — KAEC — Site Photo 8",
        "altAr": "مصنع دار الزيتون العربية لزيت الزيتون – مدينة الملك عبدالله الاقتصادية — صورة ميدانية 8",
        "pdfPage": 257
      }
    ],
    "sourceUrl": "https://park.com.sa",
    "featured": true,
    "auditStatus": "verified",
    "sectorCategory": "industrial",
    "workScopes": [
      "civil-construction",
      "industrial-works",
      "mep",
      "fire-fighting"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Dar Al Zaytoon Arabia Co. Ltd.",
    "clientAr": "شركة دار الزيتون العربية المحدودة",
    "consultantEn": "Talal Yahya Ashqan Consulting",
    "consultantAr": "طلال يحيى عشقان للاستشارات",
    "scopeEn": "Turnkey factory civil and structural steel execution (foundations, waterproofing, pre-engineered steel frame, exterior facade, perimeter wall, asphalt yard paving) combined with HVAC ductwork, process storage tanks installation, and certified diesel fire-fighting pump station.",
    "scopeAr": "تنفيذ الأعمال الإنشائية والمدنية والمعدنية للمصنع (الأساسات، العزل، الهيكل المعدني، الواجهات والسور وأعمال السفلتة) إلى جانب أعمال التكييف والتهوية، وتركيب خزانات الإنتاج، ومحطة مضخات مكافحة الحريق المعتمدة.",
    "executionPeriod": "2016",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Last Three Years List (#1) & Project Album",
        "pages": [
          252,
          257,
          268,
          269,
          270
        ],
        "itemNo": "3Y-01"
      }
    ]
  },
  {
    "id": "30",
    "code": "PRJ-30",
    "slug": "saudi-gelatin-capsules-factory-makkah",
    "legacyOrder": 30,
    "nameEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works",
    "nameAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة",
    "cityKey": "makkah",
    "locationEn": "Al-Shara'i, Makkah, Saudi Arabia",
    "locationAr": "الشرائع – مكة المكرمة، المملكة العربية السعودية",
    "products": [
      "Air-Cooled Chillers",
      "Zamil AHUs",
      "Chilled-Water Pumps",
      "Donaldson Dust Collectors"
    ],
    "applicationsEn": [
      "Industrial MEP",
      "HVAC & Chilled Water",
      "Plumbing & Fire Fighting",
      "Electrical & Low Current"
    ],
    "applicationsAr": [
      "الإلكتروميكانيك الصناعي",
      "التكييف والمياه المبردة",
      "السباكة ومكافحة الحريق",
      "الكهرباء والتيار الخفيف"
    ],
    "applicationCategories": [
      "hvac",
      "fire-fighting"
    ],
    "image": "/images/projects/pq2026/saudi-gelatin-01-hvac-plumbing.webp",
    "imageWidth": 1880,
    "imageHeight": 837,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/pq2026/saudi-gelatin-01-hvac-plumbing.webp",
        "width": 1880,
        "height": 837,
        "altEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works — Site Photo 1",
        "altAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة — صورة ميدانية 1",
        "pdfPage": 256
      },
      {
        "src": "/images/projects/pq2026/saudi-gelatin-02-ductwork.jpg",
        "width": 1017,
        "height": 455,
        "altEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works — Site Photo 2",
        "altAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة — صورة ميدانية 2",
        "pdfPage": 256
      },
      {
        "src": "/images/projects/pq2026/saudi-gelatin-03-ahu-platform.webp",
        "width": 518,
        "height": 675,
        "altEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works — Site Photo 3",
        "altAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة — صورة ميدانية 3",
        "pdfPage": 271
      },
      {
        "src": "/images/projects/pq2026/saudi-gelatin-04-exterior-duct.jpg",
        "width": 835,
        "height": 675,
        "altEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works — Site Photo 4",
        "altAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة — صورة ميدانية 4",
        "pdfPage": 271
      },
      {
        "src": "/images/projects/pq2026/saudi-gelatin-05-chilled-pumps.jpg",
        "width": 946,
        "height": 618,
        "altEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works — Site Photo 5",
        "altAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة — صورة ميدانية 5",
        "pdfPage": 271
      },
      {
        "src": "/images/projects/pq2026/saudi-gelatin-06-chillers-header.webp",
        "width": 441,
        "height": 722,
        "altEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works — Site Photo 6",
        "altAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة — صورة ميدانية 6",
        "pdfPage": 272
      },
      {
        "src": "/images/projects/pq2026/saudi-gelatin-07-dust-collector.webp",
        "width": 470,
        "height": 722,
        "altEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works — Site Photo 7",
        "altAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة — صورة ميدانية 7",
        "pdfPage": 272
      },
      {
        "src": "/images/projects/pq2026/saudi-gelatin-08-ahu-stair-platform.jpg",
        "width": 1377,
        "height": 642,
        "altEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works — Site Photo 8",
        "altAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة — صورة ميدانية 8",
        "pdfPage": 273
      },
      {
        "src": "/images/projects/pq2026/saudi-gelatin-09-air-cooled-chillers.jpg",
        "width": 1028,
        "height": 511,
        "altEn": "Saudi Gelatin & Capsules Factory — Al-Makkah Electromechanical Works — Site Photo 9",
        "altAr": "المصنع السعودي للجيلاتين والكبسولات – الأعمال الكهروميكانيكية بمكة المكرمة — صورة ميدانية 9",
        "pdfPage": 273
      }
    ],
    "sourceUrl": "https://park.com.sa",
    "featured": true,
    "auditStatus": "verified",
    "sectorCategory": "industrial",
    "workScopes": [
      "mep",
      "industrial-works",
      "hvac",
      "fire-fighting"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": false,
    "clientEn": "Saudi Gelatin and Capsules Co.",
    "clientAr": "الشركة السعودية للجيلاتين والكبسولات",
    "consultantEn": "Islamic Development Bank",
    "consultantAr": "البنك الإسلامي للتنمية",
    "scopeEn": "Full industrial electromechanical package encompassing outdoor air-cooled chillers, chilled-water pumping manifolds, elevated Zamil air handling units on structural steel platforms, insulated production-line HVAC ductwork, dust collection systems, electrical, low-current, plumbing, and fire-fighting networks.",
    "scopeAr": "تنفيذ حزمة الأعمال الكهروميكانيكية المتكاملة للمصنع وتشمل محطات التبريد (الشيلرات)، ومضخات المياه المبردة، ووحدات مناولة الهواء على منصات معدنية، وشبكات دكت التكييف المعزولة لخطوط الإنتاج، وأنظمة سحب الغبار، وأعمال الكهرباء والتيار الخفيف والسباكة ومكافحة الحريق.",
    "executionPeriod": "2018–2020",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Last Three Years (#4), Completions & Project Album",
        "pages": [
          216,
          234,
          252,
          256,
          271,
          272,
          273
        ],
        "itemNo": "3Y-04"
      }
    ]
  },
  {
    "id": "31",
    "code": "PRJ-31",
    "slug": "umm-al-qura-university-water-pumping-station-makkah",
    "legacyOrder": 31,
    "nameEn": "Umm Al-Qura University — Al-Abidiya Water Pumping Station Rehabilitation",
    "nameAr": "جامعة أم القرى – مشروع إعادة تأهيل والأعمال الكهروميكانيكية لمحطة مياه العابدية",
    "cityKey": "makkah",
    "locationEn": "Al-Abidiya University City, Makkah, Saudi Arabia",
    "locationAr": "المدينة الجامعية بالعابدية – مكة المكرمة، المملكة العربية السعودية",
    "products": [
      "Horizontal Pumping Sets",
      "CR Multistage Booster Skid",
      "SCADA/HMI Panel",
      "Cummins Generator & Switchgear"
    ],
    "applicationsEn": [
      "Water Pumping Stations",
      "Electromechanical Works",
      "SCADA Controls",
      "Pressure Boosting"
    ],
    "applicationsAr": [
      "محطات ضخ المياه",
      "الأعمال الكهروميكانيكية",
      "أنظمة التحكم والمراقبة SCADA",
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "water-transfer",
      "pressure-boosting"
    ],
    "image": "/images/projects/pq2026/uqu-water-01-valves-header.webp",
    "imageWidth": 523,
    "imageHeight": 400,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/pq2026/uqu-water-01-valves-header.webp",
        "width": 523,
        "height": 400,
        "altEn": "Umm Al-Qura University — Al-Abidiya Water Pumping Station Rehabilitation — Site Photo 1",
        "altAr": "جامعة أم القرى – مشروع إعادة تأهيل والأعمال الكهروميكانيكية لمحطة مياه العابدية — صورة ميدانية 1",
        "pdfPage": 267
      },
      {
        "src": "/images/projects/pq2026/uqu-water-02-generator-room.webp",
        "width": 513,
        "height": 400,
        "altEn": "Umm Al-Qura University — Al-Abidiya Water Pumping Station Rehabilitation — Site Photo 2",
        "altAr": "جامعة أم القرى – مشروع إعادة تأهيل والأعمال الكهروميكانيكية لمحطة مياه العابدية — صورة ميدانية 2",
        "pdfPage": 267
      },
      {
        "src": "/images/projects/pq2026/uqu-water-03-scada-hmi.webp",
        "width": 518,
        "height": 400,
        "altEn": "Umm Al-Qura University — Al-Abidiya Water Pumping Station Rehabilitation — Site Photo 3",
        "altAr": "جامعة أم القرى – مشروع إعادة تأهيل والأعمال الكهروميكانيكية لمحطة مياه العابدية — صورة ميدانية 3",
        "pdfPage": 267
      },
      {
        "src": "/images/projects/pq2026/uqu-water-04-switchgear.webp",
        "width": 513,
        "height": 400,
        "altEn": "Umm Al-Qura University — Al-Abidiya Water Pumping Station Rehabilitation — Site Photo 4",
        "altAr": "جامعة أم القرى – مشروع إعادة تأهيل والأعمال الكهروميكانيكية لمحطة مياه العابدية — صورة ميدانية 4",
        "pdfPage": 267
      },
      {
        "src": "/images/projects/pq2026/uqu-water-05-discharge-header.jpg",
        "width": 1157,
        "height": 665,
        "altEn": "Umm Al-Qura University — Al-Abidiya Water Pumping Station Rehabilitation — Site Photo 5",
        "altAr": "جامعة أم القرى – مشروع إعادة تأهيل والأعمال الكهروميكانيكية لمحطة مياه العابدية — صورة ميدانية 5",
        "pdfPage": 277
      },
      {
        "src": "/images/projects/pq2026/uqu-water-06-pumps-valves.webp",
        "width": 1010,
        "height": 599,
        "altEn": "Umm Al-Qura University — Al-Abidiya Water Pumping Station Rehabilitation — Site Photo 6",
        "altAr": "جامعة أم القرى – مشروع إعادة تأهيل والأعمال الكهروميكانيكية لمحطة مياه العابدية — صورة ميدانية 6",
        "pdfPage": 278
      },
      {
        "src": "/images/projects/pq2026/uqu-water-07-cr-booster-skid.jpg",
        "width": 1111,
        "height": 661,
        "altEn": "Umm Al-Qura University — Al-Abidiya Water Pumping Station Rehabilitation — Site Photo 7",
        "altAr": "جامعة أم القرى – مشروع إعادة تأهيل والأعمال الكهروميكانيكية لمحطة مياه العابدية — صورة ميدانية 7",
        "pdfPage": 278
      }
    ],
    "sourceUrl": "https://park.com.sa",
    "featured": true,
    "auditStatus": "verified",
    "auditNoteEn": "Initial and final handover certificates (pages 243–245) explicitly credit 'Park United for General Contracting & Electromechanical'.",
    "auditNoteAr": "محاضر الاستلام النهائي (ص 243–245) موثقة باسم شركة بارك المتحدة للمقاولات العامة والإلكتروميكانيك.",
    "sectorCategory": "education",
    "workScopes": [
      "pumping-stations",
      "mep",
      "pumps"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Umm Al-Qura University (Projects Directorate)",
    "clientAr": "جامعة أم القرى – إدارة المشاريع",
    "consultantEn": "Umm Al-Qura University Projects Management",
    "consultantAr": "إدارة المشاريع – جامعة أم القرى",
    "scopeEn": "Main contractor electromechanical rehabilitation and upgrading of the Al-Abidiya central water pumping station: large-diameter ductile iron header piping, gate valves and strainers, horizontal and vertical multistage booster skids, diesel standby generator, electrical switchgear, and SCADA/HMI monitoring.",
    "scopeAr": "تنفيذ وإعادة تأهيل محطة ضخ المياه الرئيسية بالمدينة الجامعية بالعابدية كمقاول رئيسي للأعمال الكهروميكانيكية: الخطوط الرئيسية والمحابس، ومضخات الضخ الأفقي ومجموعات تعزيز الضغط الرأسية، والمولد الاحتياطي ولوحات التوزيع الكهربائية ونظام المراقبة والتحكم SCADA/HMI.",
    "executionPeriod": "2019–2021",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Gov Completed (#15), Last 3Y (#5), Completions & Album",
        "pages": [
          219,
          220,
          221,
          237,
          238,
          239,
          243,
          244,
          245,
          249,
          252,
          267,
          277,
          278
        ],
        "itemNo": "Gov-15 / 3Y-05"
      }
    ]
  },
  {
    "id": "32",
    "code": "PRJ-32",
    "slug": "king-abdulaziz-military-city-tabuk-hvac-boilers",
    "legacyOrder": 32,
    "nameEn": "King Abdulaziz Military City Tabuk — Central Heating Boilers, Heat Exchangers & Chiller Pumps",
    "nameAr": "مدينة الملك عبدالعزيز العسكرية بتبوك – الغلايات المركزية والمبادلات الحرارية ومضخات الشيلر",
    "cityKey": "tabuk",
    "locationEn": "Tabuk Military City, Saudi Arabia",
    "locationAr": "المدينة العسكرية – تبوك، المملكة العربية السعودية",
    "products": [
      "IVAR Central Heating Boilers",
      "Heat Exchangers",
      "Air-Cooled Chillers",
      "Chiller Circulation Pumps"
    ],
    "applicationsEn": [
      "District Heating & Boilers",
      "HVAC & Chiller Plants",
      "MEP Electrical & Piping"
    ],
    "applicationsAr": [
      "غلايات التدفئة المركزية",
      "محطات التبريد والتكييف",
      "الأعمال الكهربائية والميكانيكية"
    ],
    "applicationCategories": [
      "hvac",
      "circulation",
      "pumps"
    ],
    "image": "/images/projects/pq2026/tabuk-military-01-pump-room.webp",
    "imageWidth": 575,
    "imageHeight": 496,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/pq2026/tabuk-military-01-pump-room.webp",
        "width": 575,
        "height": 496,
        "altEn": "King Abdulaziz Military City Tabuk — Central Heating Boilers, Heat Exchangers & Chiller Pumps — Site Photo 1",
        "altAr": "مدينة الملك عبدالعزيز العسكرية بتبوك – الغلايات المركزية والمبادلات الحرارية ومضخات الشيلر — صورة ميدانية 1",
        "pdfPage": 260
      },
      {
        "src": "/images/projects/pq2026/tabuk-military-02-calorifier-vessel.jpg",
        "width": 1093,
        "height": 1182,
        "altEn": "King Abdulaziz Military City Tabuk — Central Heating Boilers, Heat Exchangers & Chiller Pumps — Site Photo 2",
        "altAr": "مدينة الملك عبدالعزيز العسكرية بتبوك – الغلايات المركزية والمبادلات الحرارية ومضخات الشيلر — صورة ميدانية 2",
        "pdfPage": 261
      },
      {
        "src": "/images/projects/pq2026/tabuk-military-03-ivar-boiler.jpg",
        "width": 955,
        "height": 1175,
        "altEn": "King Abdulaziz Military City Tabuk — Central Heating Boilers, Heat Exchangers & Chiller Pumps — Site Photo 3",
        "altAr": "مدينة الملك عبدالعزيز العسكرية بتبوك – الغلايات المركزية والمبادلات الحرارية ومضخات الشيلر — صورة ميدانية 3",
        "pdfPage": 261
      },
      {
        "src": "/images/projects/pq2026/tabuk-military-04-chiller-piping.webp",
        "width": 668,
        "height": 447,
        "altEn": "King Abdulaziz Military City Tabuk — Central Heating Boilers, Heat Exchangers & Chiller Pumps — Site Photo 4",
        "altAr": "مدينة الملك عبدالعزيز العسكرية بتبوك – الغلايات المركزية والمبادلات الحرارية ومضخات الشيلر — صورة ميدانية 4",
        "pdfPage": 274
      },
      {
        "src": "/images/projects/pq2026/tabuk-military-05-expansion-vessels.webp",
        "width": 690,
        "height": 447,
        "altEn": "King Abdulaziz Military City Tabuk — Central Heating Boilers, Heat Exchangers & Chiller Pumps — Site Photo 5",
        "altAr": "مدينة الملك عبدالعزيز العسكرية بتبوك – الغلايات المركزية والمبادلات الحرارية ومضخات الشيلر — صورة ميدانية 5",
        "pdfPage": 274
      },
      {
        "src": "/images/projects/pq2026/tabuk-military-06-twin-pumps.webp",
        "width": 661,
        "height": 870,
        "altEn": "King Abdulaziz Military City Tabuk — Central Heating Boilers, Heat Exchangers & Chiller Pumps — Site Photo 6",
        "altAr": "مدينة الملك عبدالعزيز العسكرية بتبوك – الغلايات المركزية والمبادلات الحرارية ومضخات الشيلر — صورة ميدانية 6",
        "pdfPage": 275
      },
      {
        "src": "/images/projects/pq2026/tabuk-military-07-pump-battery.jpg",
        "width": 1193,
        "height": 984,
        "altEn": "King Abdulaziz Military City Tabuk — Central Heating Boilers, Heat Exchangers & Chiller Pumps — Site Photo 7",
        "altAr": "مدينة الملك عبدالعزيز العسكرية بتبوك – الغلايات المركزية والمبادلات الحرارية ومضخات الشيلر — صورة ميدانية 7",
        "pdfPage": 276
      }
    ],
    "sourceUrl": "https://park.com.sa",
    "featured": true,
    "auditStatus": "verified",
    "auditNoteEn": "Note: PQ-2026 also lists a separate 'On-Going' boiler supply & installation entry for KAMC Tabuk on page 251 (#01), tracked independently under PRJ-67 pending current status confirmation.",
    "auditNoteAr": "ملاحظة: يرد في جدول المشاريع الجارية (ص251 بند 01) عقد منفصل لتوريد وتركيب الغلايات بمدينة الملك عبدالعزيز العسكرية بتبوك وهو مسجل بشكل مستقل للمتابعة (PRJ-67).",
    "sectorCategory": "defense-security",
    "workScopes": [
      "mep",
      "pumps"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Defense — Royal Saudi Land Forces (Northwestern Region O&M)",
    "clientAr": "وزارة الدفاع – القوات البرية (إدارة التشغيل والصيانة بالمنطقة الشمالية الغربية)",
    "consultantEn": "Military City Engineering Directorate",
    "consultantAr": "الإدارة الهندسية – المدينة العسكرية بتبوك",
    "scopeEn": "Completed electrical works, regional plant central heating diesel boilers (Stations 5, 6, 7 & 8), heat exchanger replacements, aluminum-clad insulated chilled/hot-water piping networks, expansion vessels, and twin chiller circulation pumps across Tabuk Military City.",
    "scopeAr": "تنفيذ الأعمال الكهربائية، وتوريد وتركيب وتشغيل غلايات المياه الحارة والمبادلات الحرارية بالمحطات الإقليمية (5-6-7-8)، ومضخات الشيلر، وشبكات الأنابيب المعزولة المغلفة بالألمنيوم وأوعية التمدد بالمدينة العسكرية بتبوك.",
    "executionPeriod": "2019–2023",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Gov Completed (#22), Last 3Y (#8,#9), Completion & Album",
        "pages": [
          215,
          249,
          252,
          260,
          261,
          262,
          274,
          275,
          276
        ],
        "itemNo": "Gov-22 / 3Y-08,09"
      }
    ]
  },
  {
    "id": "33",
    "code": "PRJ-33",
    "slug": "national-guard-western-region-facilities-simulators",
    "legacyOrder": 33,
    "nameEn": "Ministry of National Guard — Western Region Warehouses & Training Simulator Buildings",
    "nameAr": "وزارة الحرس الوطني – استكمال مباني ومستودعات ومشبهات تدريب بالقطاع الغربي",
    "cityKey": "makkah",
    "locationEn": "Makkah, Jeddah, Taif, Madinah & Yanbu",
    "locationAr": "مكة المكرمة، جدة، الطائف، المدينة المنورة، وينبع",
    "products": [
      "Reinforced Concrete Structures",
      "Civil Foundations & Excavation",
      "Site Utilities"
    ],
    "applicationsEn": [
      "General Contracting & Civil Construction",
      "Defense & Training Facilities"
    ],
    "applicationsAr": [
      "المقاولات العامة والإنشاءات المدنية",
      "المباني والمرافق التدريبية والعسكرية"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "image": "/images/projects/pq2026/national-guard-01-formwork-pour.jpg",
    "imageWidth": 722,
    "imageHeight": 1160,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/pq2026/national-guard-01-formwork-pour.jpg",
        "width": 722,
        "height": 1160,
        "altEn": "Ministry of National Guard — Western Region Warehouses & Training Simulator Buildings — Site Photo 1",
        "altAr": "وزارة الحرس الوطني – استكمال مباني ومستودعات ومشبهات تدريب بالقطاع الغربي — صورة ميدانية 1",
        "pdfPage": 259
      },
      {
        "src": "/images/projects/pq2026/national-guard-02-rebar-slab.jpg",
        "width": 551,
        "height": 1160,
        "altEn": "Ministry of National Guard — Western Region Warehouses & Training Simulator Buildings — Site Photo 2",
        "altAr": "وزارة الحرس الوطني – استكمال مباني ومستودعات ومشبهات تدريب بالقطاع الغربي — صورة ميدانية 2",
        "pdfPage": 259
      },
      {
        "src": "/images/projects/pq2026/national-guard-03-excavation.jpg",
        "width": 808,
        "height": 1160,
        "altEn": "Ministry of National Guard — Western Region Warehouses & Training Simulator Buildings — Site Photo 3",
        "altAr": "وزارة الحرس الوطني – استكمال مباني ومستودعات ومشبهات تدريب بالقطاع الغربي — صورة ميدانية 3",
        "pdfPage": 259
      }
    ],
    "sourceUrl": "https://park.com.sa",
    "featured": true,
    "auditStatus": "needs-review",
    "auditNoteEn": "Cross-document location note: Portfolio p.258 caption states 'Jeddah, Madinah, Makkah, Taif', Gov Completed p.250 #37 states 'Jeddah, Taif, Yanbu, Madinah', while Last 3Y p.252 #10 & Completion Cert p.246 cover all five Western Region cities (Makkah, Jeddah, Taif, Madinah, Yanbu).",
    "auditNoteAr": "توحيد المواقع عبر السجلات: ذكرت صفحة الألبوم (ص258) جدة والمدينة ومكة والطائف، وذكر جدول الحكومة المنجزة (ص250) جدة والطائف وينبع والمدينة، فيما شمل محضر الاستلام (ص246) وجدول الثلاث سنوات (ص252) المدن الخمس بالقطاع الغربي.",
    "sectorCategory": "defense-security",
    "workScopes": [
      "civil-construction"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of National Guard — Western Sector Projects Directorate",
    "clientAr": "وزارة الحرس الوطني – القطاع الغربي (إدارة المشاريع)",
    "consultantEn": "National Guard Projects Management",
    "consultantAr": "إدارة المشاريع بالحرس الوطني",
    "scopeEn": "Completion of warehouses and training simulator buildings across Western Sector National Guard units, including site excavation, double-layer slab rebar, reinforced concrete wall/column formwork, and structural civil works.",
    "scopeAr": "استكمال إنشاء مباني مشبهات التدريب والمستودعات بوحدات الحرس الوطني بالقطاع الغربي، شاملًا أعمال الحفر والتأسيس، وحديد التسليح، والشدات الخشبية والخرسانة المسلحة والإنشاءات المدنية.",
    "executionPeriod": "1443H (2022)",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Gov Completed (#37), Last 3Y (#10), Completion & Album",
        "pages": [
          246,
          250,
          252,
          258,
          259
        ],
        "itemNo": "Gov-37 / 3Y-10"
      }
    ]
  },
  {
    "id": "34",
    "code": "PRJ-34",
    "slug": "land-forces-taif-electromechanical-heating-works",
    "legacyOrder": 34,
    "nameEn": "Royal Saudi Land Forces Taif — Electromechanical Heating Plant Works",
    "nameAr": "القوات البرية بالطائف – مشروع تنفيذ الأعمال الكهروميكانيكية وأعمال التدفئة",
    "cityKey": "taif",
    "locationEn": "Taif, Saudi Arabia",
    "locationAr": "الطائف، المملكة العربية السعودية",
    "products": [
      "Central Heating Boilers",
      "Circulation Pumps",
      "Aluminum-Clad Insulated Piping"
    ],
    "applicationsEn": [
      "Electromechanical MEP Works",
      "Central Heating Plant"
    ],
    "applicationsAr": [
      "الأعمال الكهروميكانيكية",
      "محطات التدفئة والغلايات المركزية"
    ],
    "applicationCategories": [
      "hvac",
      "circulation"
    ],
    "image": "/images/projects/pq2026/taif-land-forces-01-boiler-room.jpg",
    "imageWidth": 946,
    "imageHeight": 1083,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/pq2026/taif-land-forces-01-boiler-room.jpg",
        "width": 946,
        "height": 1083,
        "altEn": "Royal Saudi Land Forces Taif — Electromechanical Heating Plant Works — Site Photo 1",
        "altAr": "القوات البرية بالطائف – مشروع تنفيذ الأعمال الكهروميكانيكية وأعمال التدفئة — صورة ميدانية 1",
        "pdfPage": 264
      },
      {
        "src": "/images/projects/pq2026/taif-land-forces-02-plant-wide.jpg",
        "width": 1600,
        "height": 821,
        "altEn": "Royal Saudi Land Forces Taif — Electromechanical Heating Plant Works — Site Photo 2",
        "altAr": "القوات البرية بالطائف – مشروع تنفيذ الأعمال الكهروميكانيكية وأعمال التدفئة — صورة ميدانية 2",
        "pdfPage": 265
      }
    ],
    "sourceUrl": "https://park.com.sa",
    "featured": true,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "mep",
      "pumps"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Royal Saudi Land Forces — Taif",
    "clientAr": "القوات البرية الملكية السعودية – الطائف",
    "scopeEn": "Execution of electromechanical central heating works in Taif: boiler plant room outfitting with oil/gas-fired boiler, burner assembly, vertical insulated calorifier tank, circulation pump station, overhead insulated piping, and epoxy plant-room flooring.",
    "scopeAr": "تنفيذ الأعمال الكهروميكانيكية لأعمال التدفئة المركزية بالقوات البرية بالطائف: تجهيز غرفة الغلايات والمرجل المركزي بالحارق، وخزان المياه الساخنة المعزول، ومضخات التدوير وشبكات الأنابيب المغلفة بالألمنيوم وأرضيات الإيبوكسي.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Project Album",
        "pages": [
          263,
          264,
          265
        ],
        "itemNo": "Album-Taif"
      }
    ]
  },
  {
    "id": "35",
    "code": "PRJ-35",
    "slug": "qassim-phase-4-sewage-networks-alkhabra-pumping-station",
    "legacyOrder": 35,
    "nameEn": "Qassim Sewage Networks & Lifting Stations Phase 4 (Al-Khabra Pumping Station)",
    "nameAr": "إنشاء شبكات صرف صحي ومحطات رفع بمحافظة القصيم – مرحلة رابعة (محطة الضخ بمحافظة الخبراء)",
    "cityKey": "qassim",
    "locationEn": "Al-Khabra, Qassim Region, Saudi Arabia",
    "locationAr": "محافظة الخبراء – منطقة القصيم، المملكة العربية السعودية",
    "products": [
      "Sewage Lifting Pumps & Station Equipment"
    ],
    "applicationsEn": [
      "Sewage Networks",
      "Pumping Stations"
    ],
    "applicationsAr": [
      "شبكات الصرف الصحي",
      "محطات الرفع والضخ"
    ],
    "applicationCategories": [
      "drainage-sewage"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "government",
    "workScopes": [
      "pumping-stations",
      "drainage-sewage"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Directorate General of Water in Qassim",
    "clientAr": "المديرية العامة للمياه بالقصيم",
    "scopeEn": "Construction/execution of sewage networks and lifting pumping station in Al-Khabra Governorate (Phase 4).",
    "scopeAr": "إنشاء شبكات صرف صحي ومحطات رفع بمحافظة القصيم – مرحلة رابعة (محطة الضخ بمحافظة الخبراء).",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-01"
      }
    ]
  },
  {
    "id": "36",
    "code": "PRJ-36",
    "slug": "qassim-university-infrastructure-contract-5-pumping-station",
    "legacyOrder": 36,
    "nameEn": "Qassim University — Infrastructure Contract No. 5 Pumping Station",
    "nameAr": "إنشاء محطة ضخ – تنفيذ البنية الأساسية عقد رقم (5) بالمدينة الجامعية – جامعة القصيم",
    "cityKey": "qassim",
    "locationEn": "Qassim University City, Qassim, Saudi Arabia",
    "locationAr": "المدينة الجامعية – جامعة القصيم، القصيم",
    "products": [
      "Pumping Station Systems"
    ],
    "applicationsEn": [
      "Pumping Stations",
      "Campus Infrastructure"
    ],
    "applicationsAr": [
      "محطات الضخ",
      "البنية التحتية الجامعية"
    ],
    "applicationCategories": [
      "water-transfer",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumping-stations",
      "civil-construction"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Qassim University — General Directorate of Projects & Maintenance",
    "clientAr": "الإدارة العامة للمشاريع والصيانة – جامعة القصيم",
    "scopeEn": "Construction of a campus infrastructure pumping station (Infrastructure Package No. 5) at Qassim University.",
    "scopeAr": "إنشاء محطة ضخ – تنفيذ البنية الأساسية عقد رقم (5) بالمدينة الجامعية بجامعة القصيم.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-02"
      }
    ]
  },
  {
    "id": "37",
    "code": "PRJ-37",
    "slug": "ministry-of-transport-qassim-roads-stormwater-pumping-station",
    "legacyOrder": 37,
    "nameEn": "Ministry of Transport — Qassim Roads Stormwater Pumping Station (Group 19)",
    "nameAr": "محطة ضخ مياه الأمطار – استكمالات بعض الطرق بمنطقة القصيم (المجموعة التاسعة عشر)",
    "cityKey": "qassim",
    "locationEn": "Qassim Region, Saudi Arabia",
    "locationAr": "منطقة القصيم، المملكة العربية السعودية",
    "products": [
      "Stormwater Drainage Pumps"
    ],
    "applicationsEn": [
      "Stormwater Pumping",
      "Road Infrastructure"
    ],
    "applicationsAr": [
      "ضخ مياه الأمطار",
      "مشاريع الطرق والبنية التحتية"
    ],
    "applicationCategories": [
      "drainage-sewage"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumping-stations",
      "drainage-sewage"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Transport",
    "clientAr": "وزارة النقل",
    "scopeEn": "Stormwater pumping station package for road completion works in Qassim Region (Group 19).",
    "scopeAr": "محطة ضخ مياه الأمطار – استكمالات بعض الطرق بمنطقة القصيم (المجموعة التاسعة عشر).",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-03"
      }
    ]
  },
  {
    "id": "38",
    "code": "PRJ-38",
    "slug": "dammam-plan-1450-submersible-sewage-pumps",
    "legacyOrder": 38,
    "nameEn": "Dammam Layout Sh-D 1450 — Submersible Sewage Pumps",
    "nameAr": "مضخات صرف صحي غاطسة – تطوير مخطط رقم ش د 1450 بالدمام",
    "cityKey": "dammam-khobar",
    "locationEn": "Dammam, Eastern Province, Saudi Arabia",
    "locationAr": "الدمام – المنطقة الشرقية، المملكة العربية السعودية",
    "products": [
      "Submersible Sewage Pumps"
    ],
    "applicationsEn": [
      "Drainage & Sewage",
      "Municipal Utilities"
    ],
    "applicationsAr": [
      "الصرف الصحي والتصريف",
      "المرافق البلدية"
    ],
    "applicationCategories": [
      "drainage-sewage"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Directorate General of Water in Eastern Province",
    "clientAr": "المديرية العامة للمياه بالمنطقة الشرقية",
    "scopeEn": "Supply of submersible sewage pumps for the development of Layout No. Sh-D 1450 in Dammam.",
    "scopeAr": "توريد مضخات صرف صحي غاطسة لمشروع تطوير مخطط رقم ش د 1450 بالدمام.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-04"
      }
    ]
  },
  {
    "id": "39",
    "code": "PRJ-39",
    "slug": "nhc-mursiya-development-pumping-station",
    "legacyOrder": 39,
    "nameEn": "NHC Mursiya Layout Development — Pumping Station",
    "nameAr": "محطة ضخ – تطوير مخطط مرسية – الشركة الوطنية للإسكان",
    "cityKey": "riyadh",
    "locationEn": "Riyadh (Mursiya), Saudi Arabia",
    "locationAr": "مخطط مرسية، المملكة العربية السعودية",
    "products": [
      "Pumping Station Systems"
    ],
    "applicationsEn": [
      "Pumping Stations",
      "Housing Infrastructure"
    ],
    "applicationsAr": [
      "محطات الضخ",
      "البنية التحتية السكنية"
    ],
    "applicationCategories": [
      "water-transfer",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Source table (p.249 #05) states 'تطوير مخطط مرسية' without printing city name; Riyadh noted per known NHC Mursiya location or client sign-off.",
    "auditNoteAr": "لم يُطبع اسم المدينة في خانة الجدول (ص249 بند 05) وتم تسجيل الموقع المعروف لمخطط مرسية للمراجعة.",
    "sectorCategory": "government",
    "workScopes": [
      "pumping-stations",
      "pumps"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "National Housing Company (NHC)",
    "clientAr": "الشركة الوطنية للإسكان",
    "scopeEn": "Water pumping station package for NHC Mursiya residential layout development.",
    "scopeAr": "محطة ضخ – تطوير مخطط مرسية التابع للشركة الوطنية للإسكان.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-05"
      }
    ]
  },
  {
    "id": "40",
    "code": "PRJ-40",
    "slug": "sec-khamis-mushait-housing-power-station",
    "legacyOrder": 40,
    "nameEn": "Saudi Electricity Company — Khamis Mushait Housing Electrical Station",
    "nameAr": "محطة كهرباء – إسكان خميس مشيط – الشركة السعودية للكهرباء",
    "cityKey": "abha",
    "locationEn": "Khamis Mushait (Asir Region), Saudi Arabia",
    "locationAr": "خميس مشيط – منطقة عسير، المملكة العربية السعودية",
    "products": [
      "Electrical Station Systems"
    ],
    "applicationsEn": [
      "Power & Electrical Infrastructure"
    ],
    "applicationsAr": [
      "محطات الكهرباء والطاقة"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "mep",
      "civil-construction"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Saudi Electricity Company (SEC)",
    "clientAr": "الشركة السعودية للكهرباء",
    "scopeEn": "Electrical station works for Khamis Mushait housing development.",
    "scopeAr": "محطة كهرباء – إسكان خميس مشيط لصالح الشركة السعودية للكهرباء.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-06"
      }
    ]
  },
  {
    "id": "41",
    "code": "PRJ-41",
    "slug": "king-faisal-university-ahsa-infrastructure-phase-5-pumping",
    "legacyOrder": 41,
    "nameEn": "King Faisal University Al-Ahsa — Infrastructure Phase 5 Pumping Stations",
    "nameAr": "محطات ضخ – البنية التحتية المرحلة (5) – جامعة الملك فيصل بالأحساء",
    "cityKey": "al-ahsa",
    "locationEn": "Al-Ahsa, Eastern Province, Saudi Arabia",
    "locationAr": "الأحساء – المنطقة الشرقية، المملكة العربية السعودية",
    "products": [
      "Infrastructure Pumping Stations"
    ],
    "applicationsEn": [
      "Pumping Stations",
      "Campus Infrastructure"
    ],
    "applicationsAr": [
      "محطات الضخ",
      "البنية التحتية المرحلة (5)"
    ],
    "applicationCategories": [
      "water-transfer",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumping-stations",
      "pumps"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "King Faisal University — Al-Ahsa",
    "clientAr": "جامعة الملك فيصل بالأحساء",
    "scopeEn": "Pumping stations package for Phase 5 campus infrastructure at King Faisal University in Al-Ahsa.",
    "scopeAr": "محطات ضخ – البنية التحتية المرحلة (5) – جامعة الملك فيصل بالأحساء.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-07"
      }
    ]
  },
  {
    "id": "42",
    "code": "PRJ-42",
    "slug": "kau-obhur-new-port-facilities-fire-pumps",
    "legacyOrder": 42,
    "nameEn": "King Abdulaziz University — Obhur New Port Facilities Fire Pumps",
    "nameAr": "مضخات حريق – مرافق الميناء الجديد – أبحر (جامعة الملك عبدالعزيز)",
    "cityKey": "jeddah",
    "locationEn": "Obhur, Jeddah, Saudi Arabia",
    "locationAr": "أبحر – جدة، المملكة العربية السعودية",
    "products": [
      "Fire Fighting Pumping Systems"
    ],
    "applicationsEn": [
      "Fire Fighting (UL/FM)",
      "Marine Facilities"
    ],
    "applicationsAr": [
      "مضخات ومكافحة الحريق",
      "المرافق البحرية"
    ],
    "applicationCategories": [
      "fire-fighting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "fire-fighting",
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "King Abdulaziz University",
    "clientAr": "جامعة الملك عبدالعزيز",
    "scopeEn": "Fire fighting pump sets for the new marine port facilities in Obhur, Jeddah.",
    "scopeAr": "مضخات حريق – مرافق الميناء الجديد – أبحر لصالح جامعة الملك عبدالعزيز.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-08"
      }
    ]
  },
  {
    "id": "43",
    "code": "PRJ-43",
    "slug": "tvtc-hali-industrial-institute-water-lifting-pumps",
    "legacyOrder": 43,
    "nameEn": "TVTC — Hali Secondary Industrial Institute Supply & Lifting Pumps",
    "nameAr": "مضخات مياه التغذية ومضخات الرفع – مشروع استكمال المعهد الصناعي الثانوي بحلي",
    "cityKey": "qunfudah",
    "locationEn": "Hali (Al-Qunfudah Governorate), Saudi Arabia",
    "locationAr": "حلي (محافظة القنفذة)، المملكة العربية السعودية",
    "products": [
      "Water Supply & Lifting Pumps"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Water Supply"
    ],
    "applicationsAr": [
      "مضخات التغذية",
      "مضخات الرفع"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Technical and Vocational Training Corporation (TVTC)",
    "clientAr": "المؤسسة العامة للتدريب التقني والمهني",
    "scopeEn": "Water supply and lifting pumps for the completion project of the Secondary Industrial Institute in Hali.",
    "scopeAr": "مضخات مياه التغذية ومضخات الرفع – مشروع استكمال المعهد الصناعي الثانوي بحلي.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-09"
      }
    ]
  },
  {
    "id": "44",
    "code": "PRJ-44",
    "slug": "tvtc-asir-technical-college-trainers-housing-pumps",
    "legacyOrder": 44,
    "nameEn": "TVTC — Asir Technical College Trainers Housing Supply & Lifting Pumps",
    "nameAr": "مضخات مياه التغذية ومضخات الرفع – مشروع إنشاء إسكان المدربين بالكلية التقنية للبنين بعسير",
    "cityKey": "abha",
    "locationEn": "Asir Region, Saudi Arabia",
    "locationAr": "منطقة عسير، المملكة العربية السعودية",
    "products": [
      "Water Supply & Lifting Pumps"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Water Supply"
    ],
    "applicationsAr": [
      "مضخات التغذية",
      "مضخات الرفع"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Technical and Vocational Training Corporation (TVTC)",
    "clientAr": "المؤسسة العامة للتدريب التقني والمهني",
    "scopeEn": "Water supply and lifting pumps for the trainers housing construction project at the College of Technology for Boys in Asir.",
    "scopeAr": "مضخات مياه التغذية ومضخات الرفع – مشروع إنشاء إسكان المدربين بالكلية التقنية للبنين بعسير.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-10"
      }
    ]
  },
  {
    "id": "45",
    "code": "PRJ-45",
    "slug": "khobar-sewage-network-838-2-submersible-pumps",
    "legacyOrder": 45,
    "nameEn": "Al-Khobar Sewage Network Plan 838/2 — Submersible Sewage Pumps",
    "nameAr": "مضخات صرف صحي غاطسة – شبكة الصرف الصحي مخطط 838/2 بالخبر",
    "cityKey": "dammam-khobar",
    "locationEn": "Al-Khobar, Eastern Province, Saudi Arabia",
    "locationAr": "الخبر – المنطقة الشرقية، المملكة العربية السعودية",
    "products": [
      "Submersible Sewage Pumps"
    ],
    "applicationsEn": [
      "Drainage & Sewage",
      "Municipal Networks"
    ],
    "applicationsAr": [
      "الصرف الصحي والتصريف",
      "شبكات الصرف الصحي"
    ],
    "applicationCategories": [
      "drainage-sewage"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Directorate General of Water in Eastern Province",
    "clientAr": "المديرية العامة للمياه بالمنطقة الشرقية",
    "scopeEn": "Submersible sewage pumps supplied for the sewage network in Layout 838/2, Al-Khobar.",
    "scopeAr": "مضخات صرف صحي غاطسة – شبكة الصرف الصحي مخطط 838/2 بالخبر.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-11"
      }
    ]
  },
  {
    "id": "46",
    "code": "PRJ-46",
    "slug": "university-of-jeddah-faisaliyah-prep-year-pumps",
    "legacyOrder": 46,
    "nameEn": "University of Jeddah — Al-Faisaliyah Preparatory Year Infrastructure Pumps",
    "nameAr": "مضخات التغذية والمياه المثلجة والحريق – البنية التحتية للسنة التحضيرية بالفيصلية – جامعة جدة",
    "cityKey": "jeddah",
    "locationEn": "Al-Faisaliyah Campus, Jeddah, Saudi Arabia",
    "locationAr": "الفيصلية – جامعة جدة، جدة، المملكة العربية السعودية",
    "products": [
      "Water Supply Pumps",
      "Chilled-Water Pumps",
      "Fire Fighting Pumps"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "HVAC Chilled Water",
      "Fire Fighting"
    ],
    "applicationsAr": [
      "مضخات التغذية",
      "المياه المثلجة والتكييف",
      "مضخات الحريق"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "hvac",
      "fire-fighting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumps",
      "fire-fighting",
      "mep"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "University of Jeddah — Projects Directorate",
    "clientAr": "إدارة المشاريع – جامعة جدة",
    "consultantEn": "Zuhair Fayez Partnership Consultants",
    "consultantAr": "زهير فايز للاستشارات الهندسية",
    "scopeEn": "Water supply pumps, chilled-water pumps, and fire fighting pumps for the Al-Faisaliyah Preparatory Year campus infrastructure.",
    "scopeAr": "مضخات مياه التغذية والمياه المثلجة ومضخات الحريق لمشروع البنية التحتية للسنة التحضيرية بالفيصلية – جامعة جدة (الاستشاري: زهير فايز).",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects (#12) & Last 3Y (#11)",
        "pages": [
          249,
          252
        ],
        "itemNo": "Gov-12 / 3Y-11"
      }
    ]
  },
  {
    "id": "47",
    "code": "PRJ-47",
    "slug": "nwc-taif-saysad-park-treated-water-pipeline",
    "legacyOrder": 47,
    "nameEn": "National Water Company — Treated Water Connection to Saysad Park, Taif",
    "nameAr": "توصيل المياه المعالجة لمنتزه سيسد من الخط القائم للأمير بندر بمدينة الطائف",
    "cityKey": "taif",
    "locationEn": "Taif, Saudi Arabia",
    "locationAr": "الطائف، المملكة العربية السعودية",
    "products": [
      "Treated Water Network Connection"
    ],
    "applicationsEn": [
      "Water Networks",
      "Municipal Utilities"
    ],
    "applicationsAr": [
      "شبكات وتوصيل المياه",
      "المرافق الوطنية"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumping-stations",
      "civil-construction"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "National Water Company (NWC)",
    "clientAr": "الشركة الوطنية للمياه",
    "scopeEn": "Treated water supply connection to Saysad National Park from the existing Prince Bandar pipeline in Taif.",
    "scopeAr": "توصيل المياه المعالجة لمنتزه سيسد من الخط القائم للأمير بندر بمدينة الطائف لصالح شركة المياه الوطنية.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-13"
      }
    ]
  },
  {
    "id": "48",
    "code": "PRJ-48",
    "slug": "sro-kaia-railway-tunnel-stormwater-pumping-station",
    "legacyOrder": 48,
    "nameEn": "Saudi Railways — KAIA Airport Railway Tunnel Stormwater Pumping Station",
    "nameAr": "محطة ضخ مياه الأمطار – نفق السكة الحديدية المؤدي لمطار الملك عبدالعزيز بجدة",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "products": [
      "Stormwater Drainage Pumping Station"
    ],
    "applicationsEn": [
      "Stormwater Pumping",
      "Rail Infrastructure"
    ],
    "applicationsAr": [
      "محطة ضخ مياه الأمطار",
      "البنية التحتية للسكك الحديدية"
    ],
    "applicationCategories": [
      "drainage-sewage"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumping-stations",
      "drainage-sewage",
      "pumps"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Saudi Railways Organization (المؤسسة العامة للخطوط الحديدية)",
    "clientAr": "المؤسسة العامة للخطوط الحديدية",
    "scopeEn": "Stormwater pumping station package for the railway tunnel leading to King Abdulaziz International Airport in Jeddah.",
    "scopeAr": "محطة ضخ مياه الأمطار لنفق السكة الحديدية المؤدي لمطار الملك عبدالعزيز الدولي بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-14"
      }
    ]
  },
  {
    "id": "49",
    "code": "PRJ-49",
    "slug": "royal-protocol-makkah-hospitality-palace-pumps",
    "legacyOrder": 49,
    "nameEn": "Royal Protocol — Makkah Hospitality Palace Water Supply & Lifting Pumps",
    "nameAr": "توريد وتركيب مضخات التغذية والرفع – قصر الضيافة بمكة المكرمة (المراسم الملكية)",
    "cityKey": "makkah",
    "locationEn": "Makkah, Saudi Arabia",
    "locationAr": "مكة المكرمة، المملكة العربية السعودية",
    "products": [
      "Main Water Supply & Lifting Pumps"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Water Supply"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "مضخات التغذية والرفع"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "government",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Royal Protocol (المراسم الملكية)",
    "clientAr": "المراسم الملكية",
    "scopeEn": "Supply, replacement, and installation of main water supply and lifting pumps at the Hospitality Palace in Makkah.",
    "scopeAr": "توريد وتركيب واستبدال مضخات التغذية والرفع الرئيسية بقصر الضيافة بمكة المكرمة.",
    "executionPeriod": "1439H",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects (#16) & Completions",
        "pages": [
          222,
          236,
          249
        ],
        "itemNo": "Gov-16"
      }
    ]
  },
  {
    "id": "50",
    "code": "PRJ-50",
    "slug": "air-defense-sharoura-lifting-feed-pumps-rehabilitation",
    "legacyOrder": 50,
    "nameEn": "Royal Saudi Air Defense Sharoura — Lifting & Feed Pumps Rehabilitation",
    "nameAr": "مشروع تأهيل مضخات الرفع والتغذية – الدفاع الجوي بشرورة",
    "cityKey": "sharoura",
    "locationEn": "Sharoura (Najran Region), Saudi Arabia",
    "locationAr": "شرورة – منطقة نجران، المملكة العربية السعودية",
    "products": [
      "Water Booster & Lifting Pumps"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Rehabilitation & Commissioning"
    ],
    "applicationsAr": [
      "تأهيل مضخات الرفع والتغذية",
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "pumps",
      "maintenance-om"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Defense — Royal Saudi Air Defense (Group 4, Sharoura)",
    "clientAr": "الدفاع الجوي بشرورة – وزارة الدفاع",
    "scopeEn": "Supply, installation, rehabilitation, and commissioning of lifting and booster pumps for Air Defense Battalion 126 in Sharoura.",
    "scopeAr": "مشروع تأهيل وتوريد وتركيب وتشغيل مضخات الرفع والتغذية وتعزيز المياه بالدفاع الجوي بشرورة.",
    "executionPeriod": "1440H",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects (#17) & Completion",
        "pages": [
          218,
          249
        ],
        "itemNo": "Gov-17"
      }
    ]
  },
  {
    "id": "51",
    "code": "PRJ-51",
    "slug": "royal-protocol-aja-palace-hail-pumps",
    "legacyOrder": 51,
    "nameEn": "Royal Protocol — Qasr Aja Palace Hail Supply & Lifting Pumps",
    "nameAr": "توريد وتركيب مضخات التغذية والرفع – قصر أجا – حائل (المراسم الملكية)",
    "cityKey": "hail",
    "locationEn": "Hail, Saudi Arabia",
    "locationAr": "حائل، المملكة العربية السعودية",
    "products": [
      "Feed & Lifting Pump Systems"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Water Supply"
    ],
    "applicationsAr": [
      "مضخات التغذية والرفع",
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "government",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Royal Protocol (المراسم الملكية)",
    "clientAr": "المراسم الملكية",
    "consultantEn": "Engineering Directorate — Royal Protocol",
    "consultantAr": "الإدارة الهندسية – المراسم الملكية",
    "scopeEn": "Supply and installation of water feed and lifting pumps at Qasr Aja Palace in Hail.",
    "scopeAr": "توريد وتركيب مضخات التغذية والرفع بقصر أجا بحائل.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#18, #20) & Last 3Y (#25)",
        "pages": [
          249,
          252
        ],
        "itemNo": "Gov-18,20 / 3Y-25"
      }
    ]
  },
  {
    "id": "52",
    "code": "PRJ-52",
    "slug": "royal-protocol-al-wadi-palace-qassim-pumps",
    "legacyOrder": 52,
    "nameEn": "Royal Protocol — Qasr Al-Wadi Palace Qassim Supply & Lifting Pumps",
    "nameAr": "توريد وتركيب مضخات التغذية والرفع – قصر الوادي – القصيم (المراسم الملكية)",
    "cityKey": "qassim",
    "locationEn": "Qassim Region, Saudi Arabia",
    "locationAr": "القصيم، المملكة العربية السعودية",
    "products": [
      "Booster, Secondary, Sewage Pumps & Electrical Control Panels"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Drainage & Sewage",
      "Electrical Control Panels"
    ],
    "applicationsAr": [
      "تعزيز الضغط",
      "الصرف الصحي",
      "لوحات التحكم الكهربائية"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "drainage-sewage"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "government",
    "workScopes": [
      "pumps",
      "mep"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Royal Protocol (المراسم الملكية)",
    "clientAr": "المراسم الملكية",
    "consultantEn": "Engineering Directorate — Royal Protocol",
    "consultantAr": "الإدارة الهندسية – المراسم الملكية",
    "scopeEn": "Supply and installation of secondary water pumps, sewage pumps, booster pumps, fountain pump repair, and electrical control panels at Qasr Al-Wadi Palace in Qassim.",
    "scopeAr": "توريد وتركيب مضخات التغذية والرفع والمياه الثانوية والصرف الصحي واللوحات الكهربائية بقصر الوادي بالقصيم.",
    "executionPeriod": "1440H",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#19), Last 3Y (#26) & Completion",
        "pages": [
          212,
          249,
          252
        ],
        "itemNo": "Gov-19 / 3Y-26"
      }
    ]
  },
  {
    "id": "53",
    "code": "PRJ-53",
    "slug": "mod-military-installations-om-pumps-supply",
    "legacyOrder": 53,
    "nameEn": "Ministry of Defense — Military Installations O&M Pumps Supply",
    "nameAr": "توريد مضخات – إدارة التشغيل والصيانة للمنشآت العسكرية (وزارة الدفاع)",
    "cityKey": "unspecified-ksa",
    "locationEn": "Saudi Arabia",
    "locationAr": "المملكة العربية السعودية",
    "products": [
      "Water & Facility Pumps"
    ],
    "applicationsEn": [
      "Water Supply",
      "Facility Operations Support"
    ],
    "applicationsAr": [
      "توريد المضخات",
      "دعم التشغيل والصيانة"
    ],
    "applicationCategories": [
      "water-transfer",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Defense — O&M Directorate for Military Installations",
    "clientAr": "وزارة الدفاع – إدارة التشغيل والصيانة للمنشآت العسكرية",
    "scopeEn": "Supply of pumping units for the Directorate of Operations & Maintenance of Military Installations.",
    "scopeAr": "توريد مضخات لإدارة التشغيل والصيانة للمنشآت العسكرية التابعة لوزارة الدفاع.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-21"
      }
    ]
  },
  {
    "id": "54",
    "code": "PRJ-54",
    "slug": "ministry-of-civil-service-building-pumps",
    "legacyOrder": 54,
    "nameEn": "Ministry of Civil Service Building — Water Supply & Lifting Pumps",
    "nameAr": "توريد مضخات التغذية والرفع – مبنى وزارة الخدمة المدنية",
    "cityKey": "unspecified-ksa",
    "locationEn": "Saudi Arabia",
    "locationAr": "المملكة العربية السعودية",
    "products": [
      "Feed & Lifting Pump Systems"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Building Water Supply"
    ],
    "applicationsAr": [
      "تغذية المياه",
      "مضخات الرفع"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "government",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Civil Service",
    "clientAr": "وزارة الخدمة المدنية",
    "scopeEn": "Supply of water feed and lifting pumps for the Ministry of Civil Service headquarters building.",
    "scopeAr": "توريد مضخات التغذية والرفع لمبنى وزارة الخدمة المدنية.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-23"
      }
    ]
  },
  {
    "id": "55",
    "code": "PRJ-55",
    "slug": "mic-military-industries-water-feed-pumps",
    "legacyOrder": 55,
    "nameEn": "General Organization for Military Industries — Water Feed Pumps Supply",
    "nameAr": "توريد مضخات التغذية – المؤسسة العامة للصناعات العسكرية",
    "cityKey": "unspecified-ksa",
    "locationEn": "Saudi Arabia",
    "locationAr": "المملكة العربية السعودية",
    "products": [
      "Water Feed Pumps"
    ],
    "applicationsEn": [
      "Water Supply",
      "Industrial Facilities"
    ],
    "applicationsAr": [
      "توريد مضخات التغذية",
      "المنشآت الصناعية العسكرية"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Defense — General Organization for Military Industries (GAMI/MIC)",
    "clientAr": "المؤسسة العامة للصناعات العسكرية – وزارة الدفاع",
    "scopeEn": "Supply of water supply pumps for facilities of the General Organization for Military Industries.",
    "scopeAr": "توريد مضخات التغذية لصالح المؤسسة العامة للصناعات العسكرية.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          249
        ],
        "itemNo": "Gov-24"
      }
    ]
  },
  {
    "id": "56",
    "code": "PRJ-56",
    "slug": "border-guard-tabuk-high-pressure-pumps",
    "legacyOrder": 56,
    "nameEn": "Border Guard Tabuk — High-Pressure Pumping Units Supply",
    "nameAr": "توريد مضخات الضغط العالي – قوات حرس الحدود تبوك",
    "cityKey": "tabuk",
    "locationEn": "Tabuk Region (incl. Al-Bad' Sector), Saudi Arabia",
    "locationAr": "منطقة تبوك (شاملًا قطاع البدع)، المملكة العربية السعودية",
    "products": [
      "High-Pressure Pumps & Desalination Station Spare Parts"
    ],
    "applicationsEn": [
      "High-Pressure Pumping",
      "Desalination Plant Support"
    ],
    "applicationsAr": [
      "مضخات الضغط العالي",
      "دعم محطة التحلية"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Interior — Border Guard Command, Tabuk",
    "clientAr": "قوات حرس الحدود بمنطقة تبوك – وزارة الداخلية",
    "scopeEn": "Supply of high-pressure pumping systems for Border Guard Tabuk.",
    "scopeAr": "توريد مضخات الضغط العالي لقوات حرس الحدود بتبوك.",
    "executionPeriod": "2024",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#25) & Completion Cert",
        "pages": [
          200,
          249
        ],
        "itemNo": "Gov-25"
      }
    ]
  },
  {
    "id": "57",
    "code": "PRJ-57",
    "slug": "king-abdulaziz-military-academy-uyaynah-feed-pumps",
    "legacyOrder": 57,
    "nameEn": "King Abdulaziz Military Academy Al-Uyaynah — Water Feed Pumps",
    "nameAr": "توريد مضخات التغذية – كلية الملك عبدالعزيز الحربية بالعيينة",
    "cityKey": "riyadh",
    "locationEn": "Al-Uyaynah, Riyadh Region, Saudi Arabia",
    "locationAr": "العيينة – منطقة الرياض، المملكة العربية السعودية",
    "products": [
      "Water Feed Pumps"
    ],
    "applicationsEn": [
      "Water Supply",
      "Campus Infrastructure"
    ],
    "applicationsAr": [
      "مضخات التغذية",
      "البنية التحتية العسكرية"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Defense — King Abdulaziz Military Academy",
    "clientAr": "وزارة الدفاع – كلية الملك عبدالعزيز الحربية",
    "scopeEn": "Supply of potable water feed pumps for King Abdulaziz Military Academy in Al-Uyaynah.",
    "scopeAr": "توريد مضخات التغذية لكلية الملك عبدالعزيز الحربية بالعيينة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          250
        ],
        "itemNo": "Gov-26"
      }
    ]
  },
  {
    "id": "58",
    "code": "PRJ-58",
    "slug": "mewa-qunfudah-water-directorate-lifting-pumps-panels",
    "legacyOrder": 58,
    "nameEn": "Makkah Region Water Directorate Al-Qunfudah — Lifting Pumps & Control Panel",
    "nameAr": "توريد وتركيب مضخات الرفع ولوحة التحكم – المديرية العامة للمياه بالقنفذة",
    "cityKey": "qunfudah",
    "locationEn": "Al-Qunfudah, Makkah Region, Saudi Arabia",
    "locationAr": "القنفذة – منطقة مكة المكرمة، المملكة العربية السعودية",
    "products": [
      "Lifting Pumps",
      "Electrical Control Panel"
    ],
    "applicationsEn": [
      "Water Transfer",
      "Control Panels"
    ],
    "applicationsAr": [
      "نقل المياه",
      "لوحات التحكم الكهربائية"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps",
      "pumping-stations"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Environment, Water & Agriculture — Makkah Region Water Directorate",
    "clientAr": "المديرية العامة للمياه بمنطقة مكة المكرمة – القنفذة",
    "scopeEn": "Supply and installation of water lifting pumps and electrical control panel in Al-Qunfudah.",
    "scopeAr": "توريد وتركيب مضخات الرفع وتأمين لوحة التحكم الكهربائية بمدينة القنفذة.",
    "executionPeriod": "1439H",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#27) & Completion Cert",
        "pages": [
          208,
          209,
          250
        ],
        "itemNo": "Gov-27"
      }
    ]
  },
  {
    "id": "59",
    "code": "PRJ-59",
    "slug": "kau-sewage-treatment-plant-rehabilitation-pumps",
    "legacyOrder": 59,
    "nameEn": "King Abdulaziz University — Sewage Plant Rehabilitation & Supply/Wastewater Pumps",
    "nameAr": "توريد وتركيب مضخات التغذية والصرف الصحي – مشروع تأهيل محطة الصرف الصحي (جامعة الملك عبدالعزيز)",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة – جامعة الملك عبدالعزيز، المملكة العربية السعودية",
    "products": [
      "Water Supply & Sewage Pumps"
    ],
    "applicationsEn": [
      "Drainage & Sewage",
      "Station Rehabilitation"
    ],
    "applicationsAr": [
      "الصرف الصحي والتغذية",
      "تأهيل محطة الصرف الصحي"
    ],
    "applicationCategories": [
      "drainage-sewage",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumps",
      "pumping-stations",
      "drainage-sewage"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "King Abdulaziz University",
    "clientAr": "جامعة الملك عبدالعزيز",
    "consultantEn": "Engineering Directorate — King Abdulaziz University",
    "consultantAr": "الإدارة الهندسية – جامعة الملك عبدالعزيز",
    "scopeEn": "Supply and installation of water feed and sewage pumps for the King Abdulaziz University sewage treatment plant rehabilitation project.",
    "scopeAr": "توريد وتركيب مضخات التغذية والصرف الصحي لمشروع تأهيل محطة الصرف الصحي بجامعة الملك عبدالعزيز.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#28) & Last 3Y (#22)",
        "pages": [
          250,
          252
        ],
        "itemNo": "Gov-28 / 3Y-22"
      }
    ]
  },
  {
    "id": "60",
    "code": "PRJ-60",
    "slug": "mic-pump-electrical-control-panels-supply-install",
    "legacyOrder": 60,
    "nameEn": "Military Industries Corporation — Pump Electrical Control Panels Supply & Installation",
    "nameAr": "توريد وتركيب لوحات كهربائية للمضخات – المؤسسة العامة للصناعات العسكرية",
    "cityKey": "unspecified-ksa",
    "locationEn": "Saudi Arabia",
    "locationAr": "المملكة العربية السعودية",
    "products": [
      "Motor Control & Electrical Pump Panels"
    ],
    "applicationsEn": [
      "Control Panels & Automation"
    ],
    "applicationsAr": [
      "لوحات التحكم الكهربائية للمضخات"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "mep",
      "pumps"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "General Organization for Military Industries",
    "clientAr": "المؤسسة العامة للصناعات العسكرية – وزارة الدفاع",
    "consultantEn": "Engineering Directorate — Military Industries Corp.",
    "consultantAr": "الإدارة الهندسية – المؤسسة العامة للصناعات العسكرية",
    "scopeEn": "Supply and installation of electrical control panels for pumping stations.",
    "scopeAr": "توريد وتركيب لوحات كهربائية للمضخات لصالح المؤسسة العامة للصناعات العسكرية.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#29) & Last 3Y (#23)",
        "pages": [
          250,
          252
        ],
        "itemNo": "Gov-29 / 3Y-23"
      }
    ]
  },
  {
    "id": "61",
    "code": "PRJ-61",
    "slug": "rcjy-yanbu-housing-water-feed-pumps",
    "legacyOrder": 61,
    "nameEn": "Royal Commission for Jubail & Yanbu — Yanbu Housing Water Feed Pumps",
    "nameAr": "توريد مضخات التغذية – مشروع إسكان ينبع (الهيئة الملكية للجبيل وينبع)",
    "cityKey": "yanbu",
    "locationEn": "Yanbu, Saudi Arabia",
    "locationAr": "ينبع، المملكة العربية السعودية",
    "products": [
      "Water Supply Booster Pumps"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Housing Utilities"
    ],
    "applicationsAr": [
      "مضخات التغذية",
      "مرافق الإسكان"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "government",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Royal Commission for Jubail and Yanbu",
    "clientAr": "الهيئة الملكية للجبيل وينبع",
    "scopeEn": "Supply of potable water feed pumps for the Yanbu Housing project.",
    "scopeAr": "توريد مضخات التغذية لمشروع إسكان ينبع لصالح الهيئة الملكية للجبيل وينبع.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          250
        ],
        "itemNo": "Gov-30"
      }
    ]
  },
  {
    "id": "62",
    "code": "PRJ-62",
    "slug": "ppa-al-riyadah-housing-feed-lifting-pumps",
    "legacyOrder": 62,
    "nameEn": "Public Pension Agency — Al-Riyadah Housing Feed & Lifting Pumps",
    "nameAr": "توريد مضخات التغذية والرفع – مشروع إسكان الريادة (المؤسسة العامة للتقاعد)",
    "cityKey": "unspecified-ksa",
    "locationEn": "Saudi Arabia",
    "locationAr": "المملكة العربية السعودية",
    "products": [
      "Feed & Lifting Pumps"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Water Transfer"
    ],
    "applicationsAr": [
      "مضخات التغذية والرفع"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "government",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Public Pension Agency (المؤسسة العامة للتقاعد)",
    "clientAr": "المؤسسة العامة للتقاعد",
    "consultantEn": "Engineering Directorate — Public Pension Agency",
    "consultantAr": "الإدارة الهندسية – المؤسسة العامة للتقاعد",
    "scopeEn": "Supply of water feed and lifting pumps for the Al-Riyadah Housing project.",
    "scopeAr": "توريد مضخات التغذية والرفع لمشروع إسكان الريادة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#31) & Last 3Y (#21)",
        "pages": [
          250,
          252
        ],
        "itemNo": "Gov-31 / 3Y-21"
      }
    ]
  },
  {
    "id": "63",
    "code": "PRJ-63",
    "slug": "al-baha-water-transfer-project-feed-pumps",
    "legacyOrder": 63,
    "nameEn": "Al-Baha Water Directorate — Water Transfer Project Feed Pumps",
    "nameAr": "توريد مضخات التغذية – مشروع نقل المياه بالباحة",
    "cityKey": "baha",
    "locationEn": "Al-Baha Region, Saudi Arabia",
    "locationAr": "منطقة الباحة، المملكة العربية السعودية",
    "products": [
      "Water Transfer & Feed Pumps"
    ],
    "applicationsEn": [
      "Water Transfer",
      "Regional Water Networks"
    ],
    "applicationsAr": [
      "نقل المياه",
      "مضخات التغذية"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Directorate General of Water — Al-Baha",
    "clientAr": "المديرية العامة للمياه – الباحة",
    "scopeEn": "Supply of feed pumping units for the Al-Baha regional water transfer project.",
    "scopeAr": "توريد مضخات التغذية لمشروع نقل المياه بالباحة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          250
        ],
        "itemNo": "Gov-32"
      }
    ]
  },
  {
    "id": "64",
    "code": "PRJ-64",
    "slug": "jazan-water-directorate-artesian-wells-submersible-pumps",
    "legacyOrder": 64,
    "nameEn": "Jazan Water Directorate — Artesian Wells Submersible Pumps",
    "nameAr": "توريد وتركيب مضخات غاطسة – مشروع آبار ارتوازية بجازان",
    "cityKey": "jazan",
    "locationEn": "Jazan Region, Saudi Arabia",
    "locationAr": "جازان، المملكة العربية السعودية",
    "products": [
      "Deep Well Submersible Pumps"
    ],
    "applicationsEn": [
      "Water Transfer",
      "Artesian Well Extraction"
    ],
    "applicationsAr": [
      "مضخات الآبار الارتوازية الغاطسة",
      "نقل المياه"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Directorate General of Water — Jazan",
    "clientAr": "المديرية العامة للمياه – جازان",
    "consultantEn": "Engineering Directorate — Water Directorate",
    "consultantAr": "الإدارة الهندسية – المديرية العامة للمياه",
    "scopeEn": "Supply and installation of submersible deep-well pumps for artesian wells in Jazan.",
    "scopeAr": "توريد وتركيب مضخات غاطسة لمشروع الآبار الارتوازية بجازان.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#33) & Last 3Y (#24)",
        "pages": [
          250,
          252
        ],
        "itemNo": "Gov-33 / 3Y-24"
      }
    ]
  },
  {
    "id": "65",
    "code": "PRJ-65",
    "slug": "royal-protocol-king-saud-palace-nasiriyah-pumps",
    "legacyOrder": 65,
    "nameEn": "Royal Protocol — King Saud Palace Al-Nasiriyah Feed & Lifting Pumps",
    "nameAr": "توريد وتركيب مضخات التغذية والرفع – قصر الملك سعود بالناصرية (المراسم الملكية)",
    "cityKey": "riyadh",
    "locationEn": "Al-Nasiriyah, Riyadh, Saudi Arabia",
    "locationAr": "الناصرية – الرياض، المملكة العربية السعودية",
    "products": [
      "Feed & Lifting Pump Systems"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Water Supply"
    ],
    "applicationsAr": [
      "مضخات التغذية والرفع",
      "تعزيز الضغط"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "government",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Royal Protocol (المراسم الملكية)",
    "clientAr": "المراسم الملكية",
    "consultantEn": "Engineering Directorate — King Saud Palace",
    "consultantAr": "الإدارة الهندسية – قصر الملك سعود",
    "scopeEn": "Supply and installation of feed and lifting water pumps at King Saud Palace in Al-Nasiriyah, Riyadh.",
    "scopeAr": "توريد وتركيب مضخات التغذية والرفع بقصر الملك سعود بالناصرية بالرياض.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#34) & Last 3Y (#14)",
        "pages": [
          250,
          252
        ],
        "itemNo": "Gov-34 / 3Y-14"
      }
    ]
  },
  {
    "id": "66",
    "code": "PRJ-66",
    "slug": "jeddah-youth-hostels-chillers-hvac-replacement",
    "legacyOrder": 66,
    "nameEn": "Ministry of Sport — Jeddah Youth Hostels Chillers Installation & HVAC Replacement",
    "nameAr": "تركيب شيلرات واستبدال نظام التكييف – بيوت الشباب بجدة",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "products": [
      "HVAC Chillers & Air Conditioning Systems"
    ],
    "applicationsEn": [
      "Air Conditioning / HVAC",
      "MEP Contracting"
    ],
    "applicationsAr": [
      "التكييف المركزي والشيلرات",
      "الأعمال الكهروميكانيكية"
    ],
    "applicationCategories": [
      "hvac"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "hospitality-sports",
    "workScopes": [
      "mep"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Sport — Sports Facilities Maintenance Directorate (Jeddah Youth Hostels)",
    "clientAr": "وزارة الرياضة – بيوت الشباب بجدة",
    "consultantEn": "Engineering Directorate — Youth Hostels",
    "consultantAr": "الإدارة الهندسية – بيوت الشباب",
    "scopeEn": "Chillers installation and HVAC system replacement for the Youth Hostels complex in Jeddah.",
    "scopeAr": "تركيب شيلرات واستبدال نظام التكييف المركزي بمشروع بيوت الشباب بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#35), Last 3Y (#20) & Completion",
        "pages": [
          225,
          250,
          252
        ],
        "itemNo": "Gov-35 / 3Y-20"
      }
    ]
  },
  {
    "id": "67",
    "code": "PRJ-67",
    "slug": "health-affairs-jeddah-king-abdulaziz-port-health-center",
    "legacyOrder": 67,
    "nameEn": "Health Affairs Jeddah — King Abdulaziz Port Health Center Buildings Project",
    "nameAr": "مشروع مباني المركز الصحي بميناء الملك عبدالعزيز – الشؤون الصحية بجدة",
    "cityKey": "jeddah",
    "locationEn": "Jeddah Islamic Port, Jeddah, Saudi Arabia",
    "locationAr": "ميناء الملك عبدالعزيز (جدة)، المملكة العربية السعودية",
    "products": [
      "Building Facilities & Healthcare Systems"
    ],
    "applicationsEn": [
      "Healthcare Facilities",
      "Contracting & Buildings"
    ],
    "applicationsAr": [
      "المنشآت الصحية",
      "مشاريع المباني والمقاولات"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "healthcare",
    "workScopes": [
      "civil-construction",
      "mep"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Directorate of Health Affairs — Jeddah",
    "clientAr": "الشؤون الصحية – جدة",
    "scopeEn": "Execution of the Health Center buildings project at the King Abdulaziz Port facility.",
    "scopeAr": "مشروع مباني المركز الصحي بميناء الملك عبدالعزيز لصالح الشؤون الصحية بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          250
        ],
        "itemNo": "Gov-36"
      }
    ]
  },
  {
    "id": "68",
    "code": "PRJ-68",
    "slug": "university-of-bisha-pumps-chillers-om",
    "legacyOrder": 68,
    "nameEn": "University of Bisha — Pumps & Chillers Operation & Maintenance Project",
    "nameAr": "مشروع صيانة وتشغيل المضخات والشيلرات – جامعة بيشة",
    "cityKey": "bisha",
    "locationEn": "Bisha, Saudi Arabia",
    "locationAr": "بيشة، المملكة العربية السعودية",
    "products": [
      "Water Pumps & Chiller Systems O&M"
    ],
    "applicationsEn": [
      "Operation & Maintenance",
      "HVAC & Pumping"
    ],
    "applicationsAr": [
      "الصيانة والتشغيل",
      "المضخات والشيلرات"
    ],
    "applicationCategories": [
      "hvac",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "maintenance-om",
      "pumps",
      "mep"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "University of Bisha",
    "clientAr": "جامعة بيشة",
    "consultantEn": "Engineering Directorate — University of Bisha",
    "consultantAr": "الإدارة الهندسية – جامعة بيشة",
    "scopeEn": "Operation and maintenance contract for campus pumping systems and chillers at the University of Bisha.",
    "scopeAr": "مشروع صيانة وتشغيل المضخات والشيلرات بجامعة بيشة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#38) & Last 3Y (#16)",
        "pages": [
          250,
          252
        ],
        "itemNo": "Gov-38 / 3Y-16"
      }
    ]
  },
  {
    "id": "69",
    "code": "PRJ-69",
    "slug": "ministry-of-industry-mineral-resources-jeddah-chillers-ahus",
    "legacyOrder": 69,
    "nameEn": "Ministry of Industry & Mineral Resources Jeddah — Four Buildings Chillers & AHUs",
    "nameAr": "مشروع توريد وتركيب الشيلرات ومناولة الهواء لأربعة مباني – وكالة الثروة المعدنية بجدة",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "products": [
      "Chillers & Air Handling Units (AHUs)"
    ],
    "applicationsEn": [
      "Air Conditioning / HVAC",
      "Electromechanical Contracting"
    ],
    "applicationsAr": [
      "أنظمة التكييف المركزي ومناولة الهواء",
      "الأعمال الكهروميكانيكية"
    ],
    "applicationCategories": [
      "hvac"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "government",
    "workScopes": [
      "mep"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Industry and Mineral Resources (Jeddah Branch)",
    "clientAr": "وزارة الصناعة والثروة المعدنية – وكالة الثروة المعدنية بجدة",
    "consultantEn": "Al-Juhani Engineering Consultants",
    "consultantAr": "الجهني للاستشارات الهندسية",
    "scopeEn": "Supply, installation, and equipping of four ministry buildings in Jeddah with central chiller units and AHUs.",
    "scopeAr": "مشروع تجهيز أربعة مباني لوكالة الوزارة بجدة بوحدات شيلر ووحدات مناولة هواء.",
    "executionPeriod": "2022",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#39), Last 3Y (#12) & Completions",
        "pages": [
          232,
          247,
          250,
          252
        ],
        "itemNo": "Gov-39 / 3Y-12"
      }
    ]
  },
  {
    "id": "70",
    "code": "PRJ-70",
    "slug": "kfu-university-city-secondary-chilled-water-pumps",
    "legacyOrder": 70,
    "nameEn": "King Faisal University — Addition of Secondary Chilled-Water Pumps at University City",
    "nameAr": "إضافة مضخات ثانوية لتقوية ضغط شبكة المياه المثلجة بالمدينة الجامعية – جامعة الملك فيصل",
    "cityKey": "al-ahsa",
    "locationEn": "Al-Ahsa, Eastern Province, Saudi Arabia",
    "locationAr": "الأحساء – جامعة الملك فيصل، المملكة العربية السعودية",
    "products": [
      "Secondary Chilled-Water Pumps"
    ],
    "applicationsEn": [
      "HVAC Chilled Water",
      "Pressure Boosting"
    ],
    "applicationsAr": [
      "شبكات المياه المثلجة والتكييف",
      "مضخات ثانوية"
    ],
    "applicationCategories": [
      "hvac",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumps",
      "mep"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "King Faisal University",
    "clientAr": "جامعة الملك فيصل",
    "consultantEn": "Projects Directorate — King Faisal University",
    "consultantAr": "إدارة المشاريع – جامعة الملك فيصل",
    "scopeEn": "Supply and installation of secondary booster pumps to strengthen chilled-water network pressure across campus buildings.",
    "scopeAr": "منافسة توريد وتركيب وإضافة مضخات ثانوية لتقوية ضغط شبكة المياه المثلجة في مباني المدينة الجامعية بجامعة الملك فيصل.",
    "executionPeriod": "2023",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#40), Last 3Y (#17) & Completions",
        "pages": [
          213,
          214,
          250,
          252
        ],
        "itemNo": "Gov-40 / 3Y-17"
      }
    ]
  },
  {
    "id": "71",
    "code": "PRJ-71",
    "slug": "kfupm-desalination-plant-pumps-supply",
    "legacyOrder": 71,
    "nameEn": "King Fahd University of Petroleum & Minerals (KFUPM) — Desalination Plant Pumps",
    "nameAr": "توريد مضخات لمحطة التحلية – جامعة الملك فهد للبترول والمعادن",
    "cityKey": "dammam-khobar",
    "locationEn": "Dhahran, Eastern Province, Saudi Arabia",
    "locationAr": "الظهران – المنطقة الشرقية، المملكة العربية السعودية",
    "products": [
      "Desalination Plant Pumps"
    ],
    "applicationsEn": [
      "Desalination & Water Treatment",
      "Water Transfer"
    ],
    "applicationsAr": [
      "محطات تحلية المياه",
      "توريد المضخات"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "King Fahd University of Petroleum & Minerals (KFUPM)",
    "clientAr": "جامعة الملك فهد للبترول والمعادن",
    "consultantEn": "Engineering Directorate — KFUPM",
    "consultantAr": "الإدارة الهندسية – جامعة الملك فهد للبترول والمعادن",
    "scopeEn": "Supply of pumping equipment for KFUPM campus desalination plant.",
    "scopeAr": "توريد مضخات لمحطة التحلية بجامعة الملك فهد للبترول والمعادن بالظهران.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#41) & Last 3Y (#18)",
        "pages": [
          250,
          252
        ],
        "itemNo": "Gov-41 / 3Y-18"
      }
    ]
  },
  {
    "id": "72",
    "code": "PRJ-72",
    "slug": "air-defense-dhahran-abqaiq-battalion-116-desalination-pumps",
    "legacyOrder": 72,
    "nameEn": "Air Defense Dhahran — Desalination Station Booster & Feed Pumps (Battalion 116 Abqaiq)",
    "nameAr": "استبدال مضخات تعزيز وتغذية بمحطة التحلية كتيبة 116 أبقيق – الدفاع الجوي بالظهران",
    "cityKey": "dammam-khobar",
    "locationEn": "Abqaiq / Dhahran Sector, Eastern Province, Saudi Arabia",
    "locationAr": "أبقيق / الظهران – المنطقة الشرقية",
    "products": [
      "Desalination Booster & Feed Pumps"
    ],
    "applicationsEn": [
      "Desalination & Pressure Boosting",
      "Replacement & Commissioning"
    ],
    "applicationsAr": [
      "محطات التحلية وتعزيز الضغط",
      "استبدال المضخات"
    ],
    "applicationCategories": [
      "pressure-boosting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "pumps",
      "maintenance-om"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Royal Saudi Air Defense — Dhahran",
    "clientAr": "الدفاع الجوي – الظهران",
    "scopeEn": "Replacement of booster and feed pumps at the desalination plant for Battalion 116 in Abqaiq.",
    "scopeAr": "استبدال مضخات تعزيز وتغذية بمحطة التحلية كتيبة 116 أبقيق لصالح الدفاع الجوي بالظهران.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          250
        ],
        "itemNo": "Gov-42"
      }
    ]
  },
  {
    "id": "73",
    "code": "PRJ-73",
    "slug": "mic-water-fire-pumps-control-panels-replacement",
    "legacyOrder": 73,
    "nameEn": "Military Industries Corporation — Water & Fire Pump Control Panels Replacement",
    "nameAr": "استبدال لوحات تحكم في مضخات المياه والحريق – المؤسسة العامة للصناعات العسكرية",
    "cityKey": "unspecified-ksa",
    "locationEn": "Saudi Arabia",
    "locationAr": "المملكة العربية السعودية",
    "products": [
      "Water & Fire Pump Control Panels"
    ],
    "applicationsEn": [
      "Control Panels",
      "Fire Fighting Safety"
    ],
    "applicationsAr": [
      "لوحات التحكم لمضخات المياه والحريق"
    ],
    "applicationCategories": [
      "fire-fighting",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "mep",
      "fire-fighting",
      "pumps"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "General Organization for Military Industries",
    "clientAr": "المؤسسة العامة للصناعات العسكرية",
    "scopeEn": "Replacement of electrical control panels across water and fire pump stations at multiple sites.",
    "scopeAr": "استبدال لوحات تحكم في مضخات المياه والحريق بمواقع متفرقة بالمؤسسة العامة للصناعات العسكرية (1444هـ / 2023م).",
    "executionPeriod": "1444H (2023)",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Gov (#43) & Completion Cert",
        "pages": [
          227,
          250
        ],
        "itemNo": "Gov-43"
      }
    ]
  },
  {
    "id": "74",
    "code": "PRJ-74",
    "slug": "air-defense-jeddah-al-shaheen-chiller-pumps",
    "legacyOrder": 74,
    "nameEn": "Air Defense Jeddah — Al-Shaheen Chiller Unit Water Pumps Supply & Installation",
    "nameAr": "توريد وتركيب مضخات مياه لوحدة الشيلر بالشاهين – الدفاع الجوي بجدة",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "products": [
      "Chiller Water Pumps"
    ],
    "applicationsEn": [
      "HVAC Chilled Water"
    ],
    "applicationsAr": [
      "مضخات مياه الشيلر والتكييف"
    ],
    "applicationCategories": [
      "hvac"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "pumps",
      "mep"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Royal Saudi Air Defense — Jeddah",
    "clientAr": "الدفاع الجوي – جدة",
    "scopeEn": "Supply and installation of water pumps serving the chiller unit at Al-Shaheen Air Defense site in Jeddah.",
    "scopeAr": "توريد وتركيب مضخات مياه لوحدة الشيلر بالشاهين لصالح الدفاع الجوي بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completed Government Projects",
        "pages": [
          250
        ],
        "itemNo": "Gov-44"
      }
    ]
  },
  {
    "id": "75",
    "code": "PRJ-75",
    "slug": "mod-kamc-tabuk-boilers-supply-install-pq2026",
    "legacyOrder": 75,
    "nameEn": "Ministry of Defense — KAMC Tabuk Boilers Supply & Installation",
    "nameAr": "توريد وتركيب الغلايات – مدينة الملك عبدالعزيز العسكرية بتبوك",
    "cityKey": "tabuk",
    "locationEn": "Tabuk, Saudi Arabia",
    "locationAr": "تبوك، المملكة العربية السعودية",
    "products": [
      "Central Heating Boilers"
    ],
    "applicationsEn": [
      "Heating Boilers & MEP"
    ],
    "applicationsAr": [
      "توريد وتركيب الغلايات"
    ],
    "applicationCategories": [
      "hvac"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Pending Current Status Verification: Listed under 'On-Going Government Projects' in the 2026 PQ dossier (p.251 item 01). Do not display as currently ongoing without client confirmation.",
    "auditNoteAr": "قيد التحقق من الحالة الحالية: ورد ضمن قائمة المشاريع الحكومية الجارية في مستند التأهيل 2026 (ص251 بند 01).",
    "sectorCategory": "defense-security",
    "workScopes": [
      "mep"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Defense",
    "clientAr": "وزارة الدفاع",
    "scopeEn": "Supply and installation of boilers at King Abdulaziz Military City in Tabuk.",
    "scopeAr": "توريد وتركيب الغلايات بمدينة الملك عبدالعزيز العسكرية بتبوك.",
    "completionState": "neutral",
    "sourceStatusInternal": "ongoing-list-p251",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "On-Going Government Projects (2026 PQ)",
        "pages": [
          251
        ],
        "itemNo": "Gov-OG-01"
      }
    ]
  },
  {
    "id": "76",
    "code": "PRJ-76",
    "slug": "security-forces-hospital-riyadh-chiller-pumps-pq2026",
    "legacyOrder": 76,
    "nameEn": "Security Forces Hospital Riyadh — Chiller Pumps Supply",
    "nameAr": "توريد مضخات الشيلر – مستشفى قوى الأمن بالرياض",
    "cityKey": "riyadh",
    "locationEn": "Riyadh, Saudi Arabia",
    "locationAr": "الرياض، المملكة العربية السعودية",
    "products": [
      "Chiller Water Pumps"
    ],
    "applicationsEn": [
      "HVAC Chilled Water",
      "Healthcare Facilities"
    ],
    "applicationsAr": [
      "مضخات الشيلر والتكييف",
      "المنشآت الصحية"
    ],
    "applicationCategories": [
      "hvac"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Pending Current Status Verification: Listed on p.251 (On-Going #02) and p.252 (#19, status cell blank).",
    "auditNoteAr": "قيد التحقق من الحالة الحالية: ورد في ص251 (بند 02) وص252 (بند 19 دون خانة حالة).",
    "sectorCategory": "healthcare",
    "workScopes": [
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Security Forces Hospital — Riyadh",
    "clientAr": "مستشفى قوى الأمن – الرياض",
    "consultantEn": "Engineering Directorate — Security Forces Hospital",
    "consultantAr": "الإدارة الهندسية – مستشفى قوى الأمن",
    "scopeEn": "Supply of chiller pumps for Security Forces Hospital in Riyadh.",
    "scopeAr": "توريد مضخات الشيلر لمستشفى قوى الأمن بالرياض.",
    "completionState": "neutral",
    "sourceStatusInternal": "conflicting-ongoing-and-cert",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "On-Going Gov (#02) & Last 3Y (#19)",
        "pages": [
          251,
          252
        ],
        "itemNo": "Gov-OG-02 / 3Y-19"
      }
    ]
  },
  {
    "id": "77",
    "code": "PRJ-77",
    "slug": "ministry-of-finance-grand-mosque-masa-pumps-pq2026",
    "legacyOrder": 77,
    "nameEn": "Ministry of Finance — Grand Mosque Al-Mas'a Pumps Supply & Installation",
    "nameAr": "توريد وتركيب مضخات بالمسعى – المسجد الحرام",
    "cityKey": "makkah",
    "locationEn": "Grand Mosque (Al-Mas'a), Makkah, Saudi Arabia",
    "locationAr": "المسعى – المسجد الحرام، مكة المكرمة",
    "products": [
      "Water Pumping Systems"
    ],
    "applicationsEn": [
      "Water Supply & Pumping"
    ],
    "applicationsAr": [
      "توريد وتركيب مضخات"
    ],
    "applicationCategories": [
      "water-transfer",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Pending Current Status Verification: Listed under On-Going Government Projects in 2026 PQ (p.251 #03).",
    "auditNoteAr": "قيد التحقق من الحالة الحالية: ورد في ص251 بند 03.",
    "sectorCategory": "government",
    "workScopes": [
      "pumps",
      "pumping-stations"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Finance",
    "clientAr": "وزارة المالية",
    "scopeEn": "Supply and installation of pumps at Al-Mas'a in the Grand Mosque under Ministry of Finance contract.",
    "scopeAr": "توريد وتركيب مضخات بالمسعى في المسجد الحرام لصالح وزارة المالية.",
    "completionState": "neutral",
    "sourceStatusInternal": "ongoing-list-p251",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "On-Going Government Projects (2026 PQ)",
        "pages": [
          251
        ],
        "itemNo": "Gov-OG-03"
      }
    ]
  },
  {
    "id": "78",
    "code": "PRJ-78",
    "slug": "mic-al-kharj-ammunition-factory-water-fire-pumps-pq2026",
    "legacyOrder": 78,
    "nameEn": "Military Industries Corp. Al-Kharj — Ammunition Factory Water & Fire Pumps",
    "nameAr": "توريد مضخات مياه والحريق لخزان مصنع الذخيرة – الصناعات العسكرية بالخرج",
    "cityKey": "al-kharj",
    "locationEn": "Al-Kharj, Riyadh Region, Saudi Arabia",
    "locationAr": "الخرج – منطقة الرياض، المملكة العربية السعودية",
    "products": [
      "Water & Fire Fighting Pumps"
    ],
    "applicationsEn": [
      "Fire Fighting",
      "Water Supply"
    ],
    "applicationsAr": [
      "مضخات المياه ومكافحة الحريق"
    ],
    "applicationCategories": [
      "fire-fighting",
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Pending Current Status Verification: City 'Al-Kharj' enriched from Completion/Award record on p.226; listed on p.251 #04.",
    "auditNoteAr": "قيد التحقق من الحالة الحالية: تم استيفاء مدينة الخرج من خطاب التعميد (ص226) مع ورود البند في ص251 بند 04.",
    "sectorCategory": "defense-security",
    "workScopes": [
      "pumps",
      "fire-fighting"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "General Organization for Military Industries",
    "clientAr": "المؤسسة العامة للصناعات العسكرية",
    "scopeEn": "Supply of water and fire-fighting pumps for the ammunition factory reservoir in Al-Kharj.",
    "scopeAr": "توريد مضخات مياه والحريق لخزان مصنع الذخيرة بالخرج.",
    "completionState": "neutral",
    "sourceStatusInternal": "ongoing-list-p251",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "On-Going Gov (#04) & Award Letter",
        "pages": [
          226,
          251
        ],
        "itemNo": "Gov-OG-04"
      }
    ]
  },
  {
    "id": "79",
    "code": "PRJ-79",
    "slug": "national-guard-hospital-madinah-fire-pumps-pq2026",
    "legacyOrder": 79,
    "nameEn": "National Guard Hospital Madinah — Fire Fighting Pumps Supply & Install",
    "nameAr": "توريد وتركيب مضخات الحريق – مستشفى الحرس الوطني بالمدينة المنورة",
    "cityKey": "madinah",
    "locationEn": "Madinah, Saudi Arabia",
    "locationAr": "المدينة المنورة، المملكة العربية السعودية",
    "products": [
      "Fire Fighting Pumping Sets"
    ],
    "applicationsEn": [
      "Fire Fighting (UL/FM)",
      "Healthcare Facilities"
    ],
    "applicationsAr": [
      "مضخات الحريق",
      "المنشآت الصحية"
    ],
    "applicationCategories": [
      "fire-fighting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Pending Current Status Verification: Listed under On-Going Government Projects in 2026 PQ (p.251 #05).",
    "auditNoteAr": "قيد التحقق من الحالة الحالية: ورد في ص251 بند 05.",
    "sectorCategory": "healthcare",
    "workScopes": [
      "fire-fighting",
      "pumps"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of National Guard Health Affairs — Madinah Hospital",
    "clientAr": "الشؤون الصحية بالحرس الوطني – مستشفى الحرس الوطني بالمدينة المنورة",
    "scopeEn": "Supply and installation of fire-fighting pumps for National Guard Hospital in Madinah.",
    "scopeAr": "توريد وتركيب مضخات الحريق لمستشفى الحرس الوطني بالمدينة المنورة.",
    "completionState": "neutral",
    "sourceStatusInternal": "ongoing-list-p251",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "On-Going Government Projects (2026 PQ)",
        "pages": [
          251
        ],
        "itemNo": "Gov-OG-05"
      }
    ]
  },
  {
    "id": "80",
    "code": "PRJ-80",
    "slug": "eastern-health-cluster-kfsh-dammam-feed-pumps-replacement",
    "legacyOrder": 80,
    "nameEn": "Eastern Health Cluster — King Fahad Specialist Hospital Dammam Feed Pumps Replacement",
    "nameAr": "استبدال مضخات مياه التغذية بمستشفى الملك فهد التخصصي بالدمام – تجمع الشرقية الصحي",
    "cityKey": "dammam-khobar",
    "locationEn": "Dammam, Eastern Province, Saudi Arabia",
    "locationAr": "الدمام – المنطقة الشرقية، المملكة العربية السعودية",
    "products": [
      "Water Feed Pump Sets"
    ],
    "applicationsEn": [
      "Pressure Boosting",
      "Healthcare Facilities"
    ],
    "applicationsAr": [
      "مضخات مياه التغذية",
      "المنشآت الصحية"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Cross-section discrepancy: Listed on p.251 (On-Going #06) without city printed, whereas Completion Certificates p.201–206 & p.230 verify Dammam location and Batch 2 final completion in Dec 2023.",
    "auditNoteAr": "تضارب بين قسمين: ورد في قائمة المشاريع الجارية (ص251 بند 06)، فيما تثبت محاضر الإنجاز (ص201–206 و230) الموقع بالدمام وإنجاز الدفعة الختامية في ديسمبر 2023.",
    "sectorCategory": "healthcare",
    "workScopes": [
      "pumps",
      "maintenance-om"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Eastern Health Cluster — King Fahad Specialist Hospital Dammam",
    "clientAr": "تجمع الشرقية الصحي – مستشفى الملك فهد التخصصي بالدمام",
    "scopeEn": "Replacement of water feed network pumps inside the main pump room at King Fahad Specialist Hospital in Dammam.",
    "scopeAr": "إحلال واستبدال مضخات شبكة مياه التغذية في غرفة المضخات بمستشفى الملك فهد التخصصي بالدمام.",
    "executionPeriod": "2023",
    "completionState": "neutral",
    "sourceStatusInternal": "conflicting-ongoing-and-cert",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "On-Going Gov (#06) & Completion Certs",
        "pages": [
          201,
          205,
          230,
          251
        ],
        "itemNo": "Gov-OG-06"
      }
    ]
  },
  {
    "id": "81",
    "code": "PRJ-81",
    "slug": "royal-protocol-diriyah-palace-main-pumps-replacement",
    "legacyOrder": 81,
    "nameEn": "Royal Protocol — Diriyah Conference Palace Main & Agricultural Pumps Replacement",
    "nameAr": "استبدال مضخات المياه الرئيسية بقصر الدرعية – المراسم الملكية",
    "cityKey": "riyadh",
    "locationEn": "Diriyah, Riyadh Region, Saudi Arabia",
    "locationAr": "الدرعية – منطقة الرياض، المملكة العربية السعودية",
    "products": [
      "Main Water Supply & Irrigation Pumps"
    ],
    "applicationsEn": [
      "Water Transfer",
      "Pressure Boosting"
    ],
    "applicationsAr": [
      "استبدال مضخات المياه الرئيسية"
    ],
    "applicationCategories": [
      "water-transfer",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Cross-section note: Listed on p.251 (#07), while p.211 shows initial handover minute dated 1444/08/07 AH. Staged pending client confirmation.",
    "auditNoteAr": "ورد في ص251 (بند 07) فيما يظهر محضر استلام ابتدائي بتاريخ 1444/08/07هـ (ص211). قيد تأكيد العميل.",
    "sectorCategory": "government",
    "workScopes": [
      "pumps",
      "maintenance-om"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "Royal Protocol (المراسم الملكية)",
    "clientAr": "المراسم الملكية",
    "scopeEn": "Replacement of main water supply and irrigation pumps at Diriyah Conference Palace.",
    "scopeAr": "استبدال مضخات المياه الرئيسية ومضخات الزراعة بقصر الدرعية للمؤتمرات.",
    "completionState": "neutral",
    "sourceStatusInternal": "conflicting-ongoing-and-cert",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "On-Going Gov (#07) & Initial Handover",
        "pages": [
          211,
          251
        ],
        "itemNo": "Gov-OG-07"
      }
    ]
  },
  {
    "id": "82",
    "code": "PRJ-82",
    "slug": "kfupm-desalination-pumps-well-spare-parts-pq2026",
    "legacyOrder": 82,
    "nameEn": "KFUPM — Desalination Plant Pumps & Well Spare Parts Supply & Installation",
    "nameAr": "توريد وتركيب مضخات لمحطات التحلية وقطع غيار للآبار – جامعة الملك فهد للبترول والمعادن",
    "cityKey": "dammam-khobar",
    "locationEn": "Dhahran, Eastern Province, Saudi Arabia",
    "locationAr": "الظهران – المنطقة الشرقية، المملكة العربية السعودية",
    "products": [
      "Desalination Pumps & Well Spare Parts"
    ],
    "applicationsEn": [
      "Desalination & Well Support"
    ],
    "applicationsAr": [
      "محطات التحلية وقطع غيار الآبار"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Pending Current Status Verification: Listed on p.251 (#08).",
    "auditNoteAr": "قيد التحقق من الحالة الحالية: ورد في ص251 بند 08.",
    "sectorCategory": "education",
    "workScopes": [
      "pumps",
      "maintenance-om"
    ],
    "divisions": [
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "King Fahd University of Petroleum & Minerals (KFUPM)",
    "clientAr": "جامعة الملك فهد للبترول والمعادن",
    "scopeEn": "Supply and installation of pumps for desalination stations and spare parts for wells at KFUPM.",
    "scopeAr": "توريد وتركيب مضخات لمحطات التحلية وقطع غيار للآبار بجامعة الملك فهد للبترول والمعادن.",
    "completionState": "neutral",
    "sourceStatusInternal": "ongoing-list-p251",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "On-Going Government Projects (2026 PQ)",
        "pages": [
          251
        ],
        "itemNo": "Gov-OG-08"
      }
    ]
  },
  {
    "id": "83",
    "code": "PRJ-83",
    "slug": "jeddah-intelligence-building-hvac-system",
    "legacyOrder": 83,
    "nameEn": "Jeddah Intelligence Building — HVAC System Replacement Project",
    "nameAr": "مشروع مبنى الاستخبارات – جدة (استبدال نظام التكييف)",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "products": [
      "Central Air Conditioning Systems"
    ],
    "applicationsEn": [
      "HVAC Replacement",
      "MEP Contracting"
    ],
    "applicationsAr": [
      "استبدال نظام التكييف المركزي",
      "الأعمال الكهروميكانيكية"
    ],
    "applicationCategories": [
      "hvac"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "mep"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Makkah Region Technical Support Directorate",
    "clientAr": "إدارة الإسناد الفني بمنطقة مكة المكرمة",
    "consultantEn": "Engineering Directorate",
    "consultantAr": "الإدارة الهندسية",
    "scopeEn": "Central air-conditioning replacement at the Jeddah facility.",
    "scopeAr": "مشروع مبنى الاستخبارات – جدة / استبدال نظام التكييف.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Projects Executed Last 3 Years (#2) & Completion",
        "pages": [
          235,
          252
        ],
        "itemNo": "3Y-02"
      }
    ]
  },
  {
    "id": "84",
    "code": "PRJ-84",
    "slug": "sorouh-steel-factory-industrial-phase-3",
    "legacyOrder": 84,
    "nameEn": "Sorouh Steel Factory — Industrial City Phase 3",
    "nameAr": "مشروع مصنع صروح للحديد – المدينة الصناعية المرحلة الثالثة",
    "cityKey": "jeddah",
    "locationEn": "3rd Industrial City, Jeddah, Saudi Arabia",
    "locationAr": "الصناعية المرحلة الثالثة، جدة",
    "products": [
      "Industrial Plant Engineering Systems"
    ],
    "applicationsEn": [
      "Industrial Facilities"
    ],
    "applicationsAr": [
      "المنشآت الصناعية"
    ],
    "applicationCategories": [
      "fire-fighting",
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Source table (p.252 #3) specifies 'الصناعية المرحلة الثالثة' (3rd Industrial City) with Hijazi Consulting; exact work breakdown not detailed in table cell.",
    "auditNoteAr": "ورد اسم المشروع والاستشاري والموقع (الصناعية المرحلة الثالثة) في جدول ص252 بند 3 دون تفصيل إضافي لنطاق العمل في الجدول.",
    "sectorCategory": "industrial",
    "workScopes": [
      "industrial-works",
      "mep"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": false,
    "clientEn": "Sorouh Steel Factory",
    "clientAr": "مصنع صروح للحديد",
    "consultantEn": "Hijazi Engineering Consultants",
    "consultantAr": "حجازي للاستشارات",
    "scopeEn": "Completed industrial factory project in Industrial City Phase 3.",
    "scopeAr": "مشروع مصنع صروح للحديد بالصناعية المرحلة الثالثة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Projects Executed Last 3 Years",
        "pages": [
          252
        ],
        "itemNo": "3Y-03"
      }
    ]
  },
  {
    "id": "85",
    "code": "PRJ-85",
    "slug": "kfu-underground-water-tanks-project",
    "legacyOrder": 85,
    "nameEn": "King Faisal University — Underground Water Tanks Project",
    "nameAr": "مشروع جامعة الملك فيصل – خزانات أرضية",
    "cityKey": "al-ahsa",
    "locationEn": "Al-Ahsa, Eastern Province, Saudi Arabia",
    "locationAr": "جامعة الملك فيصل – الأحساء، المنطقة الشرقية",
    "products": [
      "Underground Water Reservoirs"
    ],
    "applicationsEn": [
      "Water Infrastructure & Storage"
    ],
    "applicationsAr": [
      "خزانات المياه الأرضية والبنية التحتية"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "education",
    "workScopes": [
      "civil-construction",
      "pumping-stations"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "King Faisal University",
    "clientAr": "جامعة الملك فيصل",
    "consultantEn": "Eastern Region — Projects Management Directorate",
    "consultantAr": "الشرقية – إدارة المشاريع",
    "scopeEn": "Underground water storage tanks project at King Faisal University campus.",
    "scopeAr": "مشروع جامعة الملك فيصل – خزانات أرضية.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Projects Executed Last 3 Years",
        "pages": [
          252
        ],
        "itemNo": "3Y-06"
      }
    ]
  },
  {
    "id": "86",
    "code": "PRJ-86",
    "slug": "mod-minister-office-jeddah-chillers-replacement",
    "legacyOrder": 86,
    "nameEn": "Ministry of Defense — Office of Minister of Defense Jeddah Chillers Replacement",
    "nameAr": "مشروع استبدال وحدات التكييف المركزي بمكتب سمو وزير الدفاع – جدة",
    "cityKey": "jeddah",
    "locationEn": "Jeddah, Saudi Arabia",
    "locationAr": "جدة، المملكة العربية السعودية",
    "products": [
      "Central Chiller Units #5 & #6"
    ],
    "applicationsEn": [
      "HVAC Chiller Replacement",
      "MEP Contracting"
    ],
    "applicationsAr": [
      "التكييف المركزي واستبدال الشيلرات",
      "الأعمال الكهروميكانيكية"
    ],
    "applicationCategories": [
      "hvac"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "defense-security",
    "workScopes": [
      "mep"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Ministry of Defense — General Directorate of Military Works (Western Branch)",
    "clientAr": "وزارة الدفاع – الإدارة العامة للأشغال العسكرية (مكتب سمو وزير الدفاع بجدة)",
    "consultantEn": "Ministry of Defense Supervision Directorate",
    "consultantAr": "وزارة الدفاع / إدارة الإشراف على تنفيذ المنشآت",
    "scopeEn": "Replacement of central air-conditioning chiller units No. 5 and No. 6 at the Office of HRH the Minister of Defense in Jeddah.",
    "scopeAr": "استبدال وحدات التكييف المركزي الشيلر رقم (5) و(6) بمكتب سمو وزير الدفاع بجدة.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Projects Executed Last 3 Years (#7) & Completion",
        "pages": [
          241,
          242,
          252
        ],
        "itemNo": "3Y-07"
      }
    ]
  },
  {
    "id": "87",
    "code": "PRJ-87",
    "slug": "king-saud-university-riyadh-project",
    "legacyOrder": 87,
    "nameEn": "King Saud University — Riyadh Project",
    "nameAr": "مشروع جامعة الملك سعود – الرياض",
    "cityKey": "riyadh",
    "locationEn": "Riyadh, Saudi Arabia",
    "locationAr": "الرياض، المملكة العربية السعودية",
    "products": [
      "University Campus Systems"
    ],
    "applicationsEn": [
      "Higher Education Campus"
    ],
    "applicationsAr": [
      "مشاريع التعليم العالي"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Source table (p.252 #13) provides project title, location (Riyadh), and consultant (Al Rajhi Group) without detailed equipment list.",
    "auditNoteAr": "ورد اسم المشروع والموقع والاستشاري في جدول ص252 بند 13 دون تفصيل للمعدات في الجدول.",
    "sectorCategory": "education",
    "workScopes": [
      "mep",
      "pumps"
    ],
    "divisions": [
      "park-contracting",
      "park-pumps"
    ],
    "isGovernment": true,
    "clientEn": "King Saud University",
    "clientAr": "جامعة الملك سعود",
    "consultantEn": "Al Rajhi Group",
    "consultantAr": "مجموعة الراجحي",
    "scopeEn": "Completed campus project at King Saud University in Riyadh.",
    "scopeAr": "مشروع جامعة الملك سعود بالرياض.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Projects Executed Last 3 Years",
        "pages": [
          252
        ],
        "itemNo": "3Y-13"
      }
    ]
  },
  {
    "id": "88",
    "code": "PRJ-88",
    "slug": "presidency-of-royal-guard-central-hvac",
    "legacyOrder": 88,
    "nameEn": "Presidency of Royal Guard — Central Air Conditioning Supply & Installation",
    "nameAr": "مشروع رئاسة الحرس الملكي – توريد وتركيب وحدات تكييف مركزي",
    "cityKey": "unspecified-ksa",
    "locationEn": "Saudi Arabia",
    "locationAr": "المملكة العربية السعودية",
    "products": [
      "Central Air Conditioning Units"
    ],
    "applicationsEn": [
      "HVAC Supply & Installation",
      "MEP Works"
    ],
    "applicationsAr": [
      "توريد وتركيب وحدات تكييف مركزي"
    ],
    "applicationCategories": [
      "hvac"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Date '01/11/2026' appears in the Status column on p.252 #27; verify whether completion or scheduled handover date.",
    "auditNoteAr": "ورد التاريخ 01/11/2026 في عمود الحالة بجدول ص252 بند 27.",
    "sectorCategory": "defense-security",
    "workScopes": [
      "mep"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Presidency of Royal Guard",
    "clientAr": "رئاسة الحرس الملكي",
    "consultantEn": "Engineering Directorate — Royal Guard",
    "consultantAr": "الإدارة الهندسية – الحرس الملكي",
    "scopeEn": "Supply and installation of central air-conditioning units for the Presidency of the Royal Guard.",
    "scopeAr": "توريد وتركيب وحدات تكييف مركزي لصالح رئاسة الحرس الملكي.",
    "executionPeriod": "01/11/2026",
    "completionState": "neutral",
    "sourceStatusInternal": "dated-01-11-2026-p252",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Projects Executed Last 3 Years",
        "pages": [
          252
        ],
        "itemNo": "3Y-27"
      }
    ]
  },
  {
    "id": "89",
    "code": "PRJ-89",
    "slug": "saudi-water-authority-al-lith-station-3140-transfer-pumps",
    "legacyOrder": 89,
    "nameEn": "Saudi Water Authority — Al-Lith Station No. 3140 Transfer Pumps",
    "nameAr": "الهيئة السعودية للمياه – توريد وتركيب وتشغيل مضخات النقل بالليث (محطة رقم 3140)",
    "cityKey": "al-lith",
    "locationEn": "Al-Lith, Makkah Region, Saudi Arabia",
    "locationAr": "الليث – منطقة مكة المكرمة، المملكة العربية السعودية",
    "products": [
      "Water Transfer Pumps"
    ],
    "applicationsEn": [
      "Water Transfer",
      "Testing & Commissioning"
    ],
    "applicationsAr": [
      "مضخات نقل المياه",
      "التركيب والتشغيل"
    ],
    "applicationCategories": [
      "water-transfer"
    ],
    "image": "",
    "imageWidth": 0,
    "imageHeight": 0,
    "hasPhoto": false,
    "images": [],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "verified",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "pumps",
      "pumping-stations"
    ],
    "divisions": [
      "park-pumps",
      "park-contracting"
    ],
    "isGovernment": true,
    "clientEn": "Saudi Water Authority (الهيئة السعودية للمياه)",
    "clientAr": "الهيئة السعودية للمياه",
    "scopeEn": "Supply, installation, testing, and commissioning of water transfer pumps at Station No. 3140 in Al-Lith.",
    "scopeAr": "توريد وتركيب وتشغيل مضخات النقل بمحطة رقم 3140 في الليث.",
    "executionPeriod": "2024",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Completion Certificate & Last 3Y (#28)",
        "pages": [
          229,
          255
        ],
        "itemNo": "Cert-229 / 3Y-28"
      }
    ]
  },
  {
    "id": "90",
    "code": "PRJ-90",
    "slug": "mep-underground-cabling-termination-lighting-post",
    "legacyOrder": 90,
    "nameEn": "Underground Power Cabling, Termination & Lighting Post Works",
    "nameAr": "أعمال تمديد الكابلات الأرضية وأعمدة الإنارة والتوصيلات الكهربائية",
    "cityKey": "unspecified-ksa",
    "locationEn": "Saudi Arabia",
    "locationAr": "المملكة العربية السعودية",
    "products": [
      "Underground Power Conduits & Lighting Feeds"
    ],
    "applicationsEn": [
      "Electrical Infrastructure",
      "Trenching & Cabling"
    ],
    "applicationsAr": [
      "البنية التحتية الكهربائية",
      "حفر وتمديد الكابلات"
    ],
    "applicationCategories": [
      "pressure-boosting"
    ],
    "image": "/images/projects/pq2026/mep-cabling-01-trench-lighting.webp",
    "imageWidth": 1817,
    "imageHeight": 866,
    "hasPhoto": true,
    "images": [
      {
        "src": "/images/projects/pq2026/mep-cabling-01-trench-lighting.webp",
        "width": 1817,
        "height": 866,
        "altEn": "Underground electrical cabling and trenching works",
        "altAr": "أعمال تمديد الكابلات الكهربائية الأرضية",
        "pdfPage": 266
      }
    ],
    "sourceUrl": "https://park.com.sa",
    "featured": false,
    "auditStatus": "needs-review",
    "auditNoteEn": "Album page 266 ('TERMINATION & LIGHTING POST') has no explicit project title or client printed; preserved as standalone documented electrical infrastructure scope without attributing to an unverified client.",
    "auditNoteAr": "توثق الصفحة 266 أعمال تمديد كابلات وإنارة دون طباعة اسم العميل على الصفحة، لذا عُرضت بصفة مستقلة دون نسبها لجهة غير مؤكدة.",
    "sectorCategory": "infrastructure",
    "workScopes": [
      "mep",
      "civil-construction"
    ],
    "divisions": [
      "park-contracting"
    ],
    "isGovernment": false,
    "scopeEn": "Underground trenching, multi-duct red power cable pulling over rollers, electrical termination, and lighting post infrastructure documented by United Park Co. for Electromechanical.",
    "scopeAr": "أعمال الحفر والخنادق وتمديد حزم الكابلات الكهربائية الأرضية وتوصيلات أعمدة الإنارة الموثقة ضمن أعمال شركة بارك المتحدة للإلكتروميكانيك.",
    "completionState": "completed",
    "sourceStatusInternal": "completed-in-source",
    "sources": [
      {
        "doc": "pq-2026",
        "section": "Project Album",
        "pages": [
          266
        ],
        "itemNo": "Album-266"
      }
    ]
  }
];
