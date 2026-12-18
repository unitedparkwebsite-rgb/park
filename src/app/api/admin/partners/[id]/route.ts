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
  getAdminPartnerById,
  isPartnersSchemaMissingError,
  revalidatePartnersCache,
} from "@/lib/supabase/partners";
import {
  PARTNER_ID_REGEX,
  deletePartnerRequestSchema,
  formPayloadToEntityRecord,
  partnerVisibilityActionSchema,
  updatePartnerRequestSchema,
} from "@/lib/validations/partners-cms";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك / Unauthorized" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const normalizedId = (id || "").trim().toLowerCase();
    if (!PARTNER_ID_REGEX.test(normalizedId)) {
      return NextResponse.json(
        { success: false, message: "معرّف السجل غير صالح" },
        { status: 400 }
      );
    }

    const { item, supported } = await getAdminPartnerById(normalizedId);
    if (!item) {
      return NextResponse.json(
        { success: false, message: "السجل غير موجود" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, item, supported });
  } catch (err) {
    console.error("[Admin Partner GET Error]:", err);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل بيانات السجل" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك تعديل السجلات.",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const normalizedId = (id || "").trim().toLowerCase();
    if (!PARTNER_ID_REGEX.test(normalizedId)) {
      return NextResponse.json(
        { success: false, message: "معرّف السجل غير صالح" },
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

    const parsed = updatePartnerRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات السجل غير صالحة",
        },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { item, supported }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      getAdminPartnerById(normalizedId),
    ]);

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

    if (!supported) {
      return NextResponse.json(
        {
          success: false,
          code: "MIGRATION_REQUIRED",
          message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
        },
        { status: 503 }
      );
    }
    if (!item) {
      return NextResponse.json(
        { success: false, message: "السجل غير موجود" },
        { status: 404 }
      );
    }

    const payload = parsed.data.data;
    if (payload.groupType !== item.groupType) {
      return NextResponse.json(
        {
          success: false,
          message: "لا يمكن تغيير تصنيف المجموعة لسجل قائم.",
        },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const targetRecordType = item.baseRecord ? "override" : "custom";

    if (targetRecordType === "override") {
      const { error: upsertErr } = await adminService
        .from("site_partners")
        .upsert(
          {
            partner_key: item.id,
            group_type: item.groupType,
            record_type: "override",
            entity_data: payload,
            updated_at: nowIso,
            updated_by_email: admin.email,
          },
          { onConflict: "partner_key" }
        );

      if (upsertErr) {
        if (isPartnersSchemaMissingError(upsertErr)) {
          return NextResponse.json(
            {
              success: false,
              code: "MIGRATION_REQUIRED",
              message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
            },
            { status: 503 }
          );
        }
        console.error("[Admin Partner Override Save Error]:", upsertErr);
        return NextResponse.json(
          { success: false, message: "تعذر حفظ تعديلات السجل" },
          { status: 500 }
        );
      }
    } else {
      const { error: updateErr } = await adminService
        .from("site_partners")
        .update({
          entity_data: payload,
          updated_at: nowIso,
          updated_by_email: admin.email,
        })
        .eq("partner_key", item.id)
        .eq("record_type", "custom");

      if (updateErr) {
        if (isPartnersSchemaMissingError(updateErr)) {
          return NextResponse.json(
            {
              success: false,
              code: "MIGRATION_REQUIRED",
              message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
            },
            { status: 503 }
          );
        }
        console.error("[Admin Partner Custom Update Error]:", updateErr);
        return NextResponse.json(
          { success: false, message: "تعذر تحديث بيانات السجل" },
          { status: 500 }
        );
      }
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "partner_updated",
      requestId: null,
      requestRef: `partner:${item.id}`,
      details: {
        partner_key: item.id,
        group_type: item.groupType,
        record_type: targetRecordType,
      },
    });

    after(() => {
      revalidatePartnersCache();
    });

    return NextResponse.json({
      success: true,
      message: "تم حفظ التعديلات وتحديث الدليل العام بنجاح.",
      id: item.id,
      groupType: item.groupType,
      originStatus: targetRecordType,
      record: formPayloadToEntityRecord(item.id, payload),
    });
  } catch (err) {
    console.error("[Admin Partner PUT Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حفظ التعديلات" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك تغيير حالة السجلات.",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const normalizedId = (id || "").trim().toLowerCase();
    if (!PARTNER_ID_REGEX.test(normalizedId)) {
      return NextResponse.json(
        { success: false, message: "معرّف السجل غير صالح" },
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

    const parsed = partnerVisibilityActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "الإجراء المطلوب غير صالح" },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { item, supported }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      getAdminPartnerById(normalizedId),
    ]);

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

    if (!supported) {
      return NextResponse.json(
        {
          success: false,
          code: "MIGRATION_REQUIRED",
          message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
        },
        { status: 503 }
      );
    }
    if (!item) {
      return NextResponse.json(
        { success: false, message: "السجل غير موجود" },
        { status: 404 }
      );
    }

    if (!item.baseRecord) {
      return NextResponse.json(
        {
          success: false,
          message:
            "هذا السجل أُنشئ من لوحة التحكم وليس له نسخة أصلية في الكود؛ استخدم خيار الحذف النهائي لإزالته.",
        },
        { status: 400 }
      );
    }

    const { action } = parsed.data;
    const nowIso = new Date().toISOString();

    if (action === "hide") {
      const { error: upsertErr } = await adminService
        .from("site_partners")
        .upsert(
          {
            partner_key: item.id,
            group_type: item.groupType,
            record_type: "hidden",
            entity_data: null,
            updated_at: nowIso,
            updated_by_email: admin.email,
          },
          { onConflict: "partner_key" }
        );

      if (upsertErr) {
        if (isPartnersSchemaMissingError(upsertErr)) {
          return NextResponse.json(
            {
              success: false,
              code: "MIGRATION_REQUIRED",
              message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
            },
            { status: 503 }
          );
        }
        console.error("[Admin Partner Hide Error]:", upsertErr);
        return NextResponse.json(
          { success: false, message: "تعذر إخفاء السجل" },
          { status: 500 }
        );
      }

      await recordAdminAuditLog(adminService, {
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "partner_hidden",
        requestId: null,
        requestRef: `partner:${item.id}`,
        details: { partner_key: item.id, group_type: item.groupType },
      });

      after(() => {
        revalidatePartnersCache();
      });

      return NextResponse.json({
        success: true,
        message: "تم إخفاء السجل من الموقع العام بنجاح.",
        originStatus: "hidden",
      });
    }

    // action === "restore": remove override/hidden row to restore base company.ts record
    const { error: deleteRowErr } = await adminService
      .from("site_partners")
      .delete()
      .eq("partner_key", item.id);

    if (deleteRowErr) {
      if (isPartnersSchemaMissingError(deleteRowErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin Partner Restore Error]:", deleteRowErr);
      return NextResponse.json(
        { success: false, message: "تعذر استعادة النسخة الأصلية" },
        { status: 500 }
      );
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "partner_restored",
      requestId: null,
      requestRef: `partner:${item.id}`,
      details: {
        partner_key: item.id,
        group_type: item.groupType,
        previous_status: item.originStatus,
      },
    });

    after(() => {
      revalidatePartnersCache();
    });

    return NextResponse.json({
      success: true,
      message: "تمت استعادة النسخة الأصلية وتحديث الدليل العام.",
      originStatus: "original",
      record: item.baseRecord,
    });
  } catch (err) {
    console.error("[Admin Partner PATCH Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء تنفيذ الإجراء" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك حذف السجلات.",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const normalizedId = (id || "").trim().toLowerCase();
    if (!PARTNER_ID_REGEX.test(normalizedId)) {
      return NextResponse.json(
        { success: false, message: "معرّف السجل غير صالح" },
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

    const parsed = deletePartnerRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "تأكيد الحذف غير مكتمل",
        },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { item, supported }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      getAdminPartnerById(normalizedId),
    ]);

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

    if (!supported) {
      return NextResponse.json(
        {
          success: false,
          code: "MIGRATION_REQUIRED",
          message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
        },
        { status: 503 }
      );
    }
    if (!item) {
      return NextResponse.json(
        { success: false, message: "السجل غير موجود" },
        { status: 404 }
      );
    }

    if (item.baseRecord || item.originStatus !== "custom") {
      return NextResponse.json(
        {
          success: false,
          message:
            "لا يمكن حذف السجلات الأصلية نهائيًا؛ يمكنك استخدام خيار «إخفاء» لاستبعادها من الموقع العام مع إبقائها كمرجع احتياطي.",
        },
        { status: 400 }
      );
    }

    if (parsed.data.confirmId.toLowerCase() !== item.id.toLowerCase()) {
      return NextResponse.json(
        {
          success: false,
          message: `معرّف التأكيد غير مطابق. اكتب ${item.id} بالضبط لإتمام الحذف النهائي.`,
        },
        { status: 400 }
      );
    }

    const { error: deleteErr } = await adminService
      .from("site_partners")
      .delete()
      .eq("partner_key", item.id)
      .eq("record_type", "custom");

    if (deleteErr) {
      if (isPartnersSchemaMissingError(deleteErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin Partner Delete Error]:", deleteErr);
      return NextResponse.json(
        { success: false, message: "تعذر حذف السجل نهائيًا" },
        { status: 500 }
      );
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "partner_deleted",
      requestId: null,
      requestRef: `partner:${item.id}`,
      details: {
        partner_key: item.id,
        group_type: item.groupType,
      },
    });

    after(() => {
      revalidatePartnersCache();
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف السجل المضاف نهائيًا وتحديث الدليل العام.",
    });
  } catch (err) {
    console.error("[Admin Partner DELETE Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حذف السجل" },
      { status: 500 }
    );
  }
}
