import crypto from "node:crypto";
export {
  detectMagicByteFormat,
  verifyFileMagicBytes,
  type VerifiedBinaryFormat,
} from "@/lib/validations/file-magic";

/**
 * Generates an unpredictable 6-digit reference number formatted strictly as UPG-YYYY-XXXXXX.
 */
export function generateReferenceNumber(year = new Date().getFullYear()): string {
  const sixDigits = crypto.randomInt(100000, 1000000);
  return `UPG-${year}-${sixDigits}`;
}

/**
 * Computes a deterministic SHA-256 fingerprint for short-window duplicate submission detection.
 */
export function computeRequestDedupeHash(params: {
  email: string;
  serviceCategory: string;
  message: string;
}): string {
  const normalized = [
    params.email.trim().toLowerCase(),
    params.serviceCategory.trim().toLowerCase(),
    params.message.replace(/\s+/g, " ").trim().toLowerCase(),
  ].join("|");
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

export interface SignedUploadFileConstraint {
  id: string;
  storagePath: string;
  originalFileName: string;
  fileSizeBytes: number;
  mimeType: string;
  ext: string;
}

export interface UploadSessionPayload {
  requestId: string;
  exp: number;
  files: SignedUploadFileConstraint[];
}

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString("hex");

function getUploadSigningSecret(): string {
  return (
    process.env.UPLOAD_SIGNING_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    EPHEMERAL_FALLBACK_SECRET
  );
}

/**
 * Creates an HMAC-SHA256 signed upload session token binding a server-generated requestId
 * to the exact pre-validated storage paths, sizes, and MIME types.
 */
export function signUploadSessionToken(
  payload: Omit<UploadSessionPayload, "exp">,
  ttlSeconds = 900
): string {
  const fullPayload: UploadSessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getUploadSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyUploadSessionToken(
  token: string
): { valid: true; payload: UploadSessionPayload } | { valid: false; reason: string } {
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, reason: "Malformed upload session token" };
  }

  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getUploadSigningSecret())
    .update(encoded)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false, reason: "Invalid upload session signature" };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as UploadSessionPayload;
    if (
      !parsed ||
      typeof parsed.requestId !== "string" ||
      !Array.isArray(parsed.files) ||
      typeof parsed.exp !== "number"
    ) {
      return { valid: false, reason: "Corrupted upload session payload" };
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return { valid: false, reason: "Upload session expired" };
    }
    return { valid: true, payload: parsed };
  } catch {
    return { valid: false, reason: "Unable to decode upload session payload" };
  }
}
