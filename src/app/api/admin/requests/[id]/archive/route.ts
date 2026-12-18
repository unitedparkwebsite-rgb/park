import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { UuidSchema } from "@/lib/validations/service-request";
import {
  ArchiveToggleSchema,
  PHASE_B_MIGRATION_REQUIRED_MESSAGE,
  canManageRequests,
  checkAdminWriteRateLimit,
  isSchemaMissingError,
  recordAdminAuditLog,
  verifySameOriginRequest,
} from "@/lib/supabase/admin-phase-b";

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
            "صلاحية المشاهدة (Viewer) لا تخولك أرشفة الطلبات أو استعادتها. يلزم صلاحية Admin أو Super Admin.",
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "معرف الطلب غير صحيح" },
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

    const parsed = ArchiveToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات الأرشفة غير صالحة",
        },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();

    const [rateRes, { data: currentReq, error: fetchError }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService
        .from("service_requests")
        .select("id, request_number, archived_at")
        .eq("id", id)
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

    if (fetchError) {
      if (isSchemaMissingError(fetchError)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Archive Fetch Error]:", fetchError);
      return NextResponse.json(
        { success: false, message: "تعذر قراءة بيانات الطلب من قاعدة البيانات" },
        { status: 500 }
      );
    }

    if (!currentReq) {
      return NextResponse.json(
        { success: false, message: "الطلب غير موجود في قاعدة البيانات" },
        { status: 404 }
      );
    }

    const { archived } = parsed.data;
    const nowIso = new Date().toISOString();
    const nextArchivedAt = archived ? nowIso : null;

    const { data: updatedReq, error: updateError } = await adminService
      .from("service_requests")
      .update({
        archived_at: nextArchivedAt,
        updated_at: nowIso,
      })
      .eq("id", id)
      .select("id, request_number, archived_at, updated_at")
      .single();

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
      console.error("[Archive Update Error]:", updateError);
      return NextResponse.json(
        { success: false, message: "تعذر تحديث حالة أرشفة الطلب" },
        { status: 500 }
      );
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: archived ? "request_archived" : "request_restored",
      requestId: id,
      requestRef: currentReq.request_number,
      details: {
        previous_archived_at: currentReq.archived_at ?? null,
        archived_at: nextArchivedAt,
      },
    });

    return NextResponse.json({
      success: true,
      message: archived
        ? "تمت أرشفة الطلب بنجاح"
        : "تمت استعادة الطلب إلى القائمة النشطة بنجاح",
      request: updatedReq,
    });
  } catch (err) {
    console.error("[Archive Toggle Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء تحديث الأرشفة" },
      { status: 500 }
    );
  }
}
