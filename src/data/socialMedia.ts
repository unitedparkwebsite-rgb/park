export type SocialPlatformId =
  | "instagram"
  | "facebook"
  | "x"
  | "snapchat"
  | "threads"
  | "tiktok"
  | "youtube"
  | "linkedin"
  | "whatsapp";

export interface SocialAccountLink {
  id: SocialPlatformId;
  nameEn: string;
  nameAr: string;
  handle: string;
  href: string;
  ariaLabelEn: string;
  ariaLabelAr: string;
}

/**
 * Verified official social media accounts extracted directly from
 * https://linktr.ee/United.Park and resolved to final account URLs.
 */
export const OFFICIAL_SOCIAL_ACCOUNTS: readonly SocialAccountLink[] = [
  {
    id: "instagram",
    nameEn: "Instagram",
    nameAr: "إنستغرام",
    handle: "@united_park_co",
    href: "https://www.instagram.com/united_park_co",
    ariaLabelEn: "United Park Group on Instagram (opens in a new tab)",
    ariaLabelAr: "حساب مجموعة بارك المتحدة على إنستغرام (يفتح في تبويب جديد)",
  },
  {
    id: "facebook",
    nameEn: "Facebook",
    nameAr: "فيسبوك",
    handle: "unitedparkco",
    href: "https://www.facebook.com/unitedparkco",
    ariaLabelEn: "United Park Group on Facebook (opens in a new tab)",
    ariaLabelAr: "صفحة مجموعة بارك المتحدة على فيسبوك (يفتح في تبويب جديد)",
  },
  {
    id: "x",
    nameEn: "X",
    nameAr: "إكس (X)",
    handle: "@united_park_co",
    href: "https://x.com/united_park_co",
    ariaLabelEn: "United Park Group on X (opens in a new tab)",
    ariaLabelAr: "حساب مجموعة بارك المتحدة على منصة إكس X (يفتح في تبويب جديد)",
  },
  {
    id: "snapchat",
    nameEn: "Snapchat",
    nameAr: "سناب شات",
    handle: "@united_park",
    href: "https://www.snapchat.com/@united_park",
    ariaLabelEn: "United Park Group on Snapchat (opens in a new tab)",
    ariaLabelAr: "حساب مجموعة بارك المتحدة على سناب شات (يفتح في تبويب جديد)",
  },
  {
    id: "threads",
    nameEn: "Threads",
    nameAr: "ثريدز",
    handle: "@united_park_co",
    href: "https://www.threads.com/@united_park_co",
    ariaLabelEn: "United Park Group on Threads (opens in a new tab)",
    ariaLabelAr: "حساب مجموعة بارك المتحدة على ثريدز Threads (يفتح في تبويب جديد)",
  },
  {
    id: "tiktok",
    nameEn: "TikTok",
    nameAr: "تيك توك",
    handle: "@united_park_co",
    href: "https://www.tiktok.com/@united_park_co",
    ariaLabelEn: "United Park Group on TikTok (opens in a new tab)",
    ariaLabelAr: "حساب مجموعة بارك المتحدة على تيك توك TikTok (يفتح في تبويب جديد)",
  },
  {
    id: "youtube",
    nameEn: "YouTube",
    nameAr: "يوتيوب",
    handle: "United Park Group",
    href: "https://www.youtube.com/channel/UCMv2NCRnVS409kD6cqMqv1w",
    ariaLabelEn: "United Park Group on YouTube (opens in a new tab)",
    ariaLabelAr: "قناة مجموعة بارك المتحدة على يوتيوب YouTube (تفتح في تبويب جديد)",
  },
] as const;
