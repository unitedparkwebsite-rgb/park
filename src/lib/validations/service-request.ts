import { z } from "zod";

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
] as const;

export const ALLOWED_EXTENSION_MIME_MAP: Record<
  string,
  readonly (typeof ALLOWED_MIME_TYPES)[number][]
> = {
  pdf: ["application/pdf"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  png: ["image/png"],
};

export const ALLOWED_EXTENSIONS = Object.keys(ALLOWED_EXTENSION_MIME_MAP);

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_ATTACHMENTS_COUNT = 3;

export const ServiceCategoryEnum = z.enum([
  "park-pumps",
  "park-contracting",
  "park-real-estate",
]);

export type ServiceCategory = z.infer<typeof ServiceCategoryEnum>;

export const UuidSchema = z.string().uuid({
  message: "المعرّف غير صالح / Invalid identifier format",
});

/**
 * Flexible phone validator matching Saudi (+966, 05...) and international numbers,
 * requiring 8-15 actual digits and 8-25 total characters on both client and server.
 */
export const phoneRegex =
  /^(\+?[0-9]{1,4}[\s-]?)?(\(?[0-9]{1,5}\)?[\s-]?)?[0-9\s-]{6,16}$/;

export function isValidPhoneNumber(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 8 || trimmed.length > 25) return false;
  if (!phoneRegex.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

export const ServiceRequestInputSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(3, {
      message:
        "الاسم يجب أن يحتوي على 3 أحرف على الأقل / Name must be at least 3 characters",
    })
    .max(120, {
      message: "الاسم طويل جدًا (الحد الأقصى 120 حرفًا) / Name is too long",
    }),
  companyName: z
    .string()
    .trim()
    .max(120, {
      message: "اسم الجهة طويل جدًا / Company name is too long",
    })
    .optional()
    .or(z.literal("")),
  email: z
    .string()
    .trim()
    .email({
      message:
        "يرجى إدخال بريد إلكتروني صحيح / Please enter a valid email address",
    })
    .max(120, {
      message:
        "البريد الإلكتروني طويل جدًا / Email address exceeds maximum length",
    }),
  phone: z
    .string()
    .trim()
    .min(8, {
      message: "رقم الهاتف غير مكتمل / Phone number is incomplete",
    })
    .max(25, {
      message: "رقم الهاتف طويل جدًا / Phone number is too long",
    })
    .refine(isValidPhoneNumber, {
      message:
        "يرجى إدخال رقم هاتف صالح (8 إلى 15 رقمًا، مثال: +966 5X XXX XXXX) / Please enter a valid phone number (8-15 digits)",
    }),
  serviceCategory: ServiceCategoryEnum,
  city: z
    .string()
    .trim()
    .min(2, {
      message:
        "يرجى تحديد المدينة أو موقع المشروع / Please enter city or project location",
    })
    .max(80, {
      message: "اسم المدينة طويل جدًا / City name is too long",
    }),
  message: z
    .string()
    .trim()
    .min(10, {
      message:
        "يرجى كتابة تفاصيل كافية عن الطلب (10 أحرف على الأقل) / Please provide at least 10 characters of details",
    })
    .max(3000, {
      message:
        "تفاصيل الطلب تجاوزت الحد الأقصى (3000 حرف) / Message exceeds maximum length",
    }),
  consent: z.boolean().refine((val) => val === true, {
    message:
      "الموافقة على معالجة البيانات إلزامية لمتابعة الطلب / Consent to process inquiry data is required",
  }),
  honeypot: z
    .string()
    .max(0, {
      message: "Invalid submission",
    })
    .optional(),
});

export type ServiceRequestInput = z.infer<typeof ServiceRequestInputSchema>;

export interface AttachmentMetadataInput {
  name: string;
  type: string;
  size: number;
}

/**
 * Extracts localized message from bilingual "AR / EN" validation strings.
 */
export function pickLocaleMessage(
  bilingualMessage: string,
  locale: "ar" | "en"
): string {
  const parts = bilingualMessage.split(" / ");
  if (parts.length < 2) return bilingualMessage;
  return locale === "ar" ? parts[0].trim() : parts.slice(1).join(" / ").trim();
}

/**
 * Strictly validates attachment extension, MIME type, pair consistency, and byte bounds.
 * Requires BOTH valid extension AND matching MIME type (never relies on either alone).
 */
export function validateAttachmentMetadata(
  file: AttachmentMetadataInput
): { valid: true; ext: string; mime: string } | { valid: false; message: string } {
  const name = (file.name || "").trim();
  if (!name) {
    return {
      valid: false,
      message: "اسم الملف المرفق غير صالح / Invalid attachment filename",
    };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return {
      valid: false,
      message: `الملف (${name}) فارغ أو غير صالح / File (${name}) is empty or invalid`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      message: `حجم الملف (${name}) يتجاوز 10 ميجابايت / File (${name}) exceeds 10MB limit`,
    };
  }

  const lastDot = name.lastIndexOf(".");
  const ext = lastDot > 0 ? name.slice(lastDot + 1).toLowerCase() : "";
  const mime = (file.type || "").toLowerCase().split(";")[0].trim();
  const allowedMimesForExt = ALLOWED_EXTENSION_MIME_MAP[ext];

  if (
    !allowedMimesForExt ||
    !mime ||
    !(ALLOWED_MIME_TYPES as readonly string[]).includes(mime) ||
    !(allowedMimesForExt as readonly string[]).includes(mime)
  ) {
    return {
      valid: false,
      message: `نوع الملف (${name}) غير مسموح به أو غير متطابق. الصيغ المعتمدة فقط: PDF, JPG, PNG / File (${name}) has an unsupported or mismatched type. Allowed: PDF, JPG, PNG`,
    };
  }

  return { valid: true, ext, mime };
}

export function validateAttachmentsMetadataList(
  files: AttachmentMetadataInput[]
): { valid: true } | { valid: false; message: string } {
  if (files.length > MAX_ATTACHMENTS_COUNT) {
    return {
      valid: false,
      message: `الحد الأقصى للمرفقات هو ${MAX_ATTACHMENTS_COUNT} ملفات فقط / Maximum ${MAX_ATTACHMENTS_COUNT} files allowed`,
    };
  }

  for (const f of files) {
    const check = validateAttachmentMetadata(f);
    if (!check.valid) return check;
  }

  return { valid: true };
}

export const UploadIntentRequestSchema = z.object({
  files: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        type: z.string().trim().max(120),
        size: z.number().int().positive().max(MAX_FILE_SIZE_BYTES),
      })
    )
    .min(1)
    .max(MAX_ATTACHMENTS_COUNT),
  honeypot: z.string().optional(),
  hp_field: z.string().optional(),
});

export const FinalizedAttachmentMetaSchema = z.object({
  id: UuidSchema,
  storagePath: z.string().min(10).max(300),
  originalFileName: z.string().min(1).max(200),
  fileSizeBytes: z.number().int().positive().max(MAX_FILE_SIZE_BYTES),
  mimeType: z.enum(ALLOWED_MIME_TYPES),
});

export const ServiceRequestJsonPayloadSchema = ServiceRequestInputSchema.extend({
  requestId: UuidSchema.optional(),
  uploadSessionToken: z.string().min(20).max(4096).optional(),
  idempotencyKey: UuidSchema.optional(),
  hp_field: z.string().optional(),
  uploadedAttachments: z
    .array(FinalizedAttachmentMetaSchema)
    .max(MAX_ATTACHMENTS_COUNT)
    .optional(),
});
