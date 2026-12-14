export interface SectorInfo {
  id: "park-pumps" | "park-contracting" | "park-real-estate";
  code: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  shortNameEn: string;
  shortNameAr: string;
  taglineEn: string;
  taglineAr: string;
  descriptionEn: string;
  descriptionAr: string;
  highlightsEn: string[];
  highlightsAr: string[];
  image: string;
  imageNoteEn?: string;
}

export interface PartnerInfo {
  id: string;
  name: string;
  roleEn: string;
  roleAr: string;
  summaryEn: string;
  summaryAr: string;
  logo?: string;
  darkLogoBg?: boolean;
}

export interface ClientInfo {
  id: string;
  nameEn: string;
  nameAr: string;
  categoryEn: string;
  categoryAr: string;
  badgeEn?: string;
  badgeAr?: string;
  logo: string;
}

export const BRAND_TOKENS = {
  primaryNavy: "#244976",
  deepNavy: "#0F2036",
  slateSteel: "#767E80",
  metallicSilver: "#B4B8BB",
  brushedPlatinum: "#E2E4E3",
} as const;

export const COMPANY_INFO = {
  nameEn: "United Park Group",
  legalNameEn: "United Park Co.",
  nameAr: "مجموعة بارك المتحدة",
  legalNameAr: "شركة بارك المتحدة",
  establishedYear: "1989",
  originCityEn: "Jeddah, Saudi Arabia",
  originCityAr: "جدة، المملكة العربية السعودية",
  citiesEn: [
    "Jeddah",
    "Makkah",
    "Madinah",
    "Riyadh",
    "Khobar / Dammam",
    "Buraidah",
    "Abha",
    "Arar",
    "Sharoura",
    "Yanbu",
    "Al-Qunfudah",
    "Jazan",
    "KAEC",
  ],
  citiesAr: [
    "جدة",
    "مكة المكرمة",
    "المدينة المنورة",
    "الرياض",
    "الخبر / الدمام",
    "بريدة",
    "أبها",
    "عرعر",
    "شرورة",
    "ينبع",
    "القنفذة",
    "جازان",
    "مدينة الملك عبدالله الاقتصادية",
  ],
  addressEn:
    "Hammouri Building, Azizeyyah District, Al-Baldiyah Street, Jeddah, Saudi Arabia",
  addressAr:
    "مبنى الحموري، حي العزيزية، شارع البلدية، جدة، المملكة العربية السعودية",
  phone: "+966 12 6604411",
  email: "info@park.com.sa",
  socials: [
    { label: "LinkedIn", href: "https://sa.linkedin.com/company/united-park-co-ltd" },
    { label: "Instagram", href: "https://www.instagram.com/united_park_co" },
    { label: "YouTube", href: "https://www.youtube.com/@united_park_co" },
    { label: "Facebook", href: "https://www.facebook.com/unitedparkco" },
  ],
  whoWeAreEn:
    "Since its establishment on the west coast of Saudi Arabia in Jeddah in 1989, United Park Group has pursued a clear engineering mission: delivering fully integrated solutions for water pumping systems, electromechanical infrastructure, and strategic real estate assets backed by dependable nationwide lifecycle service.",
  whoWeAreAr:
    "منذ تأسيسها على الساحل الغربي للمملكة العربية السعودية في مدينة جدة عام 1989، التزمت مجموعة بارك المتحدة بتقديم حلول هندسية متكاملة تشمل أنظمة ضخ المياه، والمقاولات العامة والأعمال الكهروميكانيكية، والاستثمار والتطوير العقاري، مدعومةً بخدمات ما بعد البيع والصيانة الشاملة في مختلف مناطق المملكة.",
  historyEn:
    "United Park was founded with a foundational commitment to spare clients the operational burden of coordinating multiple separate contractors to specify, supply, install, commission, and maintain their systems. Starting in Jeddah and expanding across Riyadh, the Eastern Province, Makkah, Madinah, Buraidah, Yanbu, Qunfudah, Abha, Arar, Sharoura, and Jazan, our multi-disciplinary engineering teams evaluate geographic factors, water properties, and project requirements to provide tailored, long-lasting solutions.",
  historyAr:
    "انطلقت الشركة من جدة عام 1989 بهدف رئيسي يتمثل في تجنيب العملاء عناء التعامل مع جهات متعددة لتوريد وتركيب وتشغيل وصيانة أنظمتهم. وتوسع حضورنا الميداني ليشمل الرياض والمنطقة الشرقية ومكة المكرمة والمدينة المنورة وبريدة وينبع والقنفذة وأبها وعرعر وشرورة وجازان، عبر فرق هندسية متخصصة تدرس العوامل الجغرافية وطبيعة المشروع لتقديم حلول مستدامة وموثوقة.",
  missionEn:
    "To supply the world’s leading pumping systems, electromechanical engineering solutions, and fire protection technologies that guarantee safety and operational excellence at competitive value, backed by certified technical support to ensure total client satisfaction.",
  missionAr:
    "توريد أفضل العلامات العالمية في أنظمة ضخ المياه والحلول الكهروميكانيكية وتقنيات مكافحة الحريق بما يضمن السلامة والاعتمادية التشغيلية بقيمة تنافسية، مع توفير الدعم الفني المعتمد وخدمات ما بعد البيع لتحقيق أعلى مستويات رضا العملاء.",
  visionEn:
    "To be recognized as the Kingdom’s premier engineering partner and supplier of advanced water pumping systems, integrated contracting, and visionary real estate investments.",
  visionAr:
    "أن نكون الشريك الهندسي الرائد والمورد المعتمد لأنظمة ضخ المياه المتقدمة، والمقاولات المتكاملة، والاستثمارات العقارية النوعية في المملكة العربية السعودية.",
};

