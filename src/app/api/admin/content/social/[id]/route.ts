import { NextRequest, NextResponse, after } from "next/server";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { UuidSchema } from "@/lib/validations/service-request";
import {
  PHASE_B_MIGRATION_REQUIRED_MESSAGE,
  canManageRequests,
  checkAdminWriteRateLimit,
  isSchemaMissingError,
  recordAdminAuditLog,
  verifySameOriginRequest,
} from "@/lib/supabase/admin-phase-b";
import { revalidateSiteContentCache } from "@/lib/supabase/site-content";
import { SocialLinkInputSchema } from "@/lib/validations/site-content";

const ToggleActiveSchema = z.object({
  isActive: z.boolean(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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
        { success: false, message: "غير مصرح لك بتنفيذ هذه العملية / Unauthorized" },
        { status: 403 }
      );
    }

    if (!canManageRequests(admin.role)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "صلاحية المشاهدة (Viewer) لا تخولك تعديل روابط التواصل. يلزم صلاحية Admin أو Super Admin.",
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "معرّف الرابط غير صحيح" },
        { status: 400 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "صيغة الطلب غير صالحة" },
        { status: 400 }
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

    const isToggleOnly =
      typeof body === "object" &&
      body !== null &&
      "isActive" in body &&
      !("url" in body) &&
      !("platform" in body);

    const nowIso = new Date().toISOString();
    let updatePayload: Record<string, unknown>;

    if (isToggleOnly) {
      const toggleParsed = ToggleActiveSchema.safeParse(body);
      if (!toggleParsed.success) {
        return NextResponse.json(
          { success: false, message: "قيمة حالة الظهور غير صالحة" },
          { status: 400 }
        );
      }
      updatePayload = {
        is_active: toggleParsed.data.isActive,
        updated_at: nowIso,
      };
    } else {
      const parsed = SocialLinkInputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            message: parsed.error.issues[0]?.message || "بيانات الرابط غير صالحة",
          },
          { status: 400 }
        );
      }
      const d = parsed.data;
      updatePayload = {
        platform: d.platform,
        label_ar: d.labelAr,
        label_en: d.labelEn,
        handle: d.handle,
        url: d.url,
        is_active: d.isActive,
        updated_at: nowIso,
      };
    }

    const { data: updated, error: updateError } = await adminService
      .from("site_social_links")
      .update(updatePayload)
      .eq("id", id)
      .select(
        "id, platform, label_ar, label_en, handle, url, is_active, sort_order, created_at, updated_at"
      )
      .maybeSingle();

    if (updateError) {
      if (isSchemaMissingError(updateError)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Social Link Update Error]:", updateError);
      return NextResponse.json(
        { success: false, message: "تعذر تحديث رابط التواصل الاجتماعي" },
        { status: 500 }
      );
    }

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "رابط التواصل غير موجود في قاعدة البيانات" },
        { status: 404 }
      );
    }

    after(async () => {
      try {
        await recordAdminAuditLog(adminService, {
          actorEmail: admin.email,
          actorRole: admin.role,
          action: "content_social_updated",
          requestId: null,
          requestRef: `site_content:social:${id}`,
          details: {
            link_id: id,
            platform: updated.platform,
            is_active: updated.is_active,
          },
        });
      } catch (err) {
        console.warn("[Social Update Audit after() Error]:", err);
      }
      revalidateSiteContentCache();
    });

    return NextResponse.json({
      success: true,
      message: isToggleOnly
        ? updated.is_active
          ? "تم تفعيل ظهور الرابط في الموقع."
          : "تم إخفاء الرابط من الموقع."
        : "تم تحديث رابط التواصل بنجاح.",
      link: {
        id: updated.id,
        platform: updated.platform,
        labelAr: updated.label_ar,
        labelEn: updated.label_en,
        handle: updated.handle,
        url: updated.url,
        isActive: updated.is_active,
        sortOrder: updated.sort_order,
        createdAt: updated.created_at,
        updatedAt: updated.updated_at,
      },
    });
  } catch (err) {
    console.error("[Social Link Update Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء تحديث الرابط" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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
        { success: false, message: "غير مصرح لك بتنفيذ هذه العملية / Unauthorized" },
        { status: 403 }
      );
    }

    if (!canManageRequests(admin.role)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "صلاحية المشاهدة (Viewer) لا تخولك حذف روابط التواصل. يلزم صلاحية Admin أو Super Admin.",
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "معرّف الرابط غير صحيح" },
        { status: 400 }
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

    const { data: deleted, error: deleteError } = await adminService
      .from("site_social_links")
      .delete()
      .eq("id", id)
      .select("id, platform, url")
      .maybeSingle();

    if (deleteError) {
      if (isSchemaMissingError(deleteError)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Social Link Delete Error]:", deleteError);
      return NextResponse.json(
        { success: false, message: "تعذر حذف رابط التواصل" },
        { status: 500 }
      );
    }

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "رابط التواصل غير موجود في قاعدة البيانات" },
        { status: 404 }
      );
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "content_social_deleted",
      requestId: null,
      requestRef: `site_content:social:${id}`,
      details: {
        link_id: id,
        platform: deleted.platform,
        url: deleted.url,
      },
    });

    after(() => {
      revalidateSiteContentCache();
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف رابط التواصل بنجاح.",
      deletedId: id,
    });
  } catch (err) {
    console.error("[Social Link Delete Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حذف الرابط" },
      { status: 500 }
    );
  }
}
