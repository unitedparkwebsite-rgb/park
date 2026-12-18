import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { UuidSchema } from "@/lib/validations/service-request";
import { recordAdminAuditLog } from "@/lib/supabase/admin-phase-b";
import { z } from "zod";

const StatusUpdateSchema = z.object({
  status: z.enum(["new", "in_progress", "completed"]),
  notes: z.string().max(500, "الملاحظات يجب أن لا تتجاوز 500 حرف").optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Verify that caller is an active authenticated admin
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك بتنفيذ هذه العملية / Unauthorized" },
        { status: 403 }
      );
    }

    // Strict Role Enforcement: Viewers cannot modify request statuses
    if (admin.role === "viewer") {
      return NextResponse.json(
        {
          success: false,
          message:
            "صلاحية المشاهدة (Viewer) لا تخولك تعديل حالة الطلبات. يلزم صلاحية Admin أو Super Admin.",
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const idCheck = UuidSchema.safeParse(id);
    if (!idCheck.success) {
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

    const parsed = StatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || "بيانات غير صالحة" },
        { status: 400 }
      );
    }

    const { status: newStatus, notes } = parsed.data;
    const adminService = createAdminServiceClient();

    // 2. Fetch existing request to capture previous status
    const { data: currentReq, error: fetchError } = await adminService
      .from("service_requests")
      .select("id, request_number, status")
      .eq("id", id)
      .maybeSingle();

    if (fetchError || !currentReq) {
      return NextResponse.json(
        { success: false, message: "الطلب غير موجود في قاعدة البيانات" },
        { status: 404 }
      );
    }

    const previousStatus = currentReq.status;

    // 3. Update the request status and updated_at
    const { data: updatedReq, error: updateError } = await adminService
      .from("service_requests")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id, request_number, status, updated_at")
      .single();

    if (updateError) {
      console.error("[Status Update Error]:", updateError);
      return NextResponse.json(
        { success: false, message: "تعذر تحديث حالة الطلب في قاعدة البيانات" },
        { status: 500 }
      );
    }

    // 4. Record audit trail in request_status_logs and Phase B admin_audit_log in parallel
    await Promise.all([
      (async () => {
        try {
          const { error: auditErr } = await adminService
            .from("request_status_logs")
            .insert({
              request_id: id,
              previous_status: previousStatus,
              new_status: newStatus,
              changed_by: admin.id,
              changed_by_email: admin.email,
              notes: notes || null,
            });
          if (auditErr) {
            console.warn("[Audit Log Warning]:", auditErr);
          }
        } catch (auditErr) {
          console.warn("[Audit Log Warning]:", auditErr);
        }
      })(),
      recordAdminAuditLog(adminService, {
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "status_changed",
        requestId: id,
        requestRef: currentReq.request_number,
        details: {
          previous_status: previousStatus,
          new_status: newStatus,
          notes: notes || null,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "تم تحديث حالة الطلب بنجاح",
      request: updatedReq,
    });
  } catch (err) {
    console.error("[Status Update Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء معالجة الطلب" },
      { status: 500 }
    );
  }
}