export const GROUP_SECTORS: SectorInfo[] = [
  {
    id: "park-pumps",
    code: "01",
    slug: "park-pumps",
    nameEn: "Park Water Pumping Solutions & Systems Company",
    nameAr: "شركة بارك لحلول وأنظمة ضخ المياه",
    shortNameEn: "Park Pumps",
    shortNameAr: "بارك لضخ المياه",
    taglineEn:
      "Authorized providers of world-class water pumping systems, pressure boosting, water treatment, and fluid engineering.",
    taglineAr:
      "موردون معتمدون لكبرى العلامات العالمية في أنظمة ضخ المياه، وتعزيز الضغط، ومعالجة المياه، والحلول الهيدروليكية المتطورة.",
    descriptionEn:
      "Specialized electromechanical provider and authorized distributor for Grundfos, Reflex, Ameriflo, and Wilo, delivering comprehensive water applications, original spare parts inventory, testing & commissioning, and mobile workshop maintenance.",
    descriptionAr:
      "الذراع المتخصص في الأنظمة الكهروميكانيكية والموزع المعتمد لمضخات غروندفوس (Grundfos)، وحلول ريفلكس (Reflex)، ومضخات أميريفلو (Ameriflo)، وفيلو (Wilo)، مع مخزون متكامل لقطع الغيار الأصلية، وورش صيانة متنقلة، وخدمات الاختبار والتشغيل الميداني.",
    highlightsEn: [
      "Water Boosting, Chilled Water HVAC & Wastewater Pumps",
      "UL/FM Certified Fire Protection Pumping Skids",
      "Expansion Vessels, Pressure Maintenance & Degassing",
      "Mobile Service Fleet & Rapid Field Support",
    ],
    highlightsAr: [
      "مضخات تعزيز الضغط، والتكييف والتبريد، والصرف الصحي",
      "مجموعات ضخ مكافحة الحريق المعتمدة عالمياً (UL/FM)",
      "أوعية التمدد وتثبيت الضغط وإزالة الفقاعات الغازية",
      "أسطول صيانة متنقل وخدمات دعم ميداني سريعة",
    ],
    image: "/images/sectors/pumps-vertical.jpg",
    imageNoteEn:
      "Displaying verified high-durability vertical multistage booster pump from corporate archives.",
  },
  {
    id: "park-contracting",
    code: "02",
    slug: "park-contracting",
    nameEn: "Park General Contracting & Electromechanical Company",
    nameAr: "شركة بارك للمقاولات العامة والإلكتروميكانيكا",
    shortNameEn: "Park Contracting",
    shortNameAr: "بارك للمقاولات",
    taglineEn:
      "Delivering turnkey infrastructure, civil construction, and advanced electromechanical engineering across Saudi Arabia.",
    taglineAr:
      "تنفيذ مشاريع البنية التحتية المتكاملة، والإنشاءات المدنية، والأعمال الكهروميكانيكية المتقدمة في مختلف مناطق المملكة.",
    descriptionEn:
      "Committed to the highest standards of engineering precision, quality assurance, and project delivery—executing major public and private sector works from preliminary groundbreak to turnkey handover.",
    descriptionAr:
      "نلتزم بأعلى معايير الدقة الهندسية وضبط الجودة والسلامة لتنفيذ المشاريع الكبرى بكفاءة عالية، بدءاً من أعمال البنية التحتية والشبكات وحتى التسليم النهائي للمشروع.",
    highlightsEn: [
      "Infrastructure & Turnkey Civil Construction",
      "Integrated Electromechanical & MEP Systems",
      "Industrial Plants, Pumping Stations & Utility Networks",
      "Strict Quality Control & Safety Compliance",
    ],
    highlightsAr: [
      "تنفيذ مشاريع البنية التحتية والإنشاءات المتكاملة",
      "الأعمال الكهروميكانيكية وشبكات الإلكتروميكانيك (MEP)",
      "محطات الضخ والمنشآت الصناعية والمرافق العامة",
      "الالتزام الصارم بمعايير الجودة والسلامة المهنية",
    ],
    image: "/images/sectors/contracting.jpg",
  },
  {
    id: "park-real-estate",
    code: "03",
    slug: "park-real-estate",
    nameEn: "Park Real Estate Investment & Development Company",
    nameAr: "شركة بارك للاستثمار والتطوير العقاري",
    shortNameEn: "Park Real Estate",
    shortNameAr: "بارك للعقار",
    taglineEn:
      "Developing strategic commercial, industrial, and residential assets aligned with Saudi Vision 2030.",
    taglineAr:
      "تطوير واستثمار الأصول العقارية التجارية والصناعية والسكنية الاستراتيجية بما يواكب مستهدفات رؤية السعودية 2030.",
    descriptionEn:
      "Focused on high-yield real estate investments and modern community developments across key urban and economic hubs in the Kingdom, driving sustainable urban transformation and long-term asset value.",
    descriptionAr:
      "تركز الشركة على الاستثمار العقاري وتطوير الأصول التجارية والصناعية والمجتمعات العمرانية في المراكز الاقتصادية الحيوية بالمملكة، بما يسهم في التحول العمراني المستدام وتعظيم قيمة الأصول.",
    highlightsEn: [
      "Commercial Assets & Logistics Park Development",
      "Strategic Industrial Facilities & Infrastructure",
      "High-Value Residential Communities",
      "Asset Management Aligned with Vision 2030",
    ],
    highlightsAr: [
      "تطوير الأصول التجارية والمجمعات اللوجستية",
      "المنشآت والمرافق الصناعية الاستراتيجية",
      "المشاريع السكنية والتجمعات العمرانية الراقية",
      "إدارة واستثمار الأصول المتوافقة مع رؤية 2030",
    ],
    image: "/images/sectors/real-estate.jpg",
  },
];

