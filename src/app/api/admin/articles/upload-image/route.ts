import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import {
  PHASE_B_MIGRATION_REQUIRED_MESSAGE,
  canManageRequests,
  checkAdminWriteRateLimit,
  recordAdminAuditLog,
  verifySameOriginRequest,
} from "@/lib/supabase/admin-phase-b";
import {
  ARTICLES_STORAGE_BUCKET,
  isArticlesSchemaMissingError,
} from "@/lib/supabase/articles";
import {
  ARTICLE_IMAGE_MAX_BYTES,
  verifyArticleImageMagicBytes,
} from "@/lib/validations/file-magic";

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOriginRequest(req)) {
      return NextResponse.json(
        { success: false, message: "مصدر الطلب غير مصرح به" },
        { status: 403 }
      );
    }

    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك / Unauthorized" },
        { status: 403 }
      );
    }

    if (!canManageRequests(admin.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "صلاحية المشاهدة (Viewer) لا تخولك رفع الصور.",
        },
        { status: 403 }
      );
    }

    const adminService = createAdminServiceClient();
    const rateRes = await checkAdminWriteRateLimit(admin.id, adminService);
    if (!rateRes.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "تم تجاوز الحد المسموح من العمليات مؤقتًا. يرجى المحاولة لاحقًا.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateRes.retryAfterSeconds) },
        }
      );
    }

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json(
        { success: false, message: "تعذر قراءة بيانات الملف المرفوع" },
        { status: 400 }
      );
    }

    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { success: false, message: "يرجى اختيار ملف صورة صالح" },
        { status: 400 }
      );
    }

    if (fileEntry.size === 0) {
      return NextResponse.json(
        { success: false, message: "ملف الصورة فارغ" },
        { status: 400 }
      );
    }
    if (fileEntry.size > ARTICLE_IMAGE_MAX_BYTES) {
      return NextResponse.json(
        {
          success: false,
          message: "حجم الصورة يتجاوز الحد الأقصى المسموح (5 ميجابايت)",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    const magicCheck = verifyArticleImageMagicBytes({
      bytes,
      fileName: fileEntry.name || "image",
      mimeType: fileEntry.type || "",
    });

    if (!magicCheck.ok) {
      return NextResponse.json(
        { success: false, message: magicCheck.reason },
        { status: 400 }
      );
    }

    const safeFileName = `art-${Date.now()}-${crypto
      .randomBytes(8)
      .toString("hex")}.${magicCheck.canonicalExt}`;

    const { error: uploadError } = await adminService.storage
      .from(ARTICLES_STORAGE_BUCKET)
      .upload(safeFileName, Buffer.from(bytes), {
        contentType: magicCheck.canonicalMime,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      if (isArticlesSchemaMissingError(uploadError)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Article Image Upload Error]:", uploadError);
      return NextResponse.json(
        { success: false, message: "تعذر رفع الصورة إلى وحدة التخزين" },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = adminService.storage
      .from(ARTICLES_STORAGE_BUCKET)
      .getPublicUrl(safeFileName);

    const proxyUrl = `/api/article-images/${safeFileName}`;

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "article_image_uploaded",
      requestId: null,
      requestRef: `article_image:${safeFileName}`,
      details: {
        file_name: safeFileName,
        mime_type: magicCheck.canonicalMime,
        size_bytes: bytes.length,
      },
    });

    return NextResponse.json({
      success: true,
      url: publicUrl,
      proxyUrl,
      fileName: safeFileName,
      mimeType: magicCheck.canonicalMime,
      sizeBytes: bytes.length,
    });
  } catch (err) {
    console.error("[Article Image Upload Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء رفع الصورة" },
      { status: 500 }
    );
  }
}
