"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  Compass,
  MapPin,
  ShieldCheck,
  Wrench,
  ExternalLink,
  Layers,
} from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import {
  KSA_MAIN_LANDMASS,
  KSA_FARASAN_ISLAND,
  KSA_REGIONS,
  KSA_HUBS,
  KSA_SVG_DATA,
  type HubPoint,
} from "@/data/saudiGeoData";

interface KingdomPresenceMapProps {
  locale: Locale;
  sectionTexts?: {
    title?: string;
    paragraph?: string;
  };
}

const BASE_CAM_TARGET = new THREE.Vector3(0, -0.6, 0.35);

const computeSvgPercentPosition = (hub: HubPoint) => {
  const svgX = 500 + 58 * hub.x;
  const svgY = 425 - 58 * hub.y;
  return {
    x: Math.max(2, Math.min(98, (svgX / 1000) * 100)),
    y: Math.max(2, Math.min(98, (svgY / 850) * 100)),
  };
};

export function KingdomPresenceMap({
  locale,
  sectionTexts,
}: KingdomPresenceMapProps) {
  const isRtl = locale === "ar";
  const [selectedHub, setSelectedHub] = useState<HubPoint>(KSA_HUBS[0]); // Default to Jeddah HQ
  const [hoveredHub, setHoveredHub] = useState<HubPoint | null>(null);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [isSceneReady, setIsSceneReady] = useState<boolean>(false);
  const [hubScreenPositions, setHubScreenPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const isVisibleRef = useRef<boolean>(true);

  // Mouse parallax state
  const mouseTargetRef = useRef({ x: 0, y: 0 });
  const mouseCurrentRef = useRef({ x: 0, y: 0 });

  // Update 2D screen projections from 3D camera + tilted landmass matrix
  const updateScreenProjections = useCallback(
    (camera: THREE.PerspectiveCamera, mapGroup: THREE.Group) => {
      camera.updateMatrixWorld(true);
      mapGroup.updateMatrixWorld(true);

      const positions: Record<string, { x: number; y: number }> = {};
      const tempVec = new THREE.Vector3();

      KSA_HUBS.forEach((hub) => {
        // Place pin at top of extruded mass (z = 0.72)
        tempVec.set(hub.x, hub.y, 0.72);
        tempVec.applyMatrix4(mapGroup.matrixWorld);
        tempVec.project(camera);

        // Convert normalized device coordinates [-1, 1] to percentage [0, 100]
        const pctX = ((tempVec.x + 1) / 2) * 100;
        const pctY = ((1 - tempVec.y) / 2) * 100;

        positions[hub.id] = {
          x: Math.max(2, Math.min(98, pctX)),
          y: Math.max(2, Math.min(98, pctY)),
        };
      });

      setHubScreenPositions(positions);
    },
    []
  );

  // Initialize Three.js 3D Scene
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    const mapGroup = new THREE.Group();

    try {
      // 1. Renderer Setup
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;

      // 2. Scene & Group Setup
      scene = new THREE.Scene();
      scene.add(mapGroup);

      // 3. Camera Setup (Architectural Isometric Perspective)
      const rect = container.getBoundingClientRect();
      const aspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 16 / 10;
      camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 100);
      camera.up.set(0, 0, 1);
      camera.position.set(0, -14.2, 15.2);
      camera.lookAt(BASE_CAM_TARGET);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);

      // 4. Geometry Generation from Authentic Geographic Data
      // Main Continental Landmass Shape
      const mainShape = new THREE.Shape();
      KSA_MAIN_LANDMASS.forEach(([x, y], i) => {
        if (i === 0) mainShape.moveTo(x, y);
        else mainShape.lineTo(x, y);
      });
      mainShape.closePath();

      const extrudeSettings = {
        depth: 0.65,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.05,
        bevelThickness: 0.05,
      };

      const mainGeom = new THREE.ExtrudeGeometry(mainShape, extrudeSettings);

      // Materials: Corporate Top Surface (#1E3A5F) + Deep Navy Extruded Sides (#0A1526)
      const topMaterial = new THREE.MeshStandardMaterial({
        color: 0x1e3a5f,
        roughness: 0.42,
        metalness: 0.22,
        flatShading: false,
      });

      const sideMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a1526,
        roughness: 0.75,
        metalness: 0.12,
        flatShading: false,
      });

      const mainMesh = new THREE.Mesh(mainGeom, [topMaterial, sideMaterial]);
      mapGroup.add(mainMesh);

      // Farasan Island Landmass
      if (KSA_FARASAN_ISLAND.length > 3) {
        const farasanShape = new THREE.Shape();
        KSA_FARASAN_ISLAND.forEach(([x, y], i) => {
          if (i === 0) farasanShape.moveTo(x, y);
          else farasanShape.lineTo(x, y);
        });
        farasanShape.closePath();
        const farasanGeom = new THREE.ExtrudeGeometry(farasanShape, extrudeSettings);
        const farasanMesh = new THREE.Mesh(farasanGeom, [topMaterial, sideMaterial]);
        mapGroup.add(farasanMesh);
      }

      // 5. Regional Boundaries (13 Administrative Regions Line Geometry at z = 0.71)
      const regionLineMaterial = new THREE.LineBasicMaterial({
        color: 0x5c8cb8,
        transparent: true,
        opacity: 0.45,
      });

      KSA_REGIONS.forEach((region) => {
        const points = region.points.map(([x, y]) => new THREE.Vector3(x, y, 0.71));
        const lineGeom = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.LineLoop(lineGeom, regionLineMaterial);
        mapGroup.add(line);
      });

      // 6. Ground Shadow Beneath Map
      const shadowShape = new THREE.Shape();
      KSA_MAIN_LANDMASS.forEach(([x, y], i) => {
        if (i === 0) shadowShape.moveTo(x * 1.02, y * 1.02);
        else shadowShape.lineTo(x * 1.02, y * 1.02);
      });
      shadowShape.closePath();
      const shadowGeom = new THREE.ShapeGeometry(shadowShape);
      const shadowMat = new THREE.MeshBasicMaterial({
        color: 0x020710,
        transparent: true,
        opacity: 0.45,
      });
      const shadowMesh = new THREE.Mesh(shadowGeom, shadowMat);
      shadowMesh.position.set(0, -0.15, -0.05);
      mapGroup.add(shadowMesh);

      // 7. Lighting System
      // Soft Ambient Base
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
      scene.add(ambientLight);

      // Key Directional Light (Warm White from Top-West)
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
      keyLight.position.set(-6, 12, 16);
      scene.add(keyLight);

      // Fill Directional Light (Cool Tint from East)
      const fillLight = new THREE.DirectionalLight(0x7697bd, 0.65);
      fillLight.position.set(8, -8, 12);
      scene.add(fillLight);

      // Rim Light from South
      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.35);
      rimLight.position.set(0, -15, 6);
      scene.add(rimLight);

      // Handle Resize (keeps lookAt, matrixWorldInverse, and 2D projections synchronized)
      const handleResize = () => {
        if (!container || !renderer || !camera || !scene) return;
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (width === 0 || height === 0) return;

        camera.aspect = width / height;
        // Preserve full Kingdom framing cleanly across desktop and narrow portrait mobile screens
        if (width < 768) {
          const portraitZoom = camera.aspect < 1 ? 1 / Math.max(0.56, camera.aspect * 1.08) : 1;
          camera.fov = 42;
          camera.position.set(0, -17.5 * portraitZoom, 18.5 * portraitZoom);
        } else {
          camera.fov = 34;
          camera.position.set(0, -14.2, 15.2);
        }
        camera.lookAt(BASE_CAM_TARGET);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld(true);
        mapGroup.updateMatrixWorld(true);
        renderer.setSize(width, height, false);
        renderer.render(scene, camera);
        updateScreenProjections(camera, mapGroup);
        setIsSceneReady(true);
      };

      handleResize();
      window.addEventListener("resize", handleResize);
      const resizeObserver =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(() => handleResize())
          : null;
      resizeObserver?.observe(container);

      // 8. Animation & Render Loop
      const animate = () => {
        animFrameIdRef.current = requestAnimationFrame(animate);

        if (!isVisibleRef.current || !renderer || !scene || !camera || !mapGroup) return;

        // Smooth Parallax Interpolation (Lerp)
        const lerpFactor = 0.05;
        const dx = (mouseTargetRef.current.x - mouseCurrentRef.current.x) * lerpFactor;
        const dy = (mouseTargetRef.current.y - mouseCurrentRef.current.y) * lerpFactor;
        mouseCurrentRef.current.x += dx;
        mouseCurrentRef.current.y += dy;

        // Apply subtle tilt (max ~2 degrees)
        const rotY = mouseCurrentRef.current.x * 0.035;
        const rotX = mouseCurrentRef.current.y * 0.025;

        const prevRotZ = mapGroup.rotation.z;
        const prevRotX = mapGroup.rotation.x;
        mapGroup.rotation.z = rotY;
        mapGroup.rotation.x = rotX;

        renderer.render(scene, camera);

        // Update 2D overlay positions whenever landmass rotation changes noticeably
        if (
          Math.abs(mapGroup.rotation.z - prevRotZ) > 0.0001 ||
          Math.abs(mapGroup.rotation.x - prevRotX) > 0.0001
        ) {
          updateScreenProjections(camera, mapGroup);
        }
      };

      animFrameIdRef.current = requestAnimationFrame(animate);

      // Clean up on unmount
      return () => {
        if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
        window.removeEventListener("resize", handleResize);
        resizeObserver?.disconnect();
        if (renderer) renderer.dispose();
        if (mainGeom) mainGeom.dispose();
        if (topMaterial) topMaterial.dispose();
        if (sideMaterial) sideMaterial.dispose();
      };
    } catch (err) {
      console.warn("WebGL initialization failed, switching to SVG isometric fallback:", err);
      setWebglSupported(false);
      setIsSceneReady(true);
    }
  }, [updateScreenProjections]);

  // Track IntersectionObserver to pause WebGL when scrolled away
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisibleRef.current = entry.isIntersecting;
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Mouse Parallax Handler
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    mouseTargetRef.current = { x: nx, y: ny };
  };

  const handleMouseLeave = () => {
    mouseTargetRef.current = { x: 0, y: 0 };
  };

  return (
    <section className="relative overflow-hidden border-b border-[#DCE1E8] bg-[#0A1320] py-16 text-white sm:py-24">
      {/* Background Architectural Grid & Subtle Ambient Glow */}
      <div className="pointer-events-none absolute inset-0 opacity-15">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1E3A5F15_1px,transparent_1px),linear-gradient(to_bottom,#1E3A5F15_1px,transparent_1px)] bg-[size:40px_40px]" />
        <div className="absolute top-1/4 left-1/3 h-96 w-96 rounded-full bg-[#244976]/30 blur-[120px]" />
        <div className="absolute bottom-10 right-1/4 h-80 w-80 rounded-full bg-[#1E3A5F]/25 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-xs border border-sky-400/20 bg-sky-500/10 px-3 py-1 font-mono-tech text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Compass className="h-3.5 w-3.5 animate-spin-slow" />
              <span>{isRtl ? "تواجدنا في أنحاء المملكة" : "KINGDOM-WIDE PRESENCE"}</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {sectionTexts?.title ??
                (isRtl
                  ? "نخدم مختلف مناطق ومشاريع المملكة العربية السعودية"
                  : "Serving Key Infrastructure Projects Across Saudi Arabia")}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {sectionTexts?.paragraph ??
                (isRtl
                  ? "منظومة هندسية وتشغيلية متكاملة تنطلق من مقرنا الرئيسي بجدة، وتغطي المشاريع الاستراتيجية والتجارية والصناعية في شتى مناطق المملكة وفق أعلى المعايير المعتمدة."
                  : "An integrated engineering and supply network originating from our Corporate HQ in Jeddah, serving strategic, commercial, and industrial sites across Saudi Arabia.")}
            </p>
          </div>

          {/* Quick Stats Counter */}
          <div className="flex items-center gap-4 border-t border-white/10 pt-4 font-mono-tech text-xs sm:border-t-0 sm:pt-0">
            <div className="rounded-xs border border-white/10 bg-white/5 px-3 py-2 text-center">
              <div className="text-lg font-bold text-sky-400">13</div>
              <div className="text-[12px] sm:text-[10px] text-slate-400">{isRtl ? "منطقة إدارية" : "Regions"}</div>
            </div>
            <div className="rounded-xs border border-white/10 bg-white/5 px-3 py-2 text-center">
              <div className="text-lg font-bold text-amber-400">100%</div>
              <div className="text-[12px] sm:text-[10px] text-slate-400">{isRtl ? "تغطية معتمدة" : "Coverage"}</div>
            </div>
            <div className="rounded-xs border border-white/10 bg-white/5 px-3 py-2 text-center">
              <div className="text-lg font-bold text-emerald-400">HQ</div>
              <div className="text-[12px] sm:text-[10px] text-slate-400">{isRtl ? "جدة — المقر" : "Jeddah"}</div>
            </div>
          </div>
        </div>

        {/* Main Interactive Stage: 3D Map + Executive Details Card */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* 3D Map Viewport (Takes 7 Cols on Desktop) */}
          <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="group relative h-[480px] w-full cursor-grab touch-pan-y overflow-hidden rounded-xs border border-white/10 bg-[#070E18] shadow-2xl sm:h-[580px] lg:col-span-7 xl:col-span-8"
          >
            {/* Top Viewport Legend */}
            <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-none">
              <div className="flex items-center gap-2 rounded-xs border border-white/10 bg-[#0A1320]/80 px-2.5 py-1 text-[12px] sm:text-[11px] font-mono-tech backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
                <span className="text-slate-200">{isRtl ? "المقر الرئيسي (جدة)" : "Corporate HQ"}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xs border border-white/10 bg-[#0A1320]/80 px-2.5 py-1 text-[12px] sm:text-[11px] font-mono-tech backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                <span className="text-slate-200">{isRtl ? "تغطية استراتيجية" : "Strategic Hubs"}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xs border border-white/10 bg-[#0A1320]/80 px-2.5 py-1 text-[12px] sm:text-[11px] font-mono-tech backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                <span className="text-slate-200">{isRtl ? "نطاق مشاريع معتمد" : "Project Sites"}</span>
              </div>
            </div>

            {/* Three.js 3D Canvas */}
            {webglSupported ? (
              <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full outline-none transition-opacity duration-200"
                style={{ opacity: isSceneReady ? 1 : 0 }}
              />
            ) : (
              /* High-Fidelity SVG Isometric Fallback */
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <div className="relative aspect-[1000/850] w-full max-h-[500px] max-w-full">
                  <svg
                    viewBox={KSA_SVG_DATA.viewBox}
                    className="h-full w-full filter drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]"
                  >
                    {/* Extruded Side Shadow */}
                    <path
                      d={KSA_SVG_DATA.mainPath}
                      transform="translate(0, 16)"
                      fill="#0A1526"
                      opacity="0.8"
                    />
                    {/* Top Face */}
                    <path
                      d={KSA_SVG_DATA.mainPath}
                      fill="#1E3A5F"
                      stroke="#38BDF8"
                      strokeWidth="1.5"
                    />
                    {/* Region Borders */}
                    {KSA_REGIONS.length > 0 &&
                      KSA_SVG_DATA.regionPaths.map((rp) => (
                        <path
                          key={rp.id}
                          d={rp.d}
                          fill="none"
                          stroke="#5C8CB8"
                          strokeWidth="0.8"
                          strokeOpacity="0.4"
                        />
                      ))}
                  </svg>
                </div>
              </div>
            )}

            {/* 2D Interactive Pins Layer (Projected from 3D coordinates) */}
            {/* Pins render only once camera matrices + all hub coordinates are computed */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-200"
              style={{
                opacity:
                  webglSupported &&
                  (!isSceneReady ||
                    Object.keys(hubScreenPositions).length < KSA_HUBS.length)
                    ? 0
                    : 1,
              }}
            >
              {KSA_HUBS.map((hub) => {
                const isHq = hub.type === "headquarters";
                const isStrategic = hub.type === "strategic-coverage";
                const isSelected = selectedHub.id === hub.id;
                const pos = webglSupported
                  ? hubScreenPositions[hub.id]
                  : computeSvgPercentPosition(hub);

                // If WebGL projections are not ready yet, do not render pins at temporary top/left values
                if (!pos) return null;

                const left = `${pos.x}%`;
                const top = `${pos.y}%`;

                return (
                  <div
                    key={hub.id}
                    data-hub-marker={hub.id}
                    style={{ left, top }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
                  >
                    <button
                      onClick={() => setSelectedHub(hub)}
                      onMouseEnter={() => setHoveredHub(hub)}
                      onMouseLeave={() => setHoveredHub(null)}
                      aria-label={`${isRtl ? hub.nameAr : hub.nameEn} - ${isRtl ? hub.tagAr : hub.tagEn}`}
                      className="group relative flex h-11 w-11 items-center justify-center transition-transform duration-100 active:scale-95 focus:outline-none"
                    >
                      {/* Pulse Ring for HQ & Selected Hub */}
                      {(isHq || isSelected) && (
                        <span
                          className={`absolute h-8 w-8 rounded-full animate-ping opacity-60 ${
                            isHq ? "bg-amber-400" : "bg-sky-400"
                          }`}
                        />
                      )}

                      {/* Beacon Marker */}
                      <span
                        className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                          isSelected
                            ? "scale-125 border-white bg-amber-400 shadow-[0_0_15px_#f59e0b]"
                            : isHq
                            ? "border-amber-300 bg-amber-500 shadow-[0_0_12px_#d97706]"
                            : isStrategic
                            ? "border-sky-300 bg-sky-500 shadow-[0_0_10px_#0284c7]"
                            : "border-slate-300 bg-emerald-500 shadow-[0_0_6px_#10b981]"
                        }`}
                      >
                        {isHq && <Building2 className="h-2.5 w-2.5 text-slate-950" />}
                        {!isHq && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </span>

                      {/* Permanent Badge for Jeddah HQ, Riyadh & Khobar */}
                      {(isHq || isStrategic || isSelected) && (
                        <div
                          className={`absolute ${
                            pos && pos.y > 75 ? "bottom-7" : "top-7"
                          } ${
                            pos.x > 65
                              ? "max-sm:right-0"
                              : pos.x < 35
                              ? "max-sm:left-0"
                              : ""
                          } ${
                            isStrategic && !isHq && !isSelected ? "max-sm:hidden" : ""
                          } whitespace-nowrap max-sm:whitespace-normal max-sm:max-w-[140px] max-sm:text-center max-sm:leading-tight rounded-xs border px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] font-bold backdrop-blur-md transition-all ${
                            isSelected
                              ? "border-amber-400/80 bg-amber-500/20 text-amber-200 shadow-md"
                              : isHq
                              ? "border-amber-400/40 bg-[#0A1320]/90 text-amber-300"
                              : "border-sky-400/40 bg-[#0A1320]/90 text-sky-200"
                          }`}
                        >
                          {isRtl ? hub.nameAr : hub.nameEn}
                          {isHq && (
                            <span className="mr-1 text-[12px] sm:text-[9px] text-amber-400">
                              {isRtl ? " (المقر)" : " (HQ)"}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Hover Tooltip for Field Coverage Nodes */}
                      {!isHq && !isStrategic && !isSelected && hoveredHub?.id === hub.id && (
                        <div className="absolute -top-7 whitespace-nowrap rounded-xs border border-white/20 bg-[#070E18]/95 px-2 py-0.5 font-mono-tech text-[12px] sm:text-[10px] text-white shadow-lg backdrop-blur-md">
                          {isRtl ? hub.nameAr : hub.nameEn}
                        </div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Bottom Status Ticker */}
            <div className="absolute right-4 bottom-4 z-20 hidden items-center gap-2 rounded-xs border border-white/10 bg-[#0A1320]/80 px-3 py-1 font-mono-tech text-[12px] sm:text-[11px] text-slate-400 backdrop-blur-md sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                {isRtl
                  ? "شبكة التغطية الميدانية نشطة في كافة القطاعات"
                  : "Field operations active across all provinces"}
              </span>
            </div>
          </div>

          {/* Executive Hub Details Card (Takes 5 Cols on Desktop) */}
          <div className="lg:col-span-5 xl:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedHub.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="flex flex-col justify-between rounded-xs border border-white/10 bg-[#0F2036] p-6 shadow-xl"
              >
                <div>
                  {/* Category Badge & Status */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-xs px-2.5 py-1 font-mono-tech text-xs font-semibold ${
                        selectedHub.type === "headquarters"
                          ? "border border-amber-400/30 bg-amber-400/10 text-amber-300"
                          : selectedHub.type === "strategic-coverage"
                          ? "border border-sky-400/30 bg-sky-400/10 text-sky-300"
                          : "border border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                      }`}
                    >
                      <MapPin className="h-3 w-3" />
                      {isRtl ? selectedHub.tagAr : selectedHub.tagEn}
                    </span>
                    <span className="font-mono-tech text-[12px] sm:text-[11px] text-slate-400">
                      {selectedHub.lat.toFixed(2)}°N, {selectedHub.lng.toFixed(2)}°E
                    </span>
                  </div>

                  {/* City Title */}
                  <div className="mt-4">
                    <h3 className="text-2xl font-bold tracking-tight text-white">
                      {isRtl ? selectedHub.nameAr : selectedHub.nameEn}
                    </h3>
                    <p className="mt-0.5 font-mono-tech text-xs text-sky-300">
                      {isRtl ? selectedHub.regionAr : selectedHub.regionEn}
                    </p>
                  </div>

                  {/* Operational Capabilities */}
                  <div className="mt-5 rounded-xs border border-white/5 bg-white/5 p-3.5">
                    <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold text-slate-300">
                      <Wrench className="h-3.5 w-3.5 text-sky-400" />
                      <span>{isRtl ? "الدور الهندسي والتشغيلي" : "OPERATIONAL SCOPE"}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {isRtl ? selectedHub.capabilitiesAr : selectedHub.capabilitiesEn}
                    </p>
                  </div>

                  {/* Landmark Projects Documented in this Hub */}
                  <div className="mt-5">
                    <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold text-slate-300">
                      <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                      <span>
                        {isRtl ? "مشاريع معتمدة موثقة في المنطقة" : "DOCUMENTED LANDMARK PROJECTS"}
                      </span>
                    </div>
                    <ul className="mt-2.5 space-y-2">
                      {(isRtl
                        ? selectedHub.landmarkProjectsAr
                        : selectedHub.landmarkProjectsEn
                      ).map((project, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs leading-snug text-slate-300"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>{project}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Call to Action Button */}
                <div className="mt-6 border-t border-white/10 pt-5">
                  <Link
                    href={`/${locale}/request-service?hub=${selectedHub.id}`}
                    className="group flex w-full items-center justify-center gap-2 rounded-xs bg-[#244976] px-4 py-2.5 text-center font-mono-tech text-xs font-semibold text-white shadow-sm transition-colors hover:bg-sky-600 focus:outline-none max-lg:min-h-[44px]"
                  >
                    <span>
                      {isRtl
                        ? `طلب خدمة / توريد في ${selectedHub.nameAr}`
                        : `Request Service in ${selectedHub.nameEn}`}
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 transition-transform group-hover:translate-x-1 ${
                        isRtl ? "rotate-180 group-hover:-translate-x-1" : ""
                      }`}
                    />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
