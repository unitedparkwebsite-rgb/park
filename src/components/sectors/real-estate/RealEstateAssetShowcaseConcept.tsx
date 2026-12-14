"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpLeft, ArrowUpRight, Building2, MapPin } from "lucide-react";
import { Reveal } from "@/components/MotionProvider";
import type { RealEstateAssetInternalRecord } from "@/data/realEstateAssets";

interface RealEstateAssetShowcaseConceptProps {
  locale: string;
  assets: RealEstateAssetInternalRecord[];
}

function RealEstateAssetCard({
  asset,
  index,
  locale,
}: {
  asset: RealEstateAssetInternalRecord;
  index: number;
  locale: string;
}) {
  const isRtl = locale === "ar";
  const ExternalArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const photos = asset.photos ?? [];
  const activePhoto = photos[activePhotoIndex] ?? photos[0] ?? null;

  const title = isRtl ? asset.nameAr : asset.nameEn;
  const locationLabel = isRtl ? asset.locationLabelAr : asset.locationLabelEn;
  const countryLabel = isRtl ? asset.countryAr : asset.countryEn;
  const assetType = isRtl ? asset.assetTypeAr : asset.assetTypeEn;
  const ownershipBadge = isRtl ? asset.ownershipBadgeAr : asset.ownershipBadgeEn;
  const ownerName = isRtl ? asset.ownerNameAr : asset.ownerNameEn;
  const description = isRtl ? asset.descriptionAr : asset.descriptionEn;
  const displayIndex = asset.code || String(index + 1).padStart(2, "0");

  return (
    <Reveal delay={0.05}>
      <article className="border border-[#DCE1E8] border-t-2 border-t-[#0F2036] bg-white">
        {activePhoto ? (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Architectural Visual Frame Column */}
            <div className="flex flex-col justify-between border-b border-[#DCE1E8] bg-[#F3F5F8] p-5 sm:p-7 lg:col-span-5 lg:border-b-0 lg:border-e">
              <div>
                <div className="w-full bg-white p-2.5 ring-1 ring-[#DCE1E8] shadow-[0_14px_32px_-18px_rgba(15,32,54,0.22)]">
                  <div className="relative h-[310px] w-full overflow-hidden bg-[#EEF2F6] min-[380px]:h-[360px] sm:h-[440px] lg:h-[500px]">
                    {photos.map((photo, idx) => {
                      const isActive = idx === activePhotoIndex;
                      return (
                        <Image
                          key={photo.id}
                          src={photo.src}
                          alt={isActive ? (isRtl ? photo.altAr : photo.altEn) : ""}
                          aria-hidden={!isActive}
                          fill
                          sizes="(max-width: 1024px) 92vw, 500px"
                          priority={index === 0 && idx === 0}
                          className={`object-contain transition-opacity duration-200 ease-out motion-reduce:transition-none ${
                            isActive
                              ? "z-10 opacity-100"
                              : "pointer-events-none z-0 opacity-0"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="mt-2.5 flex min-h-[2.5rem] items-start justify-between gap-3 px-0.5 text-xs leading-5 text-[#526071] sm:min-h-[1.5rem] sm:items-center">
                  <span>{isRtl ? activePhoto.captionAr : activePhoto.captionEn}</span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono-tech font-semibold tabular-nums text-[#244976]"
                  >
                    {String(activePhotoIndex + 1).padStart(2, "0")} /{" "}
                    {String(photos.length).padStart(2, "0")}
                  </span>
                </div>
              </div>

              {/* Quiet Architectural Multi-Angle Switcher */}
              {photos.length > 1 && (
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {photos.map((photo, idx) => {
                    const isActive = idx === activePhotoIndex;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-pressed={isActive}
                        className={`flex min-h-[52px] cursor-pointer items-center gap-2.5 border p-1.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] ${
                          isActive
                            ? "border-[#0F2036] bg-white text-[#0F2036] ring-1 ring-[#0F2036]"
                            : "border-[#DCE1E8] bg-white/75 text-[#526071] hover:border-[#244976] hover:bg-white hover:text-[#0F2036]"
                        }`}
                      >
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden bg-[#EEF2F6]">
                          <Image
                            src={photo.src}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="block font-mono-tech text-xs font-semibold tabular-nums text-[#244976]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="block truncate text-xs font-semibold">
                            {isRtl ? photo.labelAr : photo.labelEn}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Editorial Narrative & Specification Ledger Column */}
            <div className="flex flex-col justify-between bg-white lg:col-span-7">
              <div className="p-7 sm:p-10 lg:p-12">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono-tech text-xs font-bold tabular-nums text-[#244976]">
                    {displayIndex}
                  </span>
                  <span className="border border-[#244976]/25 bg-[#EEF3F8] px-3 py-1 text-xs font-semibold text-[#244976]">
                    {assetType}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                  {title}
                </h3>

                <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#244976]">
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span>{ownershipBadge}</span>
                </p>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#465466] sm:text-[15px]">
                  {description}
                </p>
              </div>

              <div className="border-t border-[#DCE1E8] bg-[#F7F8FA] p-7 sm:px-10 sm:py-8 lg:px-12">
                <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs font-medium text-[#526071]">
                      {isRtl ? "الموقع" : "Location"}
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-[#0F2036]">
                      {locationLabel}
                    </dd>
                    <dd className="mt-0.5 text-xs text-[#526071]">
                      {countryLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#526071]">
                      {isRtl ? "طبيعة الأصل" : "Asset Classification"}
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-[#0F2036]">
                      {assetType}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#526071]">
                      {isRtl ? "الملكية المؤسسية" : "Ownership"}
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-[#0F2036]">
                      {ownerName}
                    </dd>
                  </div>
                </dl>

                <div className="mt-7">
                  <a
                    href={asset.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 bg-[#0F2036] px-6 py-3 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#244976] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] sm:w-auto sm:text-sm"
                  >
                    <MapPin className="h-4 w-4 shrink-0" />
                    <span>
                      {isRtl
                        ? "استعراض الموقع على Google Maps"
                        : "View Location on Google Maps"}
                    </span>
                    <ExternalArrow className="h-4 w-4 shrink-0" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Editorial Layout when no image array is supplied */
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7 lg:border-e lg:border-[#DCE1E8]">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono-tech text-xs font-bold tabular-nums text-[#244976]">
                    {displayIndex}
                  </span>
                  <span className="border border-[#244976]/25 bg-[#EEF3F8] px-3 py-1 text-xs font-semibold text-[#244976]">
                    {assetType}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                  {title}
                </h3>

                <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#244976]">
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span>{ownershipBadge}</span>
                </p>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#465466] sm:text-[15px]">
                  {description}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between bg-[#F7F8FA] p-7 sm:p-10 lg:col-span-5">
              <dl className="divide-y divide-[#DCE1E8] border-y border-[#DCE1E8]">
                <div className="py-4 first:pt-3.5 last:pb-3.5">
                  <dt className="text-xs font-medium text-[#526071]">
                    {isRtl ? "الموقع" : "Location"}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#0F2036]">
                    {locationLabel}
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-xs font-medium text-[#526071]">
                    {isRtl ? "طبيعة الأصل" : "Asset Classification"}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#0F2036]">
                    {assetType}
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-xs font-medium text-[#526071]">
                    {isRtl ? "الملكية المؤسسية" : "Ownership"}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#0F2036]">
                    {ownerName}
                  </dd>
                </div>
              </dl>

              <div className="mt-7">
                <a
                  href={asset.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 bg-[#0F2036] px-6 py-3 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#244976] sm:text-sm"
                >
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>
                    {isRtl
                      ? "استعراض الموقع على Google Maps"
                      : "View Location on Google Maps"}
                  </span>
                  <ExternalArrow className="h-4 w-4 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        )}
      </article>
    </Reveal>
  );
}

export function RealEstateAssetShowcaseConcept({
  locale,
  assets,
}: RealEstateAssetShowcaseConceptProps) {
  if (!assets || assets.length === 0) {
    return null;
  }

  const isRtl = locale === "ar";

  return (
    <section
      id="our-real-estate-assets"
      aria-labelledby="real-estate-portfolio-heading"
      className="border-b border-[#DCE1E8] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-6 border-b border-[#DCE1E8] pb-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#244976]">
                {isRtl ? "المحفظة العقارية المملوكة" : "OWNED REAL ESTATE PORTFOLIO"}
              </p>
              <h2
                id="real-estate-portfolio-heading"
                className="mt-3 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-4xl"
              >
                {isRtl ? "من أصولنا العقارية" : "Our Real Estate Assets"}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#465466] lg:col-span-5">
              {isRtl
                ? "التعريف بالأصول العقارية المملوكة لمجموعة بارك المتحدة ضمن المراكز الحضرية والتجارية في المملكة."
                : "Highlighting commercial and urban real estate assets owned within United Park Group's corporate portfolio."}
            </p>
          </div>
        </Reveal>

        <div className="mt-10 space-y-8">
          {assets.map((asset, index) => (
            <RealEstateAssetCard
              key={asset.id}
              asset={asset}
              index={index}
              locale={locale}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
