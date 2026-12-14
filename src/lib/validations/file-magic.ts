import { ALLOWED_EXTENSION_MIME_MAP } from "@/lib/validations/service-request";

export type VerifiedBinaryFormat = "pdf" | "jpeg" | "png";

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];

function matchesPrefix(bytes: Uint8Array, prefix: number[]): boolean {
  if (bytes.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[i] !== prefix[i]) return false;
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
