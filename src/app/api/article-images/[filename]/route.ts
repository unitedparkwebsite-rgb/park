import { NextRequest, NextResponse } from "next/server";
import { ARTICLES_STORAGE_BUCKET } from "@/lib/supabase/articles";

const SAFE_ARTICLE_IMAGE_FILENAME_RE =
  /^[a-z0-9][a-z0-9_-]{3,120}\.(jpg|jpeg|png|webp)$/i;

const ALLOWED_IMAGE_CONTENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/**
 * Same-origin public image proxy for `article-images` bucket objects.
 * Allows `next/image` to optimize uploaded Supabase article images with `sizes`
 * without requiring `remotePatterns` modifications in `next.config.ts`.
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  if (!filename || !SAFE_ARTICLE_IMAGE_FILENAME_RE.test(filename)) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!baseUrl) {
    return NextResponse.json({ message: "Storage unavailable" }, { status: 404 });
  }

  let targetUrl: string;
  try {
    const parsed = new URL(baseUrl);
    targetUrl = `${parsed.origin}/storage/v1/object/public/${ARTICLES_STORAGE_BUCKET}/${encodeURIComponent(
      filename
    )}`;
  } catch {
    return NextResponse.json({ message: "Storage misconfigured" }, { status: 500 });
  }

  try {
    const upstream = await fetch(targetUrl, {
      cache: "force-cache",
      next: { revalidate: 86400 },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ message: "Image not found" }, { status: 404 });
    }

    const rawType = (upstream.headers.get("content-type") || "")
      .toLowerCase()
      .split(";")[0]
      .trim();
    if (!ALLOWED_IMAGE_CONTENT_TYPES.has(rawType)) {
      return NextResponse.json(
        { message: "Unsupported media type" },
        { status: 415 }
      );
    }

    const buffer = await upstream.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": rawType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ message: "Image fetch failed" }, { status: 502 });
  }
}
