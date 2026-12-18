import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { UuidSchema } from "@/lib/validations/service-request";
import {
  PHASE_B_MIGRATION_REQUIRED_MESSAGE,
  PermanentDeleteSchema,
  canPermanentlyDeleteRequests,
  checkAdminWriteRateLimit,
  isSchemaMissingError,
  recordAdminAuditLog,
  validatePermanentDeletePreconditions,
  verifySameOriginRequest,
} from "@/lib/supabase/admin-phase-b";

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

    if (!canPermanentlyDeleteRequests(admin.role)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "الحذف النهائي للطلبات متاح فقط لصلاحية المدير الأعلى (Super Admin).",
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

    const parsed = PermanentDeleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "الرقم المرجعي للتأكيد غير صالح",
        },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();

    const [
      rateRes,
      { data: currentReq, error: fetchError },
      { data: attachmentsData },
    ] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService
        .from("service_requests")
        .select("id, request_number, customer_name, service_category, status, archived_at")
        .eq("id", id)
        .maybeSingle(),
      adminService
        .from("request_attachments")
        .select("storage_path")
        .eq("request_id", id),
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
      console.error("[Delete Fetch Error]:", fetchError);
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

    const precondition = validatePermanentDeletePreconditions({
      role: admin.role,
      archivedAt: currentReq.archived_at,
      expectedRequestNumber: currentReq.request_number,
      confirmationText: parsed.data.confirmRequestNumber,
    });

    if (!precondition.ok) {
      return NextResponse.json(
        { success: false, message: precondition.message },
        { status: precondition.status }
      );
    }

    // Collect retained Storage paths before deletion for audit trace (no Storage deletion in Phase B)
    const retainedStoragePaths = (attachmentsData || [])
      .map((item) => item.storage_path)
      .filter((p): p is string => typeof p === "string" && p.length > 0);

    // Record immutable audit entry FIRST before removing the service_requests row
    const auditRes = await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "request_deleted",
      requestId: id,
      requestRef: currentReq.request_number,
      details: {
        customer_name: currentReq.customer_name,
        service_category: currentReq.service_category,
        status: currentReq.status,
        archived_at: currentReq.archived_at,
        retained_storage_paths: retainedStoragePaths,
      },
    });

    if (auditRes.migrationRequired) {
      return NextResponse.json(
        {
          success: false,
          code: "MIGRATION_REQUIRED",
          message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
        },
        { status: 503 }
      );
    }

    if (!auditRes.logged) {
      return NextResponse.json(
        {
          success: false,
          message: "تعذر تسجيل عملية الحذف في سجل التدقيق؛ تم إلغاء الحذف حفاظًا على السجل.",
        },
        { status: 500 }
      );
    }

    const { error: deleteError } = await adminService
      .from("service_requests")
      .delete()
      .eq("id", id)
      .not("archived_at", "is", null);

    if (deleteError) {
      console.error("[Delete Execute Error]:", deleteError);
      return NextResponse.json(
        { success: false, message: "تعذر حذف الطلب من قاعدة البيانات" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "تم حذف الطلب نهائيًا وتوثيق العملية في سجل التدقيق.",
      deletedRequestRef: currentReq.request_number,
    });
  } catch (err) {
    console.error("[Delete Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حذف الطلب" },
      { status: 500 }
    );
  }
}
