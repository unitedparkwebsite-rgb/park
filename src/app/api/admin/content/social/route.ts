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
import { SocialLinkInputSchema } from "@/lib/validations/site-content";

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
        { success: false, message: "غير مصرح لك بتنفيذ هذه العملية / Unauthorized" },
        { status: 403 }
      );
    }

    if (!canManageRequests(admin.role)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "صلاحية المشاهدة (Viewer) لا تخولك إضافة روابط التواصل. يلزم صلاحية Admin أو Super Admin.",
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

    const adminService = createAdminServiceClient();
    const [rateRes, { data: maxRow, error: orderFetchError }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService
        .from("site_social_links")
        .select("sort_order")
        .order("sort_order", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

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

    if (orderFetchError && isSchemaMissingError(orderFetchError)) {
      return NextResponse.json(
        {
          success: false,
          code: "MIGRATION_REQUIRED",
          message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
        },
        { status: 503 }
      );
    }

    const nextOrder =
      maxRow && typeof maxRow.sort_order === "number"
        ? maxRow.sort_order + 1
        : 0;

    const d = parsed.data;
    const { data: inserted, error: insertError } = await adminService
      .from("site_social_links")
      .insert({
        platform: d.platform,
        label_ar: d.labelAr,
        label_en: d.labelEn,
        handle: d.handle,
        url: d.url,
        is_active: d.isActive,
        sort_order: nextOrder,
      })
      .select(
        "id, platform, label_ar, label_en, handle, url, is_active, sort_order, created_at, updated_at"
      )
      .single();

    if (insertError) {
      if (isSchemaMissingError(insertError)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Social Link Insert Error]:", insertError);
      return NextResponse.json(
        { success: false, message: "تعذر إضافة رابط التواصل الاجتماعي" },
        { status: 500 }
      );
    }

    after(async () => {
      try {
        await recordAdminAuditLog(adminService, {
          actorEmail: admin.email,
          actorRole: admin.role,
          action: "content_social_created",
          requestId: null,
          requestRef: `site_content:social:${inserted.id}`,
          details: {
            link_id: inserted.id,
            platform: d.platform,
            url: d.url,
          },
        });
      } catch (err) {
        console.warn("[Social Create Audit after() Error]:", err);
      }
      revalidateSiteContentCache();
    });

    return NextResponse.json(
      {
        success: true,
        message: "تمت إضافة رابط التواصل بنجاح.",
        link: {
          id: inserted.id,
          platform: inserted.platform,
          labelAr: inserted.label_ar,
          labelEn: inserted.label_en,
          handle: inserted.handle,
          url: inserted.url,
          isActive: inserted.is_active,
          sortOrder: inserted.sort_order,
          createdAt: inserted.created_at,
          updatedAt: inserted.updated_at,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Social Link Create Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء إضافة الرابط" },
      { status: 500 }
    );
  }
}
