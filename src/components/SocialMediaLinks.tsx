import {
  OFFICIAL_SOCIAL_ACCOUNTS,
  type SocialAccountLink,
  type SocialPlatformId,
} from "@/data/socialMedia";
import type { Locale } from "@/lib/i18n";

function SocialBrandIcon({
  platform,
  className = "h-4 w-4",
}: {
  platform: SocialPlatformId;
  className?: string;
}) {
  switch (platform) {
    case "instagram":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case "facebook":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M13.5 22v-8.8h3l.45-3.45H13.5V7.55c0-1 .28-1.68 1.72-1.68h1.83V2.78C16.73 2.74 15.65 2.65 14.4 2.65c-2.62 0-4.42 1.6-4.42 4.54v2.56H7v3.45h2.98V22h3.52z" />
        </svg>
      );
    case "x":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "snapchat":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 3c-2.9 0-5 2.15-5 5.15 0 .75.15 1.8.22 2.42-.48.24-1.08.1-1.44.4-.28.23-.23.7.14.95.62.42 1.28.55 1.38.94-.32 1.45-1.58 2.68-3.22 3.22-.35.12-.42.56-.08.76.96.56 2.15.84 3.22 1 .25.55.55 1.15 1.12 1.38.75.3 1.56-.32 2.4-.32h2.52c.84 0 1.65.62 2.4.32.57-.23.87-.83 1.12-1.38 1.07-.16 2.26-.44 3.22-1 .34-.2.27-.64-.08-.76-1.64-.54-2.9-1.77-3.22-3.22.1-.39.76-.52 1.38-.94.37-.25.42-.72.14-.95-.36-.3-.96-.16-1.44-.4.07-.62.22-1.67.22-2.42C17 5.15 14.9 3 12 3z" />
        </svg>
      );
    case "threads":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      );
    case "youtube":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.67-1.41 1.28-1.95 1.36-.5.07-1.13.11-1.83-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.15-.2-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1.01-2.41.26-.29.57-.36.76-.36.19 0 .38.01.55.02.18.01.42-.07.65.49.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.03 1.12.99 2.06 1.3 2.35 1.44.29.15.46.12.63-.07.17-.19.74-.86.94-1.16.19-.29.39-.24.65-.14.27.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.37z" />
        </svg>
      );
  }
}

export function SocialMediaLinks({
  locale,
  variant = "footer",
  accounts = OFFICIAL_SOCIAL_ACCOUNTS,
}: {
  locale: Locale;
  variant?: "footer" | "contact";
  accounts?: readonly SocialAccountLink[];
}) {
  const isRtl = locale === "ar";
  if (!accounts || accounts.length === 0) return null;

  if (variant === "contact") {
    return (
      <ul
        className="flex flex-wrap items-center gap-2.5"
        aria-label={isRtl ? "حسابات التواصل الاجتماعي" : "Social Media Accounts"}
      >
        {accounts.map((acc) => (
          <li key={`${acc.id}-${acc.href}`}>
            <a
              href={acc.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={isRtl ? acc.ariaLabelAr : acc.ariaLabelEn}
              title={`${isRtl ? acc.nameAr : acc.nameEn} (${acc.handle})`}
              className="group inline-flex min-h-[44px] items-center gap-2 border border-[#DCE1E8] bg-[#F7F8FA] px-3.5 text-xs font-semibold text-[#0F2036] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#244976] hover:bg-[#244976] hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] sm:h-10 sm:min-h-0"
            >
              <SocialBrandIcon
                platform={acc.id}
                className="h-4 w-4 shrink-0 text-[#244976] transition-colors group-hover:text-white"
              />
              <span>{isRtl ? acc.nameAr : acc.nameEn}</span>
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul
      className="mt-4 flex flex-wrap items-center gap-2.5"
      aria-label={isRtl ? "حسابات التواصل الاجتماعي" : "Social Media Accounts"}
    >
      {accounts.map((acc) => (
        <li key={`${acc.id}-${acc.href}`}>
          <a
            href={acc.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={isRtl ? acc.ariaLabelAr : acc.ariaLabelEn}
            title={`${isRtl ? acc.nameAr : acc.nameEn} (${acc.handle})`}
            className="inline-flex h-11 w-11 items-center justify-center border border-white/15 bg-white/[0.04] text-[#E2E4E3] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/10 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-10 sm:w-10"
          >
            <SocialBrandIcon platform={acc.id} className="h-[18px] w-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}
