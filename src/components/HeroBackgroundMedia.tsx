"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface HeroBackgroundMediaProps {
  posterSrc: string;
  posterAlt: string;
  mp4Src: string;
  webmSrc?: string;
  objectPosition?: "center" | "top";
  sectionRef: React.RefObject<HTMLElement | null>;
}

/**
 * Shared resilient hero media layer:
 * - Always renders the instant high-resolution poster image on frame 0 (unoptimized direct CDN load)
 * - Keeps <video> hidden (opacity-0) until frames are actively decoded and advancing
 * - Provides both H.264 Main@L4.0 MP4 and VP9 WebM sources with explicit codec hints
 * - Gracefully reveals the crisp poster if a slow connection stalls >1.5s, resuming seamlessly
 */
export function HeroBackgroundMedia({
  posterSrc,
  posterAlt,
  mp4Src,
  webmSrc,
  objectPosition = "center",
  sectionRef,
}: HeroBackgroundMediaProps) {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [mounted, setMounted] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoVisible, setVideoVisible] = useState(false);

  const objectPosClass =
    objectPosition === "top" ? "object-cover object-top" : "object-cover object-center";

  useEffect(() => {
    setMounted(true);
    return () => {
      if (stallTimerRef.current) clearTimeout(stallTimerRef.current);
    };
  }, []);

  const canPlayVideo = mounted && !prefersReducedMotion && !videoFailed;

  useEffect(() => {
    if (!canPlayVideo) return;
    const vid = videoRef.current;
    if (!vid) return;

    const tryPlay = () => {
      if (vid.paused) {
        vid.play().catch(() => {});
      }
    };

    tryPlay();

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          tryPlay();
        } else if (typeof window !== "undefined" && window.scrollY > 350) {
          vid.pause();
        }
      },
      { threshold: 0.08 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
      vid.pause();
    };
  }, [canPlayVideo, sectionRef]);

  const revealIfAdvancing = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (stallTimerRef.current) {
      clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
    if (!videoVisible && vid.readyState >= 2 && vid.currentTime > 0.04) {
      setVideoVisible(true);
    }
  };

  const handleStallOrWait = () => {
    if (stallTimerRef.current) return;
    stallTimerRef.current = setTimeout(() => {
      stallTimerRef.current = null;
      const vid = videoRef.current;
      if (vid && vid.readyState < 3) {
        setVideoVisible(false);
        vid.play().catch(() => {});
      }
    }, 1500);
  };

  return (
    <div className="absolute inset-0 -z-20 overflow-hidden">
      {/* Direct crisp architectural poster — guaranteed instant visibility on frame 0 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={posterSrc}
        alt={posterAlt}
        fetchPriority="high"
        decoding="async"
        className={`absolute inset-0 h-full w-full ${objectPosClass}`}
      />

      {canPlayVideo && (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onCanPlay={() => {
            const vid = videoRef.current;
            if (vid && vid.paused) vid.play().catch(() => {});
            revealIfAdvancing();
          }}
          onPlaying={revealIfAdvancing}
          onTimeUpdate={revealIfAdvancing}
          onWaiting={handleStallOrWait}
          onStalled={handleStallOrWait}
          onError={() => {
            setVideoVisible(false);
            setVideoFailed(true);
          }}
          className={`absolute inset-0 h-full w-full ${objectPosClass} transition-opacity duration-500 ease-out motion-reduce:hidden ${
            videoVisible ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <source src={mp4Src} type='video/mp4; codecs="avc1.4D4028"' />
          {webmSrc && <source src={webmSrc} type='video/webm; codecs="vp9"' />}
        </video>
      )}
    </div>
  );
}