export const ENGINEERING_APPLICATIONS = [
  {
    code: "01",
    titleEn: "Pressure Boosting & Water Supply",
    titleAr: "أنظمة تعزيز الضغط وتغذية المياه",
    descEn:
      "Engineered hydro-booster sets, multi-stage vertical pumps, and control panels for high-rise towers, hospitals, airports, and sports complexes.",
    descAr:
      "مجموعات ضخ معززة ومضخات رأسية متعددة المراحل مصممة للأبراج العالية والمستشفيات والمطارات والمدن الرياضية والمجمعات الكبرى.",
  },
  {
    code: "02",
    titleEn: "Drainage, Sewage & Wastewater",
    titleAr: "حلول الصرف الصحي وتصريف المياه",
    descEn:
      "Submersible drainage, grinder, and heavy-duty sewage transport pumps built for municipal networks, treatment facilities, and building basements.",
    descAr:
      "مضخات غاطسة، وقاطعات، ومضخات صرف ثقيلة لنقل مياه الصرف الصحي وشبكات البلديات ومحطات المعالجة وأقبية المباني.",
  },
  {
    code: "03",
    titleEn: "Cooling & HVAC Circulation",
    titleAr: "أنظمة التبريد والتكييف المركزي (HVAC)",
    descEn:
      "Chilled-water in-line and horizontal split-case pumps, circulators, and expansion tanks supporting commercial, industrial, and campus cooling.",
    descAr:
      "مضخات سحب أفقي، ومضخات تدوير المياه المبردة، وأوعية التمدد لدعم منظومات التكييف المركزي والمجمعات الطبية والتعليمية.",
  },
  {
    code: "04",
    titleEn: "Fire Protection Pumping Systems (UL/FM)",
    titleAr: "أنظمة ومجموعات ضخ مكافحة الحريق المعتمدة",
    descEn:
      "Certified split-case, vertical in-line, and turbine fire pumps driven by electric motors or diesel engines with vibration isolation cradles.",
    descAr:
      "وحدات ضخ معتمدة عالمياً (UL/FM) بمحركات كهربائية أو محركات ديزل مع شاسيه عزل الاهتزازات لحماية الأرواح والمنشآت.",
  },
  {
    code: "05",
    titleEn: "Water Treatment, Dosing & Desalination",
    titleAr: "معالجة وتحلية وتنقية المياه والجرعات",
    descEn:
      "Precision chemical dosing, filtration, water hammer arrestors, and high-pressure pumping systems for purification plants and wells.",
    descAr:
      "أنظمة الجرعات الكيميائية، وموانع المطرقة المائية، والترشيح، والضخ عالي الضغط لمحطات التنقية وآبار المياه العميقة.",
  },
  {
    code: "06",
    titleEn: "Pressure Vessels, Degassing & Expansion",
    titleAr: "أوعية التمدد وتثبيت الضغط وإزالة الغازات",
    descEn:
      "Reflex diaphragm vessels, compressor pressurization units, and microbubble separators safeguarding network integrity and longevity.",
    descAr:
      "أوعية التمدد الغشائية، ووحدات الحفاظ على الضغط التلقائية، وفواصل الهواء والفقاعات لحماية الشبكات المغلقة من التآكل والأعطال.",
  },
];

