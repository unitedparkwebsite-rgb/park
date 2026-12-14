import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerClient } from "@/lib/supabase/server";
import { checkServiceRequestRateLimit } from "@/lib/security/rate-limit";
import {
  generateReferenceNumber,
  signUploadSessionToken,
  verifyUploadSessionToken,
  type SignedUploadFileConstraint,
} from "@/lib/security/file-signature";
import {
  ALLOWED_EXTENSION_MIME_MAP,
  UploadIntentRequestSchema,
  UuidSchema,
  validateAttachmentsMetadataList,
} from "@/lib/validations/service-request";

function sanitizeFileName(rawName: string): string {
  const cleaned = rawName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60);
  return cleaned || "attachment";
}

export async function POST(req: NextRequest) {
  try {
    let supabase: ReturnType<typeof createServerClient> | null = null;
    try {
      supabase = createServerClient();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message:
            "خدمة التخزين غير مهيأة حاليًا. يرجى التواصل عبر info@park.com.sa / Storage service is not configured.",
        },
        { status: 503 }
      );
    }

    const rateRes = await checkServiceRequestRateLimit(
      req,
      "upload_intent",
      supabase
    );
    if (!rateRes.allowed) {
      return NextResponse.json(
        {
          success: false,
          message:
            "تم تجاوز الحد المسموح لطلبات رفع الملفات. يرجى المحاولة لاحقًا / Upload rate limit exceeded. Please try again later.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateRes.retryAfterSeconds) },
        }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "صيغة الطلب غير صالحة / Invalid JSON request body",
        },
        { status: 400 }
      );
    }

    const parsed = UploadIntentRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          errors: {
            attachments:
              parsed.error.issues[0]?.message ||
              "بيانات المرفقات غير صالحة / Invalid attachment metadata",
          },
          message: "بيانات المرفقات غير صالحة / Invalid attachment metadata",
        },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot || parsed.data.hp_field) {
      return NextResponse.json({
        success: true,
        requestId: crypto.randomUUID(),
        requestNumber: generateReferenceNumber(),
        uploadSessionToken: "",
        uploads: [],
      });
    }

    const metaCheck = validateAttachmentsMetadataList(parsed.data.files);
    if (!metaCheck.valid) {
      return NextResponse.json(
        {
          success: false,
          errors: { attachments: metaCheck.message },
          message: metaCheck.message,
        },
        { status: 400 }
      );
    }

    const requestId = crypto.randomUUID();
    const constraints: SignedUploadFileConstraint[] = [];
    const uploads: Array<{
      id: string;
      storagePath: string;
      signedUrl: string;
      token: string;
      originalFileName: string;
      fileSizeBytes: number;
      mimeType: string;
    }> = [];

    for (const f of parsed.data.files) {
      const ext = f.name.split(".").pop()?.toLowerCase() || "";
      const normalizedMime = f.type.toLowerCase().split(";")[0].trim();
      if (!ALLOWED_EXTENSION_MIME_MAP[ext]?.includes(normalizedMime as never)) {
        return NextResponse.json(
          {
            success: false,
            errors: {
              attachments: `نوع الملف (${f.name}) غير مسموح أو غير متطابق / Disallowed file type`,
            },
          },
          { status: 400 }
        );
      }

      const fileId = crypto.randomUUID();
      const storagePath = `requests/${requestId}/${fileId}-${sanitizeFileName(f.name)}`;

      const { data: signedData, error: signError } = await supabase.storage
        .from("request-attachments")
        .createSignedUploadUrl(storagePath);

      if (signError || !signedData?.signedUrl || !signedData?.token) {
        console.error("[UploadIntent] Failed to create signed upload URL:", signError);
        return NextResponse.json(
          {
            success: false,
            errors: {
              attachments:
                "تعذر تهيئة رابط الرفع الآمن للمرفقات حاليًا / Unable to initialize secure attachment upload",
            },
            message:
              "تعذر تهيئة رابط الرفع الآمن للمرفقات حاليًا / Unable to initialize secure attachment upload",
          },
          { status: 503 }
        );
      }

      constraints.push({
        id: fileId,
        storagePath,
        originalFileName: f.name,
        fileSizeBytes: f.size,
        mimeType: normalizedMime,
        ext,
      });

      uploads.push({
        id: fileId,
        storagePath,
        signedUrl: signedData.signedUrl,
        token: signedData.token,
        originalFileName: f.name,
        fileSizeBytes: f.size,
        mimeType: normalizedMime,
      });
    }

    const uploadSessionToken = signUploadSessionToken({
      requestId,
      files: constraints,
    });

    return NextResponse.json(
      {
        success: true,
        requestId,
        uploadSessionToken,
        uploads,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[UploadIntent] Unhandled error:", err);
    return NextResponse.json(
      {
        success: false,
        message:
          "حدث خطأ غير متوقع أثناء تهيئة رفع المرفقات / Unexpected error preparing file upload",
      },
      { status: 500 }
    );
  }
}

const CleanupSchema = z.object({
  requestId: UuidSchema,
  uploadSessionToken: z.string().min(20),
  storagePaths: z.array(z.string().min(5).max(300)).min(1).max(3),
});

export async function DELETE(req: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const parsed = CleanupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const verified = verifyUploadSessionToken(parsed.data.uploadSessionToken);
    if (!verified.valid || verified.payload.requestId !== parsed.data.requestId) {
      return NextResponse.json({ success: false }, { status: 403 });
    }

    const allowedPaths = new Set(verified.payload.files.map((f) => f.storagePath));
    const safePaths = parsed.data.storagePaths.filter((p) => allowedPaths.has(p));
    if (safePaths.length === 0) {
      return NextResponse.json({ success: false }, { status: 403 });
    }

    const supabase = createServerClient();
    await supabase.storage.from("request-attachments").remove(safePaths);
    return NextResponse.json({ success: true, removedCount: safePaths.length });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
