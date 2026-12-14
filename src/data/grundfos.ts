export interface GrundfosSpecItem {
  labelAr: string;
  labelEn: string;
  valueAr: string;
  valueEn: string;
}

export interface GrundfosModelItem {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  typeAr: string;
  typeEn: string;
  summaryAr: string;
  summaryEn: string;
  image: string;
  width: number;
  height: number;
  altAr: string;
  altEn: string;
  profileSourceAr: string;
  profileSourceEn: string;
  specs: GrundfosSpecItem[];
  applicationsAr: string[];
  applicationsEn: string[];
}

export interface GrundfosFamilyCardData {
  id: string;
  familyCode: string;
  familyTitleAr: string;
  familyTitleEn: string;
  models: GrundfosModelItem[];
}

/**
 * Grundfos pump families and individual models strictly matched to
 * United Park Company Profile (pp. 9–10) and PQ 2026 Portfolio (pp. 10, 17–20).
 * No unverified numeric flow/head/power ratings are assumed.
 */
export const GRUNDFOS_FAMILIES: GrundfosFamilyCardData[] = [
  {
    id: "multistage-cr-cm",
    familyCode: "CR / CM",
    familyTitleAr: "مضخات الضغط العالي الرأسية والأفقية متعددة المراحل",
    familyTitleEn: "Vertical & Horizontal Multistage Centrifugal Pumps",
    models: [
      {
        id: "cr",
        code: "CR",
        nameAr: "مضخة طرد مركزي متعددة المراحل عمودية (CR)",
        nameEn: "Grundfos CR Vertical Multistage In-Line Pump",
        typeAr: "مضخة طرد مركزي رأسية متعددة المراحل على خط الأنابيب",
        typeEn: "Vertical Multistage Centrifugal In-Line",
        summaryAr:
          "عائلة مضخات رأسية متعددة المراحل مصممة لتوريد المياه والمعالجة والحلول الصناعية، وتشمل السوائل عالية الضغط أو الساخنة أو القابلة للاشتعال أو الأكّالة.",
        summaryEn:
          "Vertical, multistage, centrifugal in-line pump family for water supply, water treatment, and industrial solutions including high-pressure, hot, dangerous, flammable, and aggressive liquids.",
        image: "/images/pumps/grundfos/grundfos-cr.webp",
        width: 484,
        height: 1086,
        altAr: "مضخة جروندفوس CR طرد مركزي عمودية متعددة المراحل",
        altEn: "Grundfos CR vertical multistage centrifugal in-line pump",
        profileSourceAr: "بروفايل الشركة (ص 9) · ملف التأهيل 2026 (ص 17، 19، 20)",
        profileSourceEn: "Company Profile (p. 9) · 2026 PQ (pp. 17, 19, 20)",
        specs: [
          {
            labelAr: "التكوين الهيدروليكي",
            labelEn: "Configuration",
            valueAr: "مضخة طرد مركزي رأسية متعددة المراحل (In-Line)",
            valueEn: "Vertical multistage centrifugal in-line design",
          },
          {
            labelAr: "نطاق السوائل",
            labelEn: "Media Capability",
            valueAr: "المياه النظيفة والسوائل عالية الضغط أو الساخنة أو الأكّالة",
            valueEn: "Water, high-pressure, hot, flammable & aggressive liquids",
          },
          {
            labelAr: "الاعتماد المرجعي",
            labelEn: "Reference Installations",
            valueAr: "مستشفى الملك فيصل التخصصي، مول العرب، مدينة الملك عبدالله الرياضية",
            valueEn: "King Faisal Specialist Hospital, Mall of Arabia, King Abdullah Sports City",
          },
        ],
        applicationsAr: [
          "تعزيز الضغط وشبكات تغذية المياه",
          "محطات معالجة المياه",
          "العمليات الصناعية والسوائل الساخنة وعالية الضغط",
        ],
        applicationsEn: [
          "Water supply & pressure boosting",
          "Water treatment plants",
          "Industrial high-pressure & aggressive liquid transfer",
        ],
      },
      {
        id: "cm",
        code: "CM",
        nameAr: "مضخة متعددة المراحل أفقية مدمجة (CM / CME)",
        nameEn: "Grundfos CM / CME Horizontal Multistage Pump",
        typeAr: "مضخة متعددة المراحل أفقية مدمجة متعددة الأغراض",
        typeEn: "Horizontal Multistage Compact Pump",
        summaryAr:
          "مضخة أفقية متعددة المراحل ومعدّدة الاستخدامات للقطاع الصناعي وتعزيز ضغط المياه؛ مدمجة وهادئة وموثوقة للتركيب والتكامل مع الأنظمة الأخرى.",
        summaryEn:
          "Compact, noiseless, reliable, and flexible multi-purpose horizontal multistage pump built for industrial integration and water pressure boosting.",
        image: "/images/pumps/grundfos/grundfos-cm.webp",
        width: 1358,
        height: 1158,
        altAr: "مضخة جروندفوس CM أفقية متعددة المراحل",
        altEn: "Grundfos CM horizontal multistage centrifugal pump",
        profileSourceAr: "بروفايل الشركة (ص 9)",
        profileSourceEn: "Company Profile (p. 9)",
        specs: [
          {
            labelAr: "التصميم والتركيب",
            labelEn: "Design & Mounting",
            valueAr: "تصميم أفقي مدمج هادئ التشغيل وقابل للتكامل مع وحدات الأنظمة",
            valueEn: "Compact, low-noise horizontal close-coupled assembly",
          },
          {
            labelAr: "السلسلة الموثقة",
            labelEn: "Documented Series",
            valueAr: "CM / CME متعددة الأغراض",
            valueEn: "CM / CME multi-purpose range",
          },
        ],
        applicationsAr: [
          "أنظمة تعزيز ضغط المياه العام",
          "التطبيقات والوحدات الصناعية المدمجة",
          "التكامل ضمن المعدات والمحطات الفرعية",
        ],
        applicationsEn: [
          "General water pressure boosting",
          "Industrial multi-purpose liquid systems",
          "Compact OEM & skid-integrated installations",
        ],
      },
    ],
  },
  {
    id: "end-suction-nb-nk",
    familyCode: "NB / NK",
    familyTitleAr: "مضخات السحب الأفقي أحادية المرحلة",
    familyTitleEn: "End-Suction Centrifugal Pumps",
    models: [
      {
        id: "nb",
        code: "NB",
        nameAr: "مضخة طرد مركزي بالسحب الأفقي مدمجة (NB)",
        nameEn: "Grundfos NB Close-Coupled End-Suction Pump",
        typeAr: "مضخة طرد مركزي أحادية المرحلة مترابطة مباشرة بالمحرك",
        typeEn: "Close-Coupled End-Suction Centrifugal",
        summaryAr:
          "مضخة سحب أفقي متعددة الاستخدامات للتشغيل الموثوق والاقتصادي في إمدادات المياه، وتعزيز الضغط الصناعي، ونقل السوائل، والتكييف، والري.",
        summaryEn:
          "Multi-purpose close-coupled end-suction centrifugal pump engineered for reliable, cost-efficient water supply, industrial boosting, liquid transfer, HVAC, and irrigation.",
        image: "/images/pumps/grundfos/grundfos-nb.webp",
        width: 1536,
        height: 1024,
        altAr: "مضخة جروندفوس NB طرد مركزي صناعية بالسحب الأفقي",
        altEn: "Grundfos NB close-coupled end-suction centrifugal pump",
        profileSourceAr: "بروفايل الشركة (ص 9)",
        profileSourceEn: "Company Profile (p. 9)",
        specs: [
          {
            labelAr: "نوع الربط",
            labelEn: "Coupling Type",
            valueAr: "طرد مركزي بالسحب الأفقي بربط مباشر مع المحرك (Close-Coupled)",
            valueEn: "Close-coupled single-stage end-suction flange mount",
          },
          {
            labelAr: "نطاق التطبيقات الخمسة",
            labelEn: "5 Core Domains",
            valueAr: "إمدادات المياه، تعزيز الضغط الصناعي، نقل السوائل، التكييف، الري",
            valueEn: "Water supply, industrial boosting, transfer, HVAC & irrigation",
          },
        ],
        applicationsAr: [
          "شبكات إمدادات المياه",
          "تعزيز الضغط ونقل السوائل الصناعية",
          "أنظمة التكييف والتهوية (HVAC) والري",
        ],
        applicationsEn: [
          "Water supply networks",
          "Industrial pressure boosting & liquid transfer",
          "HVAC circulation & irrigation systems",
        ],
      },
      {
        id: "nk",
        code: "NK",
        nameAr: "مضخة طرد مركزي بالسحب الأفقي على قاعدة (NK)",
        nameEn: "Grundfos NK Long-Coupled End-Suction Pump",
        typeAr: "مضخة طرد مركزي على قاعدة فولاذية بوصلة مرنة ومحرك كهربائي",
        typeEn: "Long-Coupled Baseplate End-Suction",
        summaryAr:
          "مضخة سحب أفقي متعددة الاستخدامات على قاعدة تشغيل موثوقة وموفرة للتكاليف لتغذية المياه، والتكييف المركزي، ونقل السوائل، والضغط الصناعي، والري.",
        summaryEn:
          "Long-coupled baseplate-mounted end-suction pump delivering reliable, cost-efficient operation across water supply, HVAC, industrial pressure boosting, liquid transfer, and irrigation.",
        image: "/images/pumps/grundfos/grundfos-nk.webp",
        width: 1448,
        height: 1014,
        altAr: "مضخة جروندفوس NK طرد مركزي صناعية على قاعدة مع محرك كهربائي",
        altEn: "Grundfos NK baseplate-mounted long-coupled end-suction centrifugal pump",
        profileSourceAr: "بروفايل الشركة (ص 9) · ملف التأهيل 2026 (ص 17–19)",
        profileSourceEn: "Company Profile (p. 9) · 2026 PQ (pp. 17–19)",
        specs: [
          {
            labelAr: "التركيب والتصميم",
            labelEn: "Mounting",
            valueAr: "مضخة سحب أفقي مثبتة على قاعدة مشتركة مع المحرك وغطاء حماية الوصلة",
            valueEn: "Long-coupled end-suction pump & motor on steel baseplate",
          },
          {
            labelAr: "الاعتماد المرجعي",
            labelEn: "Reference Installations",
            valueAr: "مطار الملك عبدالعزيز الدولي، مستشفى الملك فيصل التخصصي، مول العرب",
            valueEn: "King Abdulaziz International Airport, KFSH Jeddah, Mall of Arabia",
          },
        ],
        applicationsAr: [
          "شبكات المياه الرئيسية والمحطات الخدمية",
          "التكييف والتدفئة والتهوية (HVAC)",
          "نقل السوائل الصناعية وتعزيز الضغط والري",
        ],
        applicationsEn: [
          "Municipal water supply & utility stations",
          "Heating, ventilation & air-conditioning (HVAC)",
          "Industrial boosting, liquid transfer & irrigation",
        ],
      },
    ],
  },
  {
    id: "inline-circulators",
    familyCode: "TP / UPS / MAGNA3",
    familyTitleAr: "مضخات التدوير المضمنة والذكية للتبريد والتدفئة",
    familyTitleEn: "In-Line & Smart Circulator Pumps",
    models: [
      {
        id: "tp",
        code: "TP",
        nameAr: "مضخة طرد مركزي عمودية على الخط (TP)",
        nameEn: "Grundfos TP Vertical In-Line Volute Pump",
        typeAr: "مضخة طرد مركزي أحادية المرحلة عمودية على الخط (Close-Coupled)",
        typeEn: "Single-Stage Vertical In-Line Close-Coupled",
        summaryAr:
          "مضخات حلزونية عمودية على خط الأنابيب للمباني التجارية في تطبيقات التكييف والتدفئة، مزودة بمحركات قياسية وموانع تسرب ميكانيكية للعمود.",
        summaryEn:
          "Single-stage vertical in-line centrifugal volute pumps of close-coupled design with standard motors and mechanical shaft seals for commercial HVAC and heating.",
        image: "/images/pumps/grundfos/grundfos-tp.webp",
        width: 1182,
        height: 1330,
        altAr: "مضخة جروندفوس TP طرد مركزي عمودية على الخط",
        altEn: "Grundfos TP vertical in-line single-stage centrifugal pump",
        profileSourceAr: "بروفايل الشركة (ص 9)",
        profileSourceEn: "Company Profile (p. 9)",
        specs: [
          {
            labelAr: "التركيب ومانع التسرب",
            labelEn: "Construction & Seal",
            valueAr: "أحادية المرحلة (Close-Coupled) بمحركات قياسية ومانع تسرب ميكانيكي",
            valueEn: "Close-coupled single-stage volute with mechanical shaft seal",
          },
          {
            labelAr: "نطاق الاستخدام",
            labelEn: "Facility Class",
            valueAr: "المباني التجارية ومحطات التكييف والتدفئة",
            valueEn: "Commercial buildings air conditioning & heating systems",
          },
        ],
        applicationsAr: [
          "أنظمة التكييف في المباني التجارية",
          "دوائر التدفئة وتدوير المياه المغلقة",
        ],
        applicationsEn: [
          "Commercial building air-conditioning loops",
          "Central heating water circulation",
        ],
      },
      {
        id: "ups",
        code: "UPS",
        nameAr: "مضخة تدوير 3 سرعات بالدوار المعلّب (UPS)",
        nameEn: "Grundfos UPS 3-Speed Canned-Rotor Circulator",
        typeAr: "مضخة تدوير 3 سرعات (50 / 60 هرتز) دون مانع تسرب ميكانيكي",
        typeEn: "3-Speed Canned-Rotor Circulator (50/60 Hz)",
        summaryAr:
          "مضخات تدوير بـ 3 سرعات متاحة لترددي 50 و60 هرتز للأنظمة المفتوحة والمغلقة؛ وحدة متكاملة (Canned-Rotor) دون مانع تسرب ميكانيكي وبحشوتي إحكام فقط.",
        summaryEn:
          "Complete 3-speed canned-rotor circulator range available in 50 and 60 Hz for open and closed systems, forming an integral pump-motor unit without a shaft seal.",
        image: "/images/pumps/grundfos/grundfos-ups.webp",
        width: 1448,
        height: 1086,
        altAr: "مضخة جروندفوس UPS الحمراء للتدوير بثلاث سرعات",
        altEn: "Grundfos UPS 3-speed canned-rotor circulator pump",
        profileSourceAr: "بروفايل الشركة (ص 10)",
        profileSourceEn: "Company Profile (p. 10)",
        specs: [
          {
            labelAr: "التردد والتشغيل",
            labelEn: "Speeds & Frequency",
            valueAr: "3 سرعات تشغيل · متوفرة بتردد 50 و60 هرتز",
            valueEn: "3-speed selector · 50 Hz and 60 Hz versions",
          },
          {
            labelAr: "التصميم والإحكام",
            labelEn: "Rotor & Sealing",
            valueAr: "دوار معلب متكامل (Canned-Rotor) دون مانع تسرب وبحشوتين فقط",
            valueEn: "Integral canned-rotor without shaft seal (two gaskets only)",
          },
        ],
        applicationsAr: [
          "دوائر المياه المفتوحة والمغلقة",
          "أنظمة التسخين وتدوير المياه الساخنة والتبريد",
        ],
        applicationsEn: [
          "Open and closed circulation systems",
          "Hot water heating & secondary cooling loops",
        ],
      },
      {
        id: "magna3",
        code: "MAGNA3",
        nameAr: "مضخة تدوير ذكية عالية الأداء (MAGNA3 / UPE)",
        nameEn: "Grundfos MAGNA3 / UPE Smart Circulator Pump",
        typeAr: "مضخات تدوير ذكية بمعدات اتصال ومحركات حديثة",
        typeEn: "High-Performance Electronic Circulator",
        summaryAr:
          "تشكيلة واسعة من مضخات التدوير الصغيرة والمتوسطة والكبيرة مزودة بمعدات اتصال ومحركات متطورة لأنظمة المباني عالية الأداء للتدفئة والتبريد.",
        summaryEn:
          "Small, medium, and large high-performance circulator range fitted with integrated communication equipment and state-of-the-art motors for heating and cooling buildings.",
        image: "/images/pumps/grundfos/grundfos-magna3.webp",
        width: 1374,
        height: 1145,
        altAr: "مضخة جروندفوس MAGNA3 الذكية للتدوير بتصميم صناعي",
        altEn: "Grundfos MAGNA3 high-performance smart circulator pump",
        profileSourceAr: "بروفايل الشركة (ص 10)",
        profileSourceEn: "Company Profile (p. 10)",
        specs: [
          {
            labelAr: "الذكاء والاتصال",
            labelEn: "Controls & Comms",
            valueAr: "مزودة بمعدات اتصال مدمجة ومحركات حديثة عالية الكفاءة",
            valueEn: "Integrated communication interface & state-of-the-art motors",
          },
          {
            labelAr: "الأحجام الموثقة",
            labelEn: "Size Coverage",
            valueAr: "فئات صغيرة ومتوسطة وكبيرة لأنظمة المباني عالية الأداء",
            valueEn: "Small, medium & large models for building systems",
          },
        ],
        applicationsAr: [
          "أنظمة المباني الذكية عالية الأداء",
          "تطبيقات التبريد والتدفئة المركزية",
        ],
        applicationsEn: [
          "High-performance commercial building HVAC systems",
          "Heating and chilled-water circulation",
        ],
      },
    ],
  },
  {
    id: "split-case-hs",
    familyCode: "HS Series",
    familyTitleAr: "مضخات الطرد المركزي الأفقية على قاعدة (Split-Case)",
    familyTitleEn: "Horizontal Split-Case Centrifugal Pumps",
    models: [
      {
        id: "hs",
        code: "HS",
        nameAr: "مضخة طرد مركزي أفقية مشطورة على قاعدة (HS)",
        nameEn: "Grundfos HS Horizontal Split-Case Volute Pump",
        typeAr: "مضخة أفقية أحادية المرحلة بين محامل (Between-Bearing Split Case)",
        typeEn: "Single-Stage Between-Bearing Horizontal Split-Case",
        summaryAr:
          "مضخة طرد مركزي حلزونية أفقية مشطورة الغلاف وأحادية المرحلة بين محامل (غير ذاتية التحضير)، مخصصة لمحطات التبريد المناطقي وإمدادات المياه العامة والعمليات الصناعية.",
        summaryEn:
          "Single-stage, non-self-priming, between-bearing horizontal split-case centrifugal volute pump engineered for public waterworks, district cooling/heating, HVAC, and process cooling.",
        image: "/images/pumps/grundfos/grundfos-hs.webp",
        width: 1448,
        height: 1086,
        altAr: "مضخة جروندفوس HS طرد مركزي أفقية مشطورة الغلاف على قاعدة",
        altEn: "Grundfos HS horizontal split-case centrifugal pump mounted on baseplate",
        profileSourceAr: "بروفايل الشركة (ص 9)",
        profileSourceEn: "Company Profile (p. 9)",
        specs: [
          {
            labelAr: "التكوين الهندسي",
            labelEn: "Architecture",
            valueAr: "أحادية المرحلة، بين محامل (Between Bearing)، غلاف أفقي مشطور",
            valueEn: "Single-stage, non-self-priming, between-bearing split volute",
          },
          {
            labelAr: "التركيب",
            labelEn: "Mounting",
            valueAr: "مجمّعة على قاعدة فولاذية مع وصلة محمية ومحرك كهربائي",
            valueEn: "Baseplate-mounted with coupling guard & electric motor",
          },
        ],
        applicationsAr: [
          "محطات التبريد والتدفئة المناطقية",
          "إمدادات المياه العامة ومحطات المياه",
          "التكييف وأنظمة التبريد والعمليات والري",
        ],
        applicationsEn: [
          "Public water supply & public waterworks",
          "District cooling / heating plants & HVAC",
          "Process cooling, cooling systems & irrigation",
        ],
      },
    ],
  },
  {
    id: "submersible-wastewater",
    familyCode: "SEG / SL1-SLV / S PUMP",
    familyTitleAr: "مضخات الصرف الصحي والمخلفات الغاطسة الصناعية",
    familyTitleEn: "Heavy Submersible Sewage & Wastewater Pumps",
    models: [
      {
        id: "seg",
        code: "SEG",
        nameAr: "مضخة صرف صحي غاطسة بقاطع وقضبان توجيه (SEG)",
        nameEn: "Grundfos SEG Submersible Grinder Pump",
        typeAr: "مضخة غاطسة بنظام تقطيع للضغط العالي في الصرف الصحي",
        typeEn: "Submersible Grinder Pump for Untreated Sewage",
        summaryAr:
          "سلسلة مضخات قاطعة مصممة خصيصًا لضخ مياه الصرف غير المعالجة من المصادر السكنية والتجارية والبلدية، مع ضغط دفع عالٍ يتيح النقل لمسافات أطول.",
        summaryEn:
          "Grinder pump range engineered for pumping effluent and untreated sewage from domestic, commercial, or municipal sources with high discharge pressure for long-distance transfer.",
        image: "/images/pumps/grundfos/grundfos-seg.webp",
        width: 1169,
        height: 1345,
        altAr: "مضخة جروندفوس SEG غاطسة قاطعة مع قضبان توجيه",
        altEn: "Grundfos SEG submersible grinder pump on guide rails",
        profileSourceAr: "بروفايل الشركة (ص 10)",
        profileSourceEn: "Company Profile (p. 10)",
        specs: [
          {
            labelAr: "آلية العمل",
            labelEn: "Mechanism",
            valueAr: "نظام تقطيع (Grinder) للضخ بضغط عالٍ عبر مسافات طويلة",
            valueEn: "Integrated grinder system producing high discharge pressure",
          },
          {
            labelAr: "الوسط المناسب",
            labelEn: "Media",
            valueAr: "مياه الصرف الصحي والمخلفات السائلة غير المعالجة",
            valueEn: "Effluent & untreated domestic, commercial or municipal sewage",
          },
        ],
        applicationsAr: [
          "نقل الصرف الصحي غير المعالج لمسافات طويلة",
          "محطات الرفع السكنية والتجارية والبلدية",
        ],
        applicationsEn: [
          "Pressurized long-distance wastewater transfer",
          "Domestic, commercial & municipal sewage lifting",
        ],
      },
      {
        id: "sl1-slv",
        code: "SL1 / SLV",
        nameAr: "مضخة غاطسة صناعية للصرف ومياه المعالجة (SL1 / SLV)",
        nameEn: "Grundfos SL1 / SLV Heavy Submersible Pump",
        typeAr: "مضخة غاطسة متاحة بنسخة Ex ومروحة ستانلس ستيل",
        typeEn: "Heavy-Duty Submersible (Ex & Stainless Options)",
        summaryAr:
          "مصممة لنقل مياه التصريف والمياه السطحية ومياه الصرف السكنية والبلدية والصناعية ومياه العمليات، وتتوفر بنسخة مقاومة للانفجار (Ex) وبمراوح فولاذ مقاوم للصدأ.",
        summaryEn:
          "Engineered for drainage, surface water, domestic/municipal/industrial wastewater, and process water; available in explosion-proof (Ex) and stainless-steel impeller variants.",
        image: "/images/pumps/grundfos/grundfos-sl1-slv.webp",
        width: 1277,
        height: 1231,
        altAr: "مضخة جروندفوس SL1 / SLV غاطسة صناعية للصرف",
        altEn: "Grundfos SL1 / SLV industrial submersible wastewater pump",
        profileSourceAr: "بروفايل الشركة (ص 10)",
        profileSourceEn: "Company Profile (p. 10)",
        specs: [
          {
            labelAr: "الخيارات والمواد",
            labelEn: "Variants & Materials",
            valueAr: "تتوفر بنسخة مقاومة للانفجار (Ex) وبمروحة ستانلس ستيل للبيئات القاسية",
            valueEn: "Available in Ex explosion-proof & stainless steel impeller variants",
          },
          {
            labelAr: "الوسط المناسب",
            labelEn: "Media",
            valueAr: "مياه التصريف والسطحية والصرف البلدي والصناعي ومياه العمليات",
            valueEn: "Drainage, surface water, municipal & industrial process wastewater",
          },
        ],
        applicationsAr: [
          "تصريف المياه السطحية ومياه الأمطار",
          "محطات الصرف الصحي البلدية والصناعية ومياه العمليات",
        ],
        applicationsEn: [
          "Drainage & surface water transfer",
          "Municipal & industrial wastewater and process water",
        ],
      },
      {
        id: "s-pump",
        code: "S PUMP",
        nameAr: "مضخة صرف صحي غاطسة ثقيلة (S PUMP)",
        nameEn: "Grundfos S Range Heavy Sewage Pump",
        typeAr: "مضخة صرف غاطسة ثقيلة بتقنية SmartTrim وSmartSeal",
        typeEn: "Heavy Sewage Pump (SmartTrim & SmartSeal)",
        summaryAr:
          "العمود الفقري لمحطات الصرف الصحي الكبرى بفضل متانتها العالية ومزاياها الابتكارية مثل نظام ضبط خلوص المروحة SmartTrim ونظام منع التسرب SmartSeal.",
        summaryEn:
          "Heavy-duty backbone of sewage systems selected for structural strength, durability, SmartTrim impeller clearance adjustment, and SmartSeal leakage prevention.",
        image: "/images/pumps/grundfos/grundfos-s-pump.webp",
        width: 1086,
        height: 1448,
        altAr: "مضخة جروندفوس S PUMP غاطسة صناعية ثقيلة لمحطات الصرف",
        altEn: "Grundfos S pump heavy-duty submersible sewage pump",
        profileSourceAr: "بروفايل الشركة (ص 10) · ملف التأهيل 2026 (ص 18)",
        profileSourceEn: "Company Profile (p. 10) · 2026 PQ (p. 18)",
        specs: [
          {
            labelAr: "تقنيات الحماية والضبط",
            labelEn: "Patented Features",
            valueAr: "نظام SmartTrim لضبط خلوص المروحة · نظام SmartSeal لمنع التسرب",
            valueEn: "SmartTrim impeller clearance adjustment · SmartSeal leak prevention",
          },
          {
            labelAr: "الخدمة الشاقة",
            labelEn: "Duty Class",
            valueAr: "مضخات رئيسية عالية التحمل لبنية محطات الصرف الصحي",
            valueEn: "Backbone heavy-duty pumps for major sewage stations",
          },
        ],
        applicationsAr: [
          "محطات الرفع والضخ الرئيسية للصرف الصحي",
          "مشاريع البنية التحتية والمطارات والمجمعات الكبرى",
        ],
        applicationsEn: [
          "Main municipal & infrastructure sewage pumping stations",
          "Heavy-duty wastewater transport networks",
        ],
      },
    ],
  },
  {
    id: "drainage-unilift-ap",
    familyCode: "UNILIFT AP",
    familyTitleAr: "مضخات نزح وتصريف المياه من الفولاذ المقاوم للصدأ",
    familyTitleEn: "Stainless Steel Submersible Drainage Pumps",
    models: [
      {
        id: "unilift-ap",
        code: "UNILIFT AP",
        nameAr: "سلسلة مضخات النزح الغاطسة ستانلس ستيل (UNILIFT AP)",
        nameEn: "Grundfos UNILIFT AP & AP Basic Drainage Range",
        typeAr: "مضخات تصريف غاطسة أحادية المرحلة (ستانلس ستيل · 50/60 هرتز)",
        typeEn: "Single-Stage Stainless Steel Submersible Drainage",
        summaryAr:
          "مضخات تصريف غاطسة أحادية المرحلة مصنوعة في معظمها من الفولاذ المقاوم للصدأ للتركيب المؤقت/المحمول أو الدائم الحر، متاحة بأحادية وثلاثية الطور وتردد 50 أو 60 هرتز.",
        summaryEn:
          "Single-stage submersible drainage pumps (UNILIFT AP & AP Basic) made mostly of stainless steel for portable or permanent free-standing installation; 1-phase/3-phase, 50 or 60 Hz.",
        image: "/images/pumps/grundfos/grundfos-unilift-ap.webp",
        width: 1448,
        height: 847,
        altAr: "مجموعة مضخات جروندفوس UNILIFT AP الغاطسة من الفولاذ المقاوم للصدأ",
        altEn: "Grundfos UNILIFT AP stainless steel submersible drainage pumps lineup",
        profileSourceAr: "بروفايل الشركة (ص 10) · ملف التأهيل 2026 (ص 17)",
        profileSourceEn: "Company Profile (p. 10) · 2026 PQ (p. 17)",
        specs: [
          {
            labelAr: "المواد والهيكل",
            labelEn: "Materials",
            valueAr: "مصنوعة في معظمها من الفولاذ المقاوم للصدأ (Stainless Steel)",
            valueEn: "Constructed predominantly of corrosion-resistant stainless steel",
          },
          {
            labelAr: "الطاقة والتركيب",
            labelEn: "Power & Mounting",
            valueAr: "طور واحد أو 3 أطوار · 50 أو 60 هرتز · تركيب متنقل أو دائم",
            valueEn: "1-phase or 3-phase (50/60 Hz) · Portable or permanent free-standing",
          },
          {
            labelAr: "الاعتماد المرجعي",
            labelEn: "Reference Installations",
            valueAr: "مستشفى الملك فيصل التخصصي بجدة (سلسلة AP)",
            valueEn: "King Faisal Specialist Hospital, Jeddah (AP series)",
          },
        ],
        applicationsAr: [
          "نزح المياه وتصريف الأقبية وغرف المضخات",
          "تصريف مياه الأمطار والمناطق المنخفضة",
        ],
        applicationsEn: [
          "Sump drainage, basements & dewatering works",
          "Temporary portable pumping & permanent free-standing sumps",
        ],
      },
    ],
  },
];
