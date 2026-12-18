import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { UuidSchema } from "@/lib/validations/service-request";
import {
  InternalNoteCreateSchema,
  PHASE_B_MIGRATION_REQUIRED_MESSAGE,
  canManageRequests,
  checkAdminWriteRateLimit,
  isSchemaMissingError,
  recordAdminAuditLog,
  verifySameOriginRequest,
} from "@/lib/supabase/admin-phase-b";

export async function POST(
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
            "صلاحية المشاهدة (Viewer) لا تخولك إضافة ملاحظات داخلية. يلزم صلاحية Admin أو Super Admin.",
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

    const parsed = InternalNoteCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات الملاحظة غير صالحة",
        },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();

    const [rateRes, { data: currentReq, error: fetchError }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService
        .from("service_requests")
        .select("id, request_number")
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

    if (fetchError || !currentReq) {
      return NextResponse.json(
        { success: false, message: "الطلب غير موجود في قاعدة البيانات" },
        { status: 404 }
      );
    }

    const noteBody = parsed.data.body;
    const { data: insertedNote, error: insertError } = await adminService
      .from("request_internal_notes")
      .insert({
        request_id: id,
        author_email: admin.email,
        body: noteBody,
      })
      .select("id, request_id, author_email, body, created_at")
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
      console.error("[Internal Note Insert Error]:", insertError);
      return NextResponse.json(
        { success: false, message: "تعذر حفظ الملاحظة الداخلية في قاعدة البيانات" },
        { status: 500 }
      );
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "note_added",
      requestId: id,
      requestRef: currentReq.request_number,
      details: {
        note_id: insertedNote.id,
        body_length: noteBody.length,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تمت إضافة الملاحظة الداخلية بنجاح",
        note: insertedNote,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Internal Note Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حفظ الملاحظة" },
      { status: 500 }
    );
  }
}