export const CLIENT_COMMITMENTS = [
  {
    code: "01",
    titleEn: "Technical Engineering Consultation",
    titleAr: "الاستشارة الهندسية الأولية المتخصصة",
    descEn:
      "Our engineering team analyzes geographic location, water characteristics, salinity, and occupancy parameters to specify the precise system before procurement.",
    descAr:
      "يقوم فريقنا الهندسي بدراسة الموقع الجغرافي، ونوعية المياه، ومعدلات الاستهلاك لتحديد النظام الأنسب وتفادي التكاليف التشغيلية الزائدة.",
  },
  {
    code: "02",
    titleEn: "Testing, Commissioning & Certification",
    titleAr: "الفحص والاختبار والتشغيل الميداني",
    descEn:
      "Rigorous on-site testing and commissioning by certified specialists ensuring every pump and system performs at peak energy efficiency and safety.",
    descAr:
      "إجراء اختبارات تشغيلية ميدانية شاملة لكافة مكونات المنظومة للتأكد من جاهزيتها الكاملة وكفاءة استهلاك الطاقة ومطابقتها للمواصفات.",
  },
  {
    code: "03",
    titleEn: "Mobile Service Fleet & Rapid Response",
    titleAr: "أسطول الصيانة المتنقل والتدخل السريع",
    descEn:
      "Equipped mobile workshop vehicles and trained technicians dedicated to diagnosing and resolving field service inquiries promptly.",
    descAr:
      "سيارات ورشة متنقلة مجهزة بأحدث أدوات الفحص وكوادر فنية متخصصة لتشخيص الأعطال وتقديم الحلول الميدانية بسرعة وكفاءة.",
  },
  {
    code: "04",
    titleEn: "Genuine Spare Parts Inventory",
    titleAr: "مخزون قطع الغيار الأصلية ومجموعات الصيانة",
    descEn:
      "Comprehensive inventory of original manufacturer components and service kits to maximize pump uptime and protect client investments.",
    descAr:
      "مخزون محلي متكامل من قطع الغيار الأصلية المعتمدة ومجموعات الصيانة الدورية لتأمين استمرارية التشغيل دون توقف.",
  },
];

