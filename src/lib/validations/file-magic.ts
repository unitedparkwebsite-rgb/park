import { ALLOWED_EXTENSION_MIME_MAP } from "@/lib/validations/service-request";

export type VerifiedBinaryFormat = "pdf" | "jpeg" | "png" | "webp";
export type VerifiedArticleImageFormat = "jpeg" | "png" | "webp";

export const ARTICLE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const RIFF_MAGIC = [0x52, 0x49, 0x46, 0x46]; // RIFF
const WEBP_MAGIC = [0x57, 0x45, 0x42, 0x50]; // WEBP at offset 8

const ARTICLE_IMAGE_EXTENSION_MIME_MAP: Record<string, string[]> = {
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  png: ["image/png"],
  webp: ["image/webp"],
};

function matchesPrefix(bytes: Uint8Array, prefix: number[], offset = 0): boolean {
  if (bytes.length < offset + prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[offset + i] !== prefix[i]) return false;
  }
  return true;
}

/**
 * Inspects file header magic bytes to determine the container format.
 * Pure Web/Node safe utility; note that binary header inspection complements
 * but does not replace antivirus/CDR scanning for active embedded content.
 */
export function detectMagicByteFormat(
  bytes: Uint8Array
): VerifiedBinaryFormat | null {
  if (matchesPrefix(bytes, PDF_MAGIC)) return "pdf";
  if (matchesPrefix(bytes, PNG_MAGIC)) return "png";
  if (matchesPrefix(bytes, JPEG_MAGIC)) return "jpeg";
  if (
    bytes.length >= 12 &&
    matchesPrefix(bytes, RIFF_MAGIC, 0) &&
    matchesPrefix(bytes, WEBP_MAGIC, 8)
  ) {
    return "webp";
  }
  return null;
}

/**
 * Validates that the binary header signature matches both the claimed extension and MIME type.
 */
export function verifyFileMagicBytes(params: {
  bytes: Uint8Array;
  fileName: string;
  mimeType: string;
}): { ok: true; detectedFormat: VerifiedBinaryFormat } | { ok: false; reason: string } {
  const { bytes, fileName, mimeType } = params;
  const lastDot = fileName.lastIndexOf(".");
  const ext = lastDot > 0 ? fileName.slice(lastDot + 1).toLowerCase() : "";
  const normalizedMime = mimeType.toLowerCase().split(";")[0].trim();

  if (!ALLOWED_EXTENSION_MIME_MAP[ext]?.includes(normalizedMime as never)) {
    return {
      ok: false,
      reason: `امتداد الملف (${fileName}) لا يطابق نوع MIME المعلن / Extension and MIME mismatch`,
    };
  }

  const detected = detectMagicByteFormat(bytes);
  if (!detected) {
    return {
      ok: false,
      reason: `توقيع محتوى الملف (${fileName}) غير معتمد أو تالف / Unsupported or invalid binary file signature`,
    };
  }

  const expectedFormat: VerifiedBinaryFormat =
    ext === "pdf" ? "pdf" : ext === "png" ? "png" : "jpeg";

  if (detected !== expectedFormat) {
    return {
      ok: false,
      reason: `محتوى الملف (${fileName}) لا يطابق صيغته المعلنة / File content signature does not match declared format`,
    };
  }

  return { ok: true, detectedFormat: detected };
}

/**
 * Strict binary signature verification for article images (JPEG, PNG, WebP only, <= 5MB).
 * Does not trust file extension or declared MIME alone.
 */
export function verifyArticleImageMagicBytes(params: {
  bytes: Uint8Array;
  fileName: string;
  mimeType: string;
}):
  | { ok: true; detectedFormat: VerifiedArticleImageFormat; canonicalExt: string; canonicalMime: string }
  | { ok: false; reason: string } {
  const { bytes, fileName, mimeType } = params;

  if (bytes.length === 0) {
    return { ok: false, reason: "ملف الصورة فارغ" };
  }
  if (bytes.length > ARTICLE_IMAGE_MAX_BYTES) {
    return {
      ok: false,
      reason: "حجم الصورة يتجاوز الحد الأقصى المسموح (5 ميجابايت)",
    };
  }

  const lastDot = fileName.lastIndexOf(".");
  const ext = lastDot > 0 ? fileName.slice(lastDot + 1).toLowerCase() : "";
  const normalizedMime = mimeType.toLowerCase().split(";")[0].trim();

  if (!ARTICLE_IMAGE_EXTENSION_MIME_MAP[ext]?.includes(normalizedMime)) {
    return {
      ok: false,
      reason: "صيغة الصورة غير مدعومة. المسموح فقط: JPEG وPNG وWebP.",
    };
  }

  const detected = detectMagicByteFormat(bytes);
  if (detected !== "jpeg" && detected !== "png" && detected !== "webp") {
    return {
      ok: false,
      reason: "توقيع الصورة غير صالح أو الملف ليس صورة JPEG/PNG/WebP فعلية.",
    };
  }

  const expectedFormat: VerifiedArticleImageFormat =
    ext === "png" ? "png" : ext === "webp" ? "webp" : "jpeg";

  if (detected !== expectedFormat) {
    return {
      ok: false,
      reason: "محتوى الصورة الفعلي لا يطابق امتداد الملف المعلن.",
    };
  }

  const canonicalExt =
    detected === "png" ? "png" : detected === "webp" ? "webp" : "jpg";
  const canonicalMime =
    detected === "png"
      ? "image/png"
      : detected === "webp"
        ? "image/webp"
        : "image/jpeg";

  return {
    ok: true,
    detectedFormat: detected,
    canonicalExt,
    canonicalMime,
  };
}
