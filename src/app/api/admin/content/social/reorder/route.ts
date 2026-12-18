import { NextRequest, NextResponse, after } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import {
  PHASE_B_MIGRATION_REQUIRED_MESSAGE,
  canManageRequests,
  checkAdminWriteRateLimit,
  isSchemaMissingError,
  recordAdminAuditLog,
  verifySameOriginRequest,
} from "@/lib/supabase/admin-phase-b";
import { revalidateSiteContentCache } from "@/lib/supabase/site-content";
import { SocialLinksReorderSchema } from "@/lib/validations/site-content";

export async function PATCH(req: NextRequest) {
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
            "صلاحية المشاهدة (Viewer) لا تخولك إعادة ترتيب روابط التواصل. يلزم صلاحية Admin أو Super Admin.",
        },
        { status: 403 }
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

    const parsed = SocialLinksReorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات الترتيب غير صالحة",
        },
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

    const { orderedIds } = parsed.data;
    const nowIso = new Date().toISOString();

    const updateResults = await Promise.all(
      orderedIds.map((id, index) =>
        adminService
          .from("site_social_links")
          .update({ sort_order: index, updated_at: nowIso })
          .eq("id", id)
      )
    );

    const firstError = updateResults.find((r) => r.error)?.error;
    if (firstError) {
      if (isSchemaMissingError(firstError)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Social Reorder Error]:", firstError);
      return NextResponse.json(
        { success: false, message: "تعذر حفظ الترتيب الجديد للروابط" },
        { status: 500 }
      );
    }

    after(async () => {
      try {
        await recordAdminAuditLog(adminService, {
          actorEmail: admin.email,
          actorRole: admin.role,
          action: "content_social_reordered",
          requestId: null,
          requestRef: "site_content:social",
          details: {
            ordered_ids: orderedIds,
          },
        });
      } catch (err) {
        console.warn("[Social Reorder Audit after() Error]:", err);
      }
      revalidateSiteContentCache();
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث ترتيب روابط التواصل الاجتماعي بنجاح.",
    });
  } catch (err) {
    console.error("[Social Reorder Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء إعادة الترتيب" },
      { status: 500 }
    );
  }
}
