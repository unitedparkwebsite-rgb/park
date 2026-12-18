import { NextRequest, NextResponse, after } from "next/server";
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
  isSiteTextsSchemaMissingError,
  revalidateSiteTextsCache,
} from "@/lib/supabase/site-texts";
import {
  getSiteTextDefinition,
  validateSiteTextUpdate,
} from "@/lib/validations/site-texts";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك تعديل النصوص.",
        },
        { status: 403 }
      );
    }

    const { key: rawKey } = await context.params;
    const key = decodeURIComponent(rawKey || "").trim();

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "صيغة الطلب غير صالحة" },
        { status: 400 }
      );
    }

    const validation = validateSiteTextUpdate(key, body);
    if (!validation.ok) {
      return NextResponse.json(
        { success: false, message: validation.message },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const rateRes = await checkAdminWriteRateLimit(admin.id, adminService);
    if (!rateRes.allowed) {
      return NextResponse.json(
        {
          success: false,
          message:
            "تم تجاوز الحد المسموح من العمليات مؤقتًا. يرجى المحاولة لاحقًا.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateRes.retryAfterSeconds) },
        }
      );
    }

    if (validation.isResetToDefault) {
      const { error: delErr } = await adminService
        .from("site_texts")
        .delete()
        .eq("key", validation.definition.key);

      if (delErr) {
        if (isSiteTextsSchemaMissingError(delErr)) {
          return NextResponse.json(
            {
              success: false,
              code: "MIGRATION_REQUIRED",
              message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
            },
            { status: 503 }
          );
        }
        console.error("[Admin SiteText Reset-via-PUT Error]:", delErr);
        return NextResponse.json(
          { success: false, message: "تعذر استعادة النص الافتراضي" },
          { status: 500 }
        );
      }

      after(async () => {
        try {
          await recordAdminAuditLog(adminService, {
            actorEmail: admin.email,
            actorRole: admin.role,
            action: "text_reset",
            requestId: null,
            requestRef: `site_text:${validation.definition.key}`,
            details: { key: validation.definition.key },
          });
        } catch (err) {
          console.warn("[SiteText Reset Audit after() Error]:", err);
        }
        revalidateSiteTextsCache();
      });

      return NextResponse.json({
        success: true,
        isModified: false,
        message: "النص مطابق للقيمة الافتراضية؛ تمت استعادة الأصل وتحديث الموقع.",
      });
    }

    const nowIso = new Date().toISOString();
    const { error: upsertErr } = await adminService.from("site_texts").upsert(
      {
        key: validation.definition.key,
        value_ar: validation.valueAr,
        value_en: validation.valueEn,
        updated_at: nowIso,
        updated_by_email: admin.email,
      },
      { onConflict: "key" }
    );

    if (upsertErr) {
      if (isSiteTextsSchemaMissingError(upsertErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin SiteText Upsert Error]:", upsertErr);
      return NextResponse.json(
        { success: false, message: "تعذر حفظ تعديل النص في قاعدة البيانات" },
        { status: 500 }
      );
    }

    after(async () => {
      try {
        await recordAdminAuditLog(adminService, {
          actorEmail: admin.email,
          actorRole: admin.role,
          action: "text_updated",
          requestId: null,
          requestRef: `site_text:${validation.definition.key}`,
          details: {
            key: validation.definition.key,
            updated_ar: validation.valueAr !== null,
            updated_en: validation.valueEn !== null,
          },
        });
      } catch (err) {
        console.warn("[SiteText Update Audit after() Error]:", err);
      }
      revalidateSiteTextsCache();
    });

    return NextResponse.json({
      success: true,
      isModified: true,
      message: "تم حفظ النص وتحديث الموقع العام بنجاح.",
    });
  } catch (err) {
    console.error("[Admin SiteText PUT Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حفظ النص" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك استعادة النصوص.",
        },
        { status: 403 }
      );
    }

    const { key: rawKey } = await context.params;
    const key = decodeURIComponent(rawKey || "").trim();
    const def = getSiteTextDefinition(key);
    if (!def) {
      return NextResponse.json(
        { success: false, message: "مفتاح النص المطلوب غير موجود" },
        { status: 404 }
      );
    }

    const adminService = createAdminServiceClient();
    const rateRes = await checkAdminWriteRateLimit(admin.id, adminService);
    if (!rateRes.allowed) {
      return NextResponse.json(
        {
          success: false,
          message:
            "تم تجاوز الحد المسموح من العمليات مؤقتًا. يرجى المحاولة لاحقًا.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateRes.retryAfterSeconds) },
        }
      );
    }

    const { error: delErr } = await adminService
      .from("site_texts")
      .delete()
      .eq("key", def.key);

    if (delErr) {
      if (isSiteTextsSchemaMissingError(delErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin SiteText DELETE Error]:", delErr);
      return NextResponse.json(
        { success: false, message: "تعذر استعادة النص الافتراضي" },
        { status: 500 }
      );
    }

    after(async () => {
      try {
        await recordAdminAuditLog(adminService, {
          actorEmail: admin.email,
          actorRole: admin.role,
          action: "text_reset",
          requestId: null,
          requestRef: `site_text:${def.key}`,
          details: { key: def.key },
        });
      } catch (err) {
        console.warn("[SiteText Delete Audit after() Error]:", err);
      }
      revalidateSiteTextsCache();
    });

    return NextResponse.json({
      success: true,
      message: "تمت استعادة النص الأصلي وتحديث الموقع العام بنجاح.",
    });
  } catch (err) {
    console.error("[Admin SiteText DELETE Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء استعادة النص" },
      { status: 500 }
    );
  }
}
