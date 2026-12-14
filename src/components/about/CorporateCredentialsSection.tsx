"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Award,
  CheckCircle2,
  FileBadge2,
  ShieldCheck,
  X,
  ZoomIn,
} from "lucide-react";
import type { CredentialItem } from "@/data/company";

interface CorporateCredentialsSectionProps {
  locale: string;
  credentials: CredentialItem[];
}

export function CorporateCredentialsSection({
  locale,
  credentials,
}: CorporateCredentialsSectionProps) {
  const isRtl = locale === "ar";
  const [selectedCredential, setSelectedCredential] =
    useState<CredentialItem | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const documentedCertificates = credentials.filter((c) => Boolean(c.certificateImage));
  const statutoryRegistrations = credentials.filter((c) => !c.certificateImage);

  useEffect(() => {
    if (!selectedCredential) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedCredential(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [selectedCredential]);

  const openModal = (cred: CredentialItem, buttonEl: HTMLButtonElement | null) => {
    triggerRef.current = buttonEl;
    setSelectedCredential(cred);
  };

  return (
    <section
      aria-labelledby="corporate-credentials-heading"
      className="border-b border-[#DCE1E8] bg-[#F7F8FA] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#DCE1E8] pb-7 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#244976]">
              <Award className="h-4 w-4 shrink-0" />
              <span>
                {isRtl
                  ? "شهادات الجودة والاعتمادات والعضويات الرسمية"
                  : "CERTIFICATIONS, MEMBERSHIPS & STATUTORY REGISTRATIONS"}
              </span>
            </div>
            <h2
              id="corporate-credentials-heading"
              className="mt-2.5 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl"
            >
              {isRtl
                ? "الشهادات المعتمدة والعضويات المؤسسية الموثقة"
                : "Approved Management Systems & Institutional Credentials"}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#465466]">
              {isRtl
                ? "وثائق وشهادات معتمدة صادرة لصالح شركة بارك المتحدة المحدودة (United Park Co. Ltd.)، وتشمل منظومات الإدارة الدولية ISO، وعضوية الهيئة السعودية للمقاولين، واشتراك الغرفة التجارية، وشهادة المحتوى المحلي."
                : "Official corporate certifications and statutory registrations held by United Park Co. Ltd., spanning integrated ISO management systems, Saudi Contractors Authority membership, Chamber registration, and Local Content certification."}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-1 border border-[#DCE1E8] bg-white px-4 py-3 lg:items-end">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
              {isRtl ? "الكيان القانوني المسجّل" : "REGISTERED LEGAL ENTITY"}
            </span>
            <span className="text-sm font-bold text-[#0F2036]">
              {isRtl ? "شركة بارك المتحدة المحدودة" : "United Park Co. Ltd."}
            </span>
          </div>
        </div>

        {/* Tier 1: Official Illustrated Certificates Gallery (Collapsed 1px Architectural Grid) */}
        <div className="mt-8 grid grid-cols-1 pt-px ps-px md:grid-cols-2 xl:grid-cols-4">
          {documentedCertificates.map((cred) => {
            const isIso = cred.kind === "iso";
            return (
              <article
                key={cred.id}
                className="-mt-px -ms-px flex flex-col justify-between border border-[#DCE1E8] bg-white transition-colors duration-200 hover:bg-[#FCFDFE] motion-reduce:transition-none"
              >
                <div>
                  {/* Framed Certificate Document Plate */}
                  <button
                    type="button"
                    onClick={(e) => openModal(cred, e.currentTarget)}
                    aria-label={
                      isRtl
                        ? `معاينة ${cred.titleAr}`
                        : `Inspect ${cred.titleEn}`
                    }
                    className="group relative block w-full cursor-pointer border-b border-[#DCE1E8] bg-[#F2F5F8] p-5 text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#244976]"
                  >
                    <div className="mx-auto aspect-[210/280] w-full max-w-[235px] overflow-hidden bg-white p-2.5 ring-1 ring-[#DCE1E8] shadow-[0_12px_26px_-16px_rgba(15,32,54,0.28)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cred.certificateImage!.replace(/\.png$/, "-thumb.webp")}
                        alt={isRtl ? cred.titleAr : cred.titleEn}
                        width={560}
                        height={725}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-contain transition-transform duration-200 ease-out group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
                      />
                    </div>

                    <span className="mt-3.5 inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold text-[#244976] transition-colors group-hover:text-[#0F2036]">
                      <ZoomIn className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {isRtl ? "عرض الوثيقة بالحجم الكامل" : "Inspect Full Certificate"}
                      </span>
                    </span>
                  </button>

                  {/* Certificate Metadata Ledger */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-2">
                      {(isRtl ? cred.kindLabelAr : cred.kindLabelEn) && (
                        <span
                          className={`inline-block border px-2.5 py-0.5 text-xs font-semibold ${
                            isIso
                              ? "border-[#244976]/25 bg-[#EEF3F8] text-[#244976]"
                              : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036]"
                          }`}
                        >
                          {isRtl ? cred.kindLabelAr : cred.kindLabelEn}
                        </span>
                      )}
                      <ShieldCheck className="ms-auto mt-0.5 h-4 w-4 shrink-0 text-[#244976]" />
                    </div>

                    <h3 className="mt-3.5 text-base font-bold leading-snug text-[#0F2036]">
                      {isRtl ? cred.titleAr : cred.titleEn}
                    </h3>

                    <p className="mt-1.5 text-xs font-semibold text-[#244976]">
                      {isRtl ? cred.holderAr : cred.holderEn}
                    </p>
                    <p className="mt-0.5 text-xs text-[#526071]">
                      {isRtl ? cred.issuerAr : cred.issuerEn}
                    </p>

                    {cred.accreditation && (
                      <p
                        dir="ltr"
                        className="mt-1.5 text-start font-mono-tech text-xs text-[#526071]"
                      >
                        {cred.accreditation}
                      </p>
                    )}

                    <p className="mt-3.5 text-xs leading-relaxed text-[#465466]">
                      {isRtl ? cred.scopeAr : cred.scopeEn}
                    </p>
                  </div>
                </div>

                {/* Tabular Technical Footer */}
                <div className="border-t border-[#DCE1E8] bg-[#FAFBFD] px-6 py-4 text-xs">
                  <dl className="space-y-1.5 font-mono-tech tabular-nums text-[#465466]">
                    {cred.certificateNumber && (
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#526071]">
                          {isRtl ? "رقم الوثيقة" : "Certificate No."}
                        </dt>
                        <dd dir="ltr" className="font-semibold text-[#0F2036]">
                          {cred.certificateNumber}
                        </dd>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#526071]">
                        {isRtl ? "تاريخ الإصدار" : "Issued"}
                      </dt>
                      <dd dir="ltr" className="font-medium text-[#0F2036]">
                        {cred.issueDate}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#526071]">
                        {isRtl ? "سارية حتى" : "Valid Until"}
                      </dt>
                      <dd dir="ltr" className="font-semibold text-[#0F2036]">
                        {cred.expiryDate}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-3 flex items-start gap-1.5 border-t border-[#DCE1E8] pt-3 text-xs font-medium leading-relaxed text-[#166534]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{isRtl ? cred.statusNoteAr : cred.statusNoteEn}</span>
                  </p>

                  <button
                    type="button"
                    onClick={(e) => openModal(cred, e.currentTarget)}
                    className="mt-3 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 border border-[#DCE1E8] bg-white px-4 py-2 text-xs font-semibold text-[#0F2036] transition-colors duration-150 hover:border-[#244976] hover:text-[#244976] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
                  >
                    <ZoomIn className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {isRtl ? "معاينة صورة الشهادة" : "Preview Certificate"}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Tier 2: Statutory & Regulatory Registrations Strip (Jeddah Chamber & LCGPA Local Content) */}
        {statutoryRegistrations.length > 0 && (
          <div className="mt-8">
            <div className="mb-3 flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#526071]">
              <FileBadge2 className="h-3.5 w-3.5 text-[#244976]" />
              <span>
                {isRtl
                  ? "السجلات النظامية والمحتوى المحلي"
                  : "STATUTORY REGISTRATIONS & LOCAL CONTENT"}
              </span>
            </div>

            <div className="grid grid-cols-1 pt-px ps-px lg:grid-cols-2">
              {statutoryRegistrations.map((cred) => (
                <article
                  key={cred.id}
                  className="-mt-px -ms-px flex flex-col justify-between border border-[#DCE1E8] bg-white p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="border border-[#244976]/25 bg-[#EEF3F8] px-2.5 py-0.5 text-xs font-semibold text-[#244976]">
                        {isRtl ? cred.kindLabelAr : cred.kindLabelEn}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono-tech text-xs font-medium tabular-nums text-[#465466]"
                      >
                        Issued {cred.issueDate} · Valid Until {cred.expiryDate}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[#0F2036]">
                      {isRtl ? cred.titleAr : cred.titleEn}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#244976]">
                      {isRtl ? cred.holderAr : cred.holderEn} ·{" "}
                      {isRtl ? cred.issuerAr : cred.issuerEn}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#465466]">
                      {isRtl ? cred.scopeAr : cred.scopeEn}
                    </p>
                  </div>

                  <p className="mt-4 flex items-center gap-1.5 border-t border-[#DCE1E8] pt-3 text-xs font-medium text-[#166534]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{isRtl ? cred.statusNoteAr : cred.statusNoteEn}</span>
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Accessible Certificate Inspection Lightbox Modal */}
      {selectedCredential && selectedCredential.certificateImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/80 p-4 backdrop-blur-[2px] sm:p-6"
          onClick={() => setSelectedCredential(null)}
        >
          <div
            className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden border border-[#DCE1E8] bg-white shadow-2xl lg:grid lg:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            {/* High-Resolution Document Viewer */}
            <div className="relative flex min-h-[38dvh] items-center justify-center border-b border-[#DCE1E8] bg-[#F2F5F8] p-4 sm:p-6 lg:col-span-7 lg:min-h-[78dvh] lg:border-b-0 lg:border-e">
              <div className="flex max-h-[42dvh] max-w-full items-center justify-center bg-white p-2 ring-1 ring-[#DCE1E8] shadow-[0_12px_28px_-16px_rgba(15,32,54,0.28)] lg:max-h-[78dvh]">
                <Image
                  src={selectedCredential.certificateImage}
                  alt={
                    isRtl
                      ? selectedCredential.titleAr
                      : selectedCredential.titleEn
                  }
                  width={1240}
                  height={1680}
                  unoptimized
                  priority
                  className="max-h-[38dvh] w-auto max-w-full object-contain lg:max-h-[74dvh]"
                />
              </div>
            </div>

            {/* Side Specification Panel */}
            <div className="flex flex-col justify-between overflow-y-auto overscroll-contain p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:p-8 lg:col-span-5 lg:pb-8">
              <div>
                <div className="flex items-start justify-between gap-4">
                  {(isRtl
                    ? selectedCredential.kindLabelAr
                    : selectedCredential.kindLabelEn) && (
                    <span className="inline-block border border-[#244976]/25 bg-[#EEF3F8] px-2.5 py-0.5 text-xs font-semibold text-[#244976]">
                      {isRtl
                        ? selectedCredential.kindLabelAr
                        : selectedCredential.kindLabelEn}
                    </span>
                  )}

                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={() => setSelectedCredential(null)}
                    aria-label={isRtl ? "إغلاق معاينة الشهادة" : "Close certificate preview"}
                    className="ms-auto inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-[#DCE1E8] bg-white text-[#0F2036] transition-colors hover:border-[#244976] hover:text-[#244976] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <h3
                  id="cert-modal-title"
                  className="mt-4 text-xl font-bold leading-snug text-[#0F2036]"
                >
                  {isRtl
                    ? selectedCredential.titleAr
                    : selectedCredential.titleEn}
                </h3>

                <dl className="mt-5 space-y-2.5 border-y border-[#DCE1E8] py-4 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-[#526071]">
                      {isRtl ? "الكيان الحاصل عليها" : "Registered Entity"}
                    </dt>
                    <dd className="text-end font-semibold text-[#0F2036]">
                      {isRtl
                        ? selectedCredential.holderAr
                        : selectedCredential.holderEn}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-[#526071]">
                      {isRtl ? "الجهة المصدرة" : "Issuing Authority"}
                    </dt>
                    <dd className="text-end font-medium text-[#0F2036]">
                      {isRtl
                        ? selectedCredential.issuerAr
                        : selectedCredential.issuerEn}
                    </dd>
                  </div>
                  {selectedCredential.accreditation && (
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#526071]">
                        {isRtl ? "مرجعية الاعتماد" : "Accreditation"}
                      </dt>
                      <dd dir="ltr" className="font-mono-tech text-[#0F2036]">
                        {selectedCredential.accreditation}
                      </dd>
                    </div>
                  )}
                  {selectedCredential.certificateNumber && (
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#526071]">
                        {isRtl ? "رقم الوثيقة" : "Document No."}
                      </dt>
                      <dd
                        dir="ltr"
                        className="font-mono-tech font-semibold tabular-nums text-[#0F2036]"
                      >
                        {selectedCredential.certificateNumber}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-[#526071]">
                      {isRtl ? "تاريخ الإصدار" : "Issue Date"}
                    </dt>
                    <dd
                      dir="ltr"
                      className="font-mono-tech font-medium tabular-nums text-[#0F2036]"
                    >
                      {selectedCredential.issueDate}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-[#526071]">
                      {isRtl ? "تاريخ الانتهاء" : "Expiry Date"}
                    </dt>
                    <dd
                      dir="ltr"
                      className="font-mono-tech font-semibold tabular-nums text-[#0F2036]"
                    >
                      {selectedCredential.expiryDate}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4">
                  <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                    {isRtl ? "نطاق الوثيقة المعتمد" : "CERTIFIED SCOPE"}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#465466]">
                    {isRtl
                      ? selectedCredential.scopeAr
                      : selectedCredential.scopeEn}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-[#DCE1E8] pt-4">
                <p className="flex items-start gap-2 text-xs font-medium leading-relaxed text-[#166534]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {isRtl
                      ? selectedCredential.statusNoteAr
                      : selectedCredential.statusNoteEn}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