export const PARTNERS: PartnerInfo[] = [
  {
    id: "grundfos",
    name: "Grundfos",
    roleEn: "Authorized Distributor & Technical Service Partner",
    roleAr: "موزع رسمي وشريك صيانة معتمد",
    summaryEn:
      "World's leading pump manufacturer delivering energy-efficient booster sets, circulators, vertical multistage pumps, and wastewater technology.",
    summaryAr:
      "الشركة العالمية الرائدة في صناعة المضخات وأنظمة تعزيز الضغط وتدوير المياه المبردة ومعالجة الصرف الصحي مع وكالة صيانة معتمدة بالمملكة.",
    logo: "/images/partners/v2/grundfos.png",
  },
  {
    id: "reflex",
    name: "Reflex Winkelmann GmbH",
    roleEn: "Authorized Strategic Partner",
    roleAr: "شريك استراتيجي معتمد",
    summaryEn:
      "German engineering leader in diaphragm expansion vessels, automated pressurization units, vacuum spray degassing, and water treatment systems.",
    summaryAr:
      "الشركة الألمانية الرائدة عالمياً في أوعية التمدد الغشائية، ووحدات تثبيت الضغط التلقائية، وإزالة الغازات المذابة لحماية شبكات المباني.",
    logo: "/images/partners/reflex.png",
  },
  {
    id: "ameriflo",
    name: "Ameriflo",
    roleEn: "Authorized Fire Protection & Systems Partner",
    roleAr: "شريك أنظمة مكافحة الحريق والضخ المجمعة",
    summaryEn:
      "US global manufacturer of UL-listed and FM-approved electric and diesel fire pumps, vertical turbines, and 3D pre-engineered GENESYS skids.",
    summaryAr:
      "مصنّع أمريكي متخصص في وحدات مكافحة الحريق الكهربائية والديزل المعتمدة دولياً (UL/FM) ومجموعات الضخ المجمعة مسبقاً (GENESYS).",
    logo: "/images/partners/ameriflo.jpg",
  },
  {
    id: "wilo",
    name: "Wilo",
    roleEn: "Authorized Pumping Systems Partner",
    roleAr: "شريك أنظمة الضخ الكهروميكانيكية المعتمد",
    summaryEn:
      "German manufacturer of premium pumps and smart pumping packages for building services, large-scale water management, and heavy industry.",
    summaryAr:
      "المصنّع الألماني للمضخات وأنظمة الضخ الذكية عالية الكفاءة للمباني الضخمة وشبكات المياه والقطاع الصناعي.",
    logo: "/images/partners/wilo.png",
  },
  {
    id: "schneider",
    name: "Schneider Electric",
    roleEn: "Controls & Automation Partner",
    roleAr: "شريك أنظمة التحكم والأتمتة الكهربائية",
    summaryEn:
      "Industrial automation, variable frequency drives (VFD), and electrical motor control centers (MCC) for smart, safe pump stations.",
    summaryAr:
      "حلول الأتمتة الصناعية، ومحولات التردد الذكية، ولوحات التحكم الكهربائية المتقدمة لتشغيل محطات الضخ بأعلى موثوقية وأمان.",
    logo: "/images/partners/schneider.png",
  },
  {
    id: "gws",
    name: "Global Water Solutions",
    roleEn: "Pressure Vessel & Water Storage Partner",
    roleAr: "شريك خزانات الضغط وتخزين المياه",
    summaryEn:
      "Global manufacturer of certified pressure tanks, composite diaphragm vessels, and potable water surge protection vessels.",
    summaryAr:
      "مصنّع معتمد لخزانات الضغط العالي، والأوعية المركبة، وحلول تخميد المطرقة المائية لشبكات المياه المنزلية والتجارية والصناعية.",
    logo: "/images/partners/v2/gws.png",
  },
  {
    id: "bristol-fire",
    name: "Bristol Fire Engineering",
    roleEn: "Authorized Fire Fighting Distributor",
    roleAr: "موزع معتمد لأنظمة مكافحة الحريق المعتمدة",
    summaryEn:
      "Authorized distributor for certified commercial and industrial fire fighting equipment, foam systems, and life safety solutions.",
    summaryAr:
      "موزع معتمد لأنظمة ومعدات الإطفاء ومكافحة الحريق التجارية والصناعية المعتمدة لسلامة المنشآت والمرافق العامة.",
    logo: "/images/partners/v2/bristol.png",
  },
];

