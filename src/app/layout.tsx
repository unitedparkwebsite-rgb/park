import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import "./globals.css";

const ibmSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-sans",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f2036" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "United Park Group | شركة بارك المتحدة",
    template: "%s | United Park Group",
  },
  description:
    "United Park Group — Integrated pumping systems, engineering contracting, and strategic real estate development in Saudi Arabia since 1989.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${ibmSans.variable} ${ibmArabic.variable} ${ibmMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-[#F7F8FA] text-[#0F2036] selection:bg-[#244976] selection:text-white">
        {children}
      </body>
    </html>
  );
}
