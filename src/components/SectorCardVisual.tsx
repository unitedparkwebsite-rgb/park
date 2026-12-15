"use client";

import Image from "next/image";
import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";
import { Film } from "lucide-react";

const SectorCardHoverContext = createContext(false);

interface SectorCardVisualProps {
  sectorId: string;
  name: string;
  code: string;
  image: string;
  videoSrc: string;
  posterSrc: string;
  isRtl: boolean;
  /** Controlled hover state propagated from the full parent sector card */
  isCardActive?: boolean;
}

/**
 * SectorInteractiveCard — Full-card hover/focus boundary for Homepage Sector Cards
 * Ensures hovering any area of the sector card (text, CTA area, padding, or visual)
 * activates the animated visual preview cleanly on pointer devices while keeping
 * touch interaction immediate and free of hover dependencies.
 */
export function SectorInteractiveCard({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const [isCardActive, setIsCardActive] = useState(false);

  return (
    <SectorCardHoverContext.Provider value={isCardActive}>
      <div
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") {
            setIsCardActive(true);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") {
            setIsCardActive(false);
          }
        }}
        className={className}
      >
        {children}
      </div>
    </SectorCardHoverContext.Provider>
  );
}

/**
 * SectorCardVisual — Performant, On-Demand Cinematic Preview for Homepage Sector Cards
 * - Renders static image / poster by default (instant LCP, zero bandwidth waste)
 * - preload="none" ensures no video data is fetched on initial page load
 * - Plays smoothly when the full sector card is hovered/focused, never all 3 at once
 * - Pauses immediately upon leaving the card or when scrolled out of view
 * - Respects prefers-reduced-motion
 */
export function SectorCardVisual({
  sectorId,
  name,
  code,
  image,
  videoSrc,
  posterSrc,
  isRtl,
  isCardActive = false,
}: SectorCardVisualProps) {
  const [isSelfActive, setIsSelfActive] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const contextCardActive = useContext(SectorCardHoverContext);

  const isPlaying =
    !prefersReducedMotion && (isCardActive || contextCardActive || isSelfActive);

  // Sync video playback cleanly with card-level or self-level hover/focus state
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    if (isPlaying) {
      vid.play().catch(() => {
        setIsSelfActive(false);
      });
    } else {
      vid.pause();
    }
  }, [isPlaying]);

  // IntersectionObserver: Pause video immediately if parent card leaves viewport
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && isPlaying) {
          setIsSelfActive(false);
          videoRef.current?.pause();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [isPlaying]);

  return (
    <div
      ref={containerRef}
      onFocus={() => {
        if (!prefersReducedMotion) setIsSelfActive(true);
      }}
      onBlur={() => setIsSelfActive(false)}
      className="relative h-full min-h-[220px] sm:min-h-[240px] lg:min-h-[260px] w-full overflow-hidden bg-[#EFF2F5]"
    >
      {/* 1. Instant High-Res Base Image */}
      <Image
        src={image}
        alt={name}
        fill
        sizes="(max-width: 1024px) 100vw, 25vw"
        className={`transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
          sectorId === "park-pumps"
            ? "object-contain bg-white p-6"
            : "object-cover"
        }`}
      />

      {/* 2. On-Demand Lazy Video Preview */}
      {!prefersReducedMotion && (
        <video
          ref={videoRef}
          poster={posterSrc}
          muted
          loop
          playsInline
          preload="none"
          onCanPlay={() => setVideoLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${
            isPlaying && videoLoaded ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <source src={videoSrc} type='video/mp4; codecs="avc1.4D4028"' />
          <source
            src={videoSrc.replace(/\.mp4$/, ".webm")}
            type='video/webm; codecs="vp9"'
          />
        </video>
      )}

      {/* 3. Subtle Navy Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2036]/80 via-transparent to-transparent pointer-events-none" />

      {/* 4. Cinematic Indicator Badge */}
      <div className="absolute top-3 end-3 flex items-center gap-1.5 border border-white/20 bg-[#0F2036]/75 px-2 py-0.5 text-[12px] sm:text-[10px] font-mono-tech text-white/90 backdrop-blur-xs transition-opacity duration-200">
        {isPlaying ? (
          <>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>{isRtl ? "تشغيل مباشر" : "PLAYING"}</span>
          </>
        ) : (
          <>
            <Film className="h-2.5 w-2.5 text-[#A6C4E6]" />
            <span>{isRtl ? "معاينة سينمائية" : "PREVIEW"}</span>
          </>
        )}
      </div>

      {/* 5. Mobile & Bottom Label */}
      <div className="absolute bottom-0 start-0 end-0 p-4">
        <span className="font-mono-tech text-[12px] sm:text-[11px] font-semibold tracking-widest text-white/90">
          {code} · {name}
        </span>
      </div>
    </div>
  );
}
