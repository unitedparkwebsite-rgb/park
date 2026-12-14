/**
 * Media & Cinematic Video Configuration — United Park Group
 *
 * 1. Hero Film (Home Page):
 *    - /media/hero-united-park.mp4 (H.264 Main@L4.0 faststart, 720p ~1.2 Mbps)
 *    - /media/hero-united-park.webm (VP9 WebM ~1.0 Mbps)
 *    - /media/v2/hero-poster.jpg (Crisp opening frame poster)
 *
 * 2. Dedicated Sector Cinematic Clips (Phase 2 Extension):
 *    - Sector 01 (Pumps): scene-01-pumps.mp4 / .webm & film-scene-01-pumps.jpg
 *    - Sector 02 (Contracting): scene-02-contracting.mp4 / .webm & film-scene-02-contracting.jpg
 *    - Sector 03 (Real Estate): scene-03-real-estate.mp4 / .webm & film-scene-03-realestate.jpg
 */

export const HERO_VIDEO_CONFIG = {
  mp4Src: "/media/hero-united-park.mp4",
  webmSrc: "/media/hero-united-park.webm",
  posterSrc: "/media/v2/hero-poster.jpg",
} as const;

export interface SectorMediaConfig {
  id: string;
  code: string;
  mp4Src: string;
  webmSrc: string;
  posterSrc: string;
  videoNoteAr?: string;
  videoNoteEn?: string;
}

export const SECTOR_MEDIA_CONFIG: Record<string, SectorMediaConfig> = {
  "park-pumps": {
    id: "park-pumps",
    code: "01",
    mp4Src: "/media/scene-01-pumps.mp4",
    webmSrc: "/media/scene-01-pumps.webm",
    posterSrc: "/media/film-scene-01-pumps.jpg",
    videoNoteAr: "منظومات ضخ المياه المتطورة وشبكات مكافحة الحريق المعتمدة",
    videoNoteEn: "Advanced fluid pumping assemblies and certified fire protection systems",
  },
  "park-contracting": {
    id: "park-contracting",
    code: "02",
    mp4Src: "/media/scene-02-contracting.mp4",
    webmSrc: "/media/scene-02-contracting.webm",
    posterSrc: "/media/film-scene-02-contracting.jpg",
    videoNoteAr: "إمكانات تنفيذية رائدة في مشاريع البنية التحتية والأعمال الكهروميكانيكية",
    videoNoteEn: "Turnkey execution capabilities in civil infrastructure and electromechanical works",
  },
  "park-real-estate": {
    id: "park-real-estate",
    code: "03",
    mp4Src: "/media/scene-03-real-estate.mp4",
    webmSrc: "/media/scene-03-real-estate.webm",
    posterSrc: "/media/film-scene-03-realestate.jpg",
    videoNoteAr: "تطوير أصول عقارية وتجارية استراتيجية مواكبة لمستهدفات رؤية 2030",
    videoNoteEn: "Strategic commercial and real estate asset developments aligned with Vision 2030",
  },
};
