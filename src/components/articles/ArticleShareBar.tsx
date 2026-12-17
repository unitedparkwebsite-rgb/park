"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function ArticleShareBar({
  locale,
  url,
  title,
}: {
  locale: Locale;
  url: string;
  title: string;
}) {
  const isRtl = locale === "ar";
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${title} — ${url}`);
  const whatsappHref = `https://wa.me/?text=${encodedText}`;
  const xHref = `https://x.com/intent/tweet?url=${encodedUrl}&text=${encodeURIComponent(
    title
  )}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard permissions are blocked
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#DCE1E8] py-4">
      <div className="flex items-center gap-2 text-xs font-semibold text-[#465466]">
        <Share2 className="h-4 w-4 text-[#244976]" />
        <span>{isRtl ? "مشاركة المقال" : "Share this article"}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[44px] items-center gap-2 border border-[#DCE1E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2036] hover:border-[#244976] hover:text-[#244976] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              <span className="text-emerald-700">
                {isRtl ? "تم نسخ الرابط" : "Link copied"}
              </span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[#244976]" />
              <span>{isRtl ? "نسخ الرابط" : "Copy link"}</span>
            </>
          )}
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex min-h-[44px] items-center gap-2 border border-[#DCE1E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2036] hover:border-[#244976] hover:text-[#244976] transition-colors"
        >
          <span>{isRtl ? "واتساب" : "WhatsApp"}</span>
        </a>

        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex min-h-[44px] items-center gap-2 border border-[#DCE1E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2036] hover:border-[#244976] hover:text-[#244976] transition-colors"
        >
          <span>X</span>
        </a>
      </div>
    </div>
  );
}
