"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { COMPANY_INFO, GROUP_SECTORS } from "@/data/company";
import { NAV_ITEMS, UI_COPY, type Locale } from "@/lib/i18n";
import {
  toTelHref,
  type SiteContactContent,
} from "@/lib/validations/site-content";

const FALLBACK_HEADER_CONTACT: SiteContactContent = {
  unifiedPhone: COMPANY_INFO.unifiedPhone,
  phone: COMPANY_INFO.phone,
  fax: COMPANY_INFO.fax,
  email: COMPANY_INFO.email,
  website: COMPANY_INFO.website,
  addressAr: COMPANY_INFO.addressAr,
  addressEn: COMPANY_INFO.addressEn,
  riyadhAddressAr: COMPANY_INFO.riyadhAddressAr,
  riyadhAddressEn: COMPANY_INFO.riyadhAddressEn,
  workshopsAr: COMPANY_INFO.workshopsAr,
  workshopsEn: COMPANY_INFO.workshopsEn,
};

export function SiteHeader({
  locale,
  contact = FALLBACK_HEADER_CONTACT,
  showArticlesNav = false,
}: {
  locale: Locale;
  contact?: SiteContactContent;
  showArticlesNav?: boolean;
}) {
  const pathname = usePathname() || `/${locale}`;
  const isRtl = locale === "ar";
  const otherLocale: Locale = locale === "ar" ? "en" : "ar";
  const copy = UI_COPY[locale];

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sectorsOpen, setSectorsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateHeader = () => {
      const currentScrollY = window.scrollY;

      // Mark scrolled state for subtle shadow and background blur
      setIsScrolled(currentScrollY > 20);

      // Always show header at top of page
      if (currentScrollY <= 80) {
        setHeaderVisible(true);
        lastScrollY = currentScrollY;
        ticking = false;
        return;
      }

      const diff = currentScrollY - lastScrollY;

      // Jitter tolerance: ignore accidental micro-scrolls < 8px
      if (Math.abs(diff) > 8) {
        if (diff > 0 && currentScrollY > 120) {
          // Scrolling down: gracefully slide header out of view
          setHeaderVisible(false);
        } else if (diff < 0) {
          // Scrolling up: instantly & smoothly bring header back
          setHeaderVisible(true);
        }
        lastScrollY = currentScrollY;
      }

      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const shouldShowHeader = headerVisible || mobileOpen || sectorsOpen;

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const switchLocalePath = pathname.replace(
    new RegExp(`^/(ar|en)(?=/|$)`),
    `/${otherLocale}`
  );

  const navItems = showArticlesNav
    ? [
        ...NAV_ITEMS.slice(0, 5),
        { key: "articles", href: "/articles", en: "Articles", ar: "المقالات" } as const,
        ...NAV_ITEMS.slice(5),
      ]
    : NAV_ITEMS;

  const isActive = (href: string) => {
    const full = `/${locale}${href}`;
    if (href === "") return pathname === `/${locale}` || pathname === `/${locale}/`;
    return pathname === full || pathname.startsWith(`${full}/`);
  };

  return (
    <header
      onFocusCapture={() => setHeaderVisible(true)}
      className={`sticky top-0 z-40 border-b pt-[env(safe-area-inset-top,0px)] transition-transform duration-200 ease-out ${
        shouldShowHeader ? "translate-y-0" : "-translate-y-full"
      } ${
        isScrolled
          ? "border-[#DCE1E8] bg-white/95 backdrop-blur-md shadow-[0_4px_24px_rgba(15,32,54,0.06)]"
          : "border-[#DCE1E8] bg-white shadow-none"
      }`}
    >
      {/* Top thin corporate utility bar */}
      <div className="hidden border-b border-[#DCE1E8]/70 bg-[#F7F8FA] text-[12px] sm:text-[11px] text-[#465466] md:block">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-6 py-1.5 lg:px-10">
          <span className="font-medium tracking-wide">
            {isRtl
              ? "مجموعة بارك المتحدة · المملكة العربية السعودية · تأسست في جدة عام 1989"
              : "UNITED PARK GROUP · KINGDOM OF SAUDI ARABIA · ESTABLISHED JEDDAH 1989"}
          </span>
          <div className="flex items-center gap-5 font-mono-tech">
            <a
              href={`tel:${toTelHref(contact.unifiedPhone)}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#244976]"
            >
              <span className="font-sans text-[#767E80]">
                {isRtl ? "الرقم الموحد:" : "Unified:"}
              </span>
              <bdi dir="ltr" className="font-semibold text-[#0F2036] [direction:ltr] [unicode-bidi:isolate]">
                {contact.unifiedPhone}
              </bdi>
            </a>
            <span className="text-[#B4B8BB]">|</span>
            <a
              href={`tel:${toTelHref(contact.phone)}`}
              dir="ltr"
              className="transition-colors hover:text-[#244976] [direction:ltr] [unicode-bidi:isolate]"
            >
              <bdi dir="ltr">{contact.phone}</bdi>
            </a>
            <span className="text-[#B4B8BB]">|</span>
            <a
              href={`mailto:${contact.email}`}
              className="transition-colors hover:text-[#244976]"
            >
              {contact.email}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Row — Scaled Height & Stronger Logo Presence */}
      <div className="mx-auto flex h-[62px] max-w-[1360px] items-center justify-between gap-6 px-5 sm:h-[68px] lg:px-10">
        {/* Official Logo with Enhanced Corporate Authority */}
        <Link
          href={`/${locale}`}
          className="flex shrink-0 items-center py-1 transition-transform duration-200 hover:opacity-95 focus:outline-none"
          aria-label={isRtl ? "مجموعة بارك المتحدة — الرئيسية" : "United Park Group — Home"}
        >
          <Image
            src="/brand/united-park-logo.png"
            alt="United Park Group — شركة بارك المتحدة"
            width={1084}
            height={704}
            sizes="(min-width: 640px) 72px, 62px"
            priority
            className="h-10 w-auto object-contain sm:h-[46px]"
          />
        </Link>

        {/* Desktop Links — Calibrated Editorial Spacing */}
        <nav className="hidden items-center gap-2 lg:flex" aria-label="Main Navigation">
          {navItems.map((item) => {
            const active = isActive(item.href);
            if (item.key === "businesses") {
              return (
                <div
                  key={item.key}
                  className="relative"
                  onMouseEnter={() => setSectorsOpen(true)}
                  onMouseLeave={() => setSectorsOpen(false)}
                >
                  <Link
                    href={`/${locale}${item.href}`}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium tracking-wide transition-colors ${
                      active
                        ? "text-[#244976]"
                        : "text-[#0F2036]/80 hover:text-[#244976]"
                    }`}
                  >
                    <span>{isRtl ? item.ar : item.en}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 opacity-60 transition-transform duration-200 ${
                        sectorsOpen ? "rotate-180" : ""
                      }`}
                    />
                  </Link>
                  <AnimatePresence>
                    {sectorsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute start-0 top-full w-84 sm:w-96 min-w-[320px] border border-[#DCE1E8] bg-white p-2.5 shadow-xl"
                      >
                        <Link
                          href={`/${locale}/businesses`}
                          className="block border-b border-[#DCE1E8]/70 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#244976] hover:bg-[#F7F8FA]"
                        >
                          {isRtl ? "نظرة عامة على القطاعات" : "All Three Sectors"}
                        </Link>
                        {GROUP_SECTORS.map((sec) => (
                          <Link
                            key={sec.id}
                            href={`/${locale}/businesses/${sec.slug}`}
                            className="flex items-center justify-between px-3 py-2.5 text-[13px] text-[#0F2036] transition-colors hover:bg-[#F7F8FA] hover:text-[#244976]"
                          >
                            <span className="font-medium">
                              {isRtl ? sec.nameAr : sec.nameEn}
                            </span>
                            <span className="font-mono-tech text-[12px] sm:text-[11px] text-[#767E80]">
                              {sec.code}
                            </span>
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <Link
                key={item.key}
                href={`/${locale}${item.href}`}
                className={`relative px-3.5 py-2 text-[13.5px] font-medium tracking-wide transition-colors ${
                  active
                    ? "text-[#244976]"
                    : "text-[#0F2036]/80 hover:text-[#244976]"
                }`}
              >
                {isRtl ? item.ar : item.en}
                {active && (
                  <span className="absolute inset-x-3.5 -bottom-[1px] h-[2px] bg-[#244976]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions: Language Switcher + Request Service */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href={switchLocalePath}
            className="inline-flex h-9 items-center border border-[#DCE1E8] px-3 text-xs font-semibold text-[#0F2036] transition-[color,border-color,box-shadow] duration-200 hover:border-[#244976] hover:text-[#244976] hover:shadow-xs"
          >
            {otherLocale === "en" ? "EN" : "العربية"}
          </Link>
          <Link
            href={`/${locale}/request-service`}
            className="inline-flex h-9 items-center bg-[#244976] px-4 text-[13px] font-semibold text-white transition-[background-color,box-shadow] duration-200 hover:bg-[#1B385C] hover:shadow-sm"
          >
            {copy.requestService}
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href={switchLocalePath}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#DCE1E8] px-3 text-xs font-semibold text-[#0F2036] transition-transform duration-100 active:scale-[0.96] active:bg-[#EFF2F5]"
          >
            {otherLocale === "en" ? "EN" : "العربية"}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={isRtl ? "فتح القائمة" : "Toggle menu"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#DCE1E8] text-[#0F2036] transition-transform duration-100 active:scale-[0.96] active:bg-[#EFF2F5]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-[calc(100dvh-62px-env(safe-area-inset-top,0px))] overflow-y-auto overscroll-contain border-t border-[#DCE1E8] bg-white px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:max-h-[calc(100dvh-68px-env(safe-area-inset-top,0px))] lg:hidden"
          >
            <nav className="flex flex-col divide-y divide-[#DCE1E8]/70">
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  href={`/${locale}${item.href}`}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center py-2.5 text-sm font-medium transition-colors active:text-[#244976] ${
                    isActive(item.href) ? "text-[#244976]" : "text-[#0F2036]"
                  }`}
                >
                  {isRtl ? item.ar : item.en}
                </Link>
              ))}
              <div className="py-3">
                <p className="mb-1.5 text-[12px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#767E80]">
                  {isRtl ? "قطاعات المجموعة" : "Group Sectors"}
                </p>
                <div className="flex flex-col gap-0.5 ps-3">
                  {GROUP_SECTORS.map((sec) => (
                    <Link
                      key={sec.id}
                      href={`/${locale}/businesses/${sec.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center text-sm text-[#465466] hover:text-[#244976] active:text-[#244976]"
                    >
                      {sec.code} — {isRtl ? sec.nameAr : sec.nameEn}
                    </Link>
                  ))}
                </div>
              </div>
              {/* Direct Contact Access on Mobile */}
              <div className="py-3 text-xs text-[#465466]">
                <p className="mb-1.5 text-[12px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#767E80]">
                  {isRtl ? "التواصل المباشر" : "Direct Contact"}
                </p>
                <div className="flex flex-col gap-0.5 ps-3 font-mono-tech">
                  <a
                    href={`tel:${toTelHref(contact.unifiedPhone)}`}
                    className="inline-flex min-h-[44px] items-center gap-2 text-[#0F2036] hover:text-[#244976]"
                  >
                    <span className="font-sans text-xs font-medium text-[#767E80]">
                      {isRtl ? "الرقم الموحد:" : "Unified:"}
                    </span>
                    <bdi dir="ltr" className="font-semibold [direction:ltr] [unicode-bidi:isolate]">
                      {contact.unifiedPhone}
                    </bdi>
                  </a>
                  <a
                    href={`tel:${toTelHref(contact.phone)}`}
                    dir="ltr"
                    className={`inline-flex min-h-[44px] items-center text-[#0F2036] hover:text-[#244976] [direction:ltr] [unicode-bidi:isolate] ${
                      isRtl ? "justify-end" : ""
                    }`}
                  >
                    <bdi dir="ltr">{contact.phone}</bdi>
                  </a>
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex min-h-[44px] items-center text-[#0F2036] hover:text-[#244976]"
                  >
                    {contact.email}
                  </a>
                </div>
              </div>
              <div className="pt-4">
                <Link
                  href={`/${locale}/request-service`}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 min-h-[44px] w-full items-center justify-center bg-[#244976] text-sm font-semibold text-white transition-all hover:bg-[#1B385C] active:scale-[0.98]"
                >
                  {copy.requestService}
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
