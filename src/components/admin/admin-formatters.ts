export function formatGregorianDateAr(
  dateInput: string | Date,
  options?: { includeTime?: boolean; short?: boolean }
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";

  if (options?.short) {
    return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  }

  if (options?.includeTime) {
    return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  }

  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    timeZone: "Asia/Riyadh",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatRelativeTimeAr(
  isoDate: string,
  nowMs: number = Date.now()
): string {
  const timeMs = new Date(isoDate).getTime();
  if (Number.isNaN(timeMs)) return "";

  const diffSeconds = Math.max(0, Math.floor((nowMs - timeMs) / 1000));
  if (diffSeconds < 60) return "الآن";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes === 1) return "قبل دقيقة";
  if (diffMinutes === 2) return "قبل دقيقتين";
  if (diffMinutes <= 10) return `قبل ${diffMinutes} دقائق`;
  if (diffMinutes < 60) return `قبل ${diffMinutes} دقيقة`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours === 1) return "قبل ساعة";
  if (diffHours === 2) return "قبل ساعتين";
  if (diffHours <= 10) return `قبل ${diffHours} ساعات`;
  if (diffHours < 24) return `قبل ${diffHours} ساعة`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "أمس";
  if (diffDays === 2) return "قبل يومين";
  if (diffDays <= 10) return `قبل ${diffDays} أيام`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    if (weeks <= 1) return "قبل أسبوع";
    if (weeks === 2) return "قبل أسبوعين";
    return `قبل ${weeks} أسابيع`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    if (diffMonths === 1) return "قبل شهر";
    if (diffMonths === 2) return "قبل شهرين";
    if (diffMonths <= 10) return `قبل ${diffMonths} أشهر`;
    return `قبل ${diffMonths} شهرًا`;
  }

  const diffYears = Math.floor(diffDays / 365);
  if (diffYears <= 1) return "قبل سنة";
  if (diffYears === 2) return "قبل سنتين";
  if (diffYears <= 10) return `قبل ${diffYears} سنوات`;
  return `قبل ${diffYears} سنة`;
}

export function formatRequestsCountAr(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return "لا توجد طلبات";
  if (n === 1) return "طلب واحد";
  if (n === 2) return "طلبان";
  if (n <= 10) return `${n} طلبات`;
  return `${n} طلبًا`;
}

export function formatNotesCountAr(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return "لا توجد ملاحظات";
  if (n === 1) return "ملاحظة واحدة";
  if (n === 2) return "ملاحظتان";
  if (n <= 10) return `${n} ملاحظات`;
  return `${n} ملاحظة`;
}

export function formatAttachmentsCountAr(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return "لا توجد مرفقات";
  if (n === 1) return "مرفق واحد";
  if (n === 2) return "مرفقان";
  if (n <= 10) return `${n} مرفقات`;
  return `${n} مرفقًا`;
}

export function formatVisitsCountAr(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return "لا توجد زيارات";
  if (n === 1) return "زيارة واحدة";
  if (n === 2) return "زيارتان";
  if (n <= 10) return `${n} زيارات`;
  return `${n} زيارة`;
}

export function formatVisitorsCountAr(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return "لا يوجد زوار";
  if (n === 1) return "زائر واحد";
  if (n === 2) return "زائران";
  if (n <= 10) return `${n} زوار`;
  return `${n} زائرًا`;
}

export const SECTOR_DESCRIPTIONS: Record<string, string> = {
  "park-pumps": "حلول متكاملة لأنظمة الضخ، محطات الرفع، وشبكات المياه والري",
  "park-contracting":
    "تنفيذ مشاريع البنية التحتية، الأعمال الكهروميكانيكية، والمقاولات العامة",
  "park-real-estate":
    "التطوير والاستثمار العقاري، وإدارة الأصول والمشاريع التجارية والصناعية",
};

export function formatNewRequestsCountAr(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return "لا توجد طلبات معلّقة، كل شيء تحت السيطرة";
  if (n === 1) return "لديك طلب واحد جديد بانتظار المعالجة";
  if (n === 2) return "لديك طلبان جديدان بانتظار المعالجة";
  if (n <= 10) return `لديك ${n} طلبات جديدة بانتظار المعالجة`;
  return `لديك ${n} طلبًا جديدًا بانتظار المعالجة`;
}

export function formatOverdueAlertTextAr(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return "";
  if (n === 1) return "يوجد طلب واحد جديد لم يُعالج منذ أكثر من 24 ساعة.";
  if (n === 2) return "يوجد طلبان جديدان لم يُعالجا منذ أكثر من 24 ساعة.";
  if (n <= 10) return `يوجد ${n} طلبات جديدة لم تُعالج منذ أكثر من 24 ساعة.`;
  return `يوجد ${n} طلبًا جديدًا لم يُعالج منذ أكثر من 24 ساعة.`;
}

export function getRiyadhGreeting(now: Date = new Date()): string {
  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh",
    hour: "2-digit",
    hour12: false,
  }).format(now);
  const hour = Number.parseInt(hourStr, 10);
  return Number.isFinite(hour) && hour < 12 ? "صباح الخير" : "مساء الخير";
}

export function formatGreetingHeading(
  greeting: string,
  fullName?: string | null
): string {
  const cleaned = (fullName ?? "").trim();
  if (!cleaned) return greeting;
  if (/[—–\-,،|/]/.test(cleaned)) return greeting;

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > 2) return greeting;

  return `${greeting}، ${words[0]}`;
}

export function getCustomerInitial(name: string): string {
  const trimmed = (name || "").trim();
  if (!trimmed) return "؟";
  return trimmed.charAt(0).toUpperCase();
}

export const SECTOR_META: Record<
  string,
  { ar: string; dotClass: string; colorHex: string }
> = {
  "park-pumps": {
    ar: "بارك للمضخات",
    dotClass: "bg-cyan-600",
    colorHex: "#0891B2",
  },
  "park-contracting": {
    ar: "بارك للمقاولات",
    dotClass: "bg-amber-500",
    colorHex: "#D97706",
  },
  "park-real-estate": {
    ar: "بارك للعقار",
    dotClass: "bg-[#244976]",
    colorHex: "#244976",
  },
};

export const STATUS_META: Record<
  string,
  { ar: string; badgeClass: string; dotClass: string }
> = {
  new: {
    ar: "جديد",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dotClass: "bg-emerald-600",
  },
  in_progress: {
    ar: "قيد المعالجة",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
  },
  completed: {
    ar: "مكتمل",
    badgeClass: "bg-blue-50 text-[#244976] border-blue-200",
    dotClass: "bg-[#244976]",
  },
};