export const CLIENTS: ClientInfo[] = [
  {
    id: "saudi-aramco",
    nameEn: "Saudi Aramco",
    nameAr: "أرامكو السعودية",
    categoryEn: "Energy & Infrastructure",
    categoryAr: "قطاع الطاقة والنفط والغاز",
    badgeEn: "National Flagship",
    badgeAr: "شريك وطني رائد",
    logo: "/images/clients/v2/aramco.png",
  },
  {
    id: "nwc",
    nameEn: "National Water Company (NWC)",
    nameAr: "شركة المياه الوطنية",
    categoryEn: "Water & Utilities",
    categoryAr: "قطاع المياه والمرافق العامة",
    badgeEn: "Public Utility",
    badgeAr: "المرافق العامة",
    logo: "/images/clients/v2/nwc.png",
  },
  {
    id: "el-seif",
    nameEn: "El Seif Engineering Contracting",
    nameAr: "السيف مهندسون مقاولون",
    categoryEn: "Major Contracting",
    categoryAr: "قطاع المقاولات الكبرى",
    badgeEn: "Tier-1 Contractor",
    badgeAr: "مقاول فئة أولى",
    logo: "/images/clients/v2/el-seif.png",
  },
  {
    id: "sec",
    nameEn: "Saudi Electricity Company (SEC)",
    nameAr: "الشركة السعودية للكهرباء",
    categoryEn: "Power & Utilities",
    categoryAr: "قطاع الطاقة والكهرباء",
    badgeEn: "National Grid",
    badgeAr: "الشبكة الوطنية",
    logo: "/images/clients/v2/sec.png",
  },
  {
    id: "modon",
    nameEn: "MODON — Saudi Authority for Industrial Cities",
    nameAr: "الهيئة السعودية للمدن الصناعية ومناطق التقنية (مدن)",
    categoryEn: "Industrial Cities",
    categoryAr: "المدن الصناعية ومناطق التقنية",
    badgeEn: "Industrial Authority",
    badgeAr: "جهة حكومية صناعية",
    logo: "/images/clients/v2/modon.png",
  },
  {
    id: "sbg",
    nameEn: "Saudi Binladin Group (SBG)",
    nameAr: "مجموعة بن لادن السعودية",
    categoryEn: "Mega Infrastructure",
    categoryAr: "مشاريع البنية التحتية والإنشاءات الكبرى",
    badgeEn: "Mega Projects",
    badgeAr: "المشاريع الكبرى",
    logo: "/images/clients/v2/sbg.png",
  },
  {
    id: "al-fouzan",
    nameEn: "Al Fouzan Trading & General Construction Co.",
    nameAr: "شركة الفوزان للتجارة والمقاولات العامة",
    categoryEn: "General Contracting & Healthcare",
    categoryAr: "المقاولات العامة والمنشآت الطبية",
    badgeEn: "Strategic Client",
    badgeAr: "عميل استراتيجي",
    logo: "/images/clients/v2/al-fouzan.png",
  },
  {
    id: "rabya",
    nameEn: "Rabya General Contractors",
    nameAr: "شركة رابية للتجارة والمقاولات",
    categoryEn: "Infrastructure & Landscaping",
    categoryAr: "مشاريع البنية التحتية والبيئة",
    badgeEn: "Corporate Client",
    badgeAr: "عميل مؤسسي",
    logo: "/images/clients/v2/rabya.png",
  },
  {
    id: "acc",
    nameEn: "Al Arrab Contracting Co. (ACC)",
    nameAr: "شركة العراب للمقاولات",
    categoryEn: "Civil & Commercial Engineering",
    categoryAr: "الهندسة المدنية والمنشآت التجارية",
    badgeEn: "Tier-1 Contractor",
    badgeAr: "مقاول رئيسي",
    logo: "/images/clients/v2/acc.png",
  },
  {
    id: "nesma",
    nameEn: "Nesma & Partners",
    nameAr: "نسما وشركاهم للمقاولات",
    categoryEn: "Infrastructure & Heavy Civil",
    categoryAr: "المقاولات الإنشائية والبنية التحتية",
    badgeEn: "Strategic Alliance",
    badgeAr: "تحالف استراتيجي",
    logo: "/images/clients/v2/nesma.png",
  },
  {
    id: "kau",
    nameEn: "King Abdulaziz University",
    nameAr: "جامعة الملك عبد العزيز",
    categoryEn: "Higher Education & Medical Campus",
    categoryAr: "التعليم العالي والمدينة الطبية الجامعية",
    badgeEn: "Academic Institution",
    badgeAr: "صرح أكاديمي وطبي",
    logo: "/images/clients/v2/kau.png",
  },
  {
    id: "kfu",
    nameEn: "King Faisal University",
    nameAr: "جامعة الملك فيصل",
    categoryEn: "Higher Education & Campus Facilities",
    categoryAr: "التعليم العالي والمرافق الجامعية",
    badgeEn: "Academic Institution",
    badgeAr: "صرح تعليمي",
    logo: "/images/clients/v2/kfu.png",
  },
];
