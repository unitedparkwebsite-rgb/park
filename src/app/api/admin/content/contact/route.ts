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
import { ContactSettingsInputSchema } from "@/lib/validations/site-content";

export async function PUT(req: NextRequest) {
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
            "صلاحية المشاهدة (Viewer) لا تخولك تعديل محتوى الموقع. يلزم صلاحية Admin أو Super Admin.",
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

    const parsed = ContactSettingsInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات التواصل غير صالحة",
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

    const data = parsed.data;
    const nowIso = new Date().toISOString();

    const { error: upsertError } = await adminService
      .from("site_contact_settings")
      .upsert(
        {
          id: "default",
          unified_phone: data.unifiedPhone,
          phone: data.phone,
          fax: data.fax,
          email: data.email,
          website: data.website,
          address_ar: data.addressAr,
          address_en: data.addressEn,
          riyadh_address_ar: data.riyadhAddressAr,
          riyadh_address_en: data.riyadhAddressEn,
          workshops_ar: data.workshopsAr,
          workshops_en: data.workshopsEn,
          updated_at: nowIso,
          updated_by_email: admin.email,
        },
        { onConflict: "id" }
      );

    if (upsertError) {
      if (isSchemaMissingError(upsertError)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Contact Settings Upsert Error]:", upsertError);
      return NextResponse.json(
        { success: false, message: "تعذر حفظ بيانات التواصل في قاعدة البيانات" },
        { status: 500 }
      );
    }

    after(async () => {
      try {
        await recordAdminAuditLog(adminService, {
          actorEmail: admin.email,
          actorRole: admin.role,
          action: "content_contact_updated",
          requestId: null,
          requestRef: "site_content:contact",
          details: {
            unified_phone: data.unifiedPhone,
            phone: data.phone,
            email: data.email,
          },
        });
      } catch (err) {
        console.warn("[Contact Audit after() Error]:", err);
      }
      revalidateSiteContentCache();
    });

    return NextResponse.json({
      success: true,
      message: "تم حفظ بيانات التواصل وتحديث صفحات الموقع بنجاح.",
      contact: data,
      updatedAt: nowIso,
    });
  } catch (err) {
    console.error("[Contact Settings Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حفظ بيانات التواصل" },
      { status: 500 }
    );
  }
}
