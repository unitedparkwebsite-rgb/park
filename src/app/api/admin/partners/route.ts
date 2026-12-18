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
  BASE_PARTNERS_DIRECTORY,
  getAdminPartnersState,
  isPartnersSchemaMissingError,
  revalidatePartnersCache,
} from "@/lib/supabase/partners";
import {
  createPartnerRequestSchema,
  formPayloadToEntityRecord,
  generatePartnerId,
  makeUniquePartnerId,
} from "@/lib/validations/partners-cms";

function getAllBasePartnerIds(): string[] {
  return [
    ...BASE_PARTNERS_DIRECTORY.manufacturers.map((i) => i.id),
    ...BASE_PARTNERS_DIRECTORY.clients.map((i) => i.id),
    ...BASE_PARTNERS_DIRECTORY.governmentEntities.map((i) => i.id),
    ...BASE_PARTNERS_DIRECTORY.engineeringConsultants.map((i) => i.id),
    ...BASE_PARTNERS_DIRECTORY.contractingPartners.map((i) => i.id),
  ];
}

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك / Unauthorized" },
        { status: 403 }
      );
    }
    const state = await getAdminPartnersState();
    return NextResponse.json({ success: true, ...state });
  } catch (err) {
    console.error("[Admin Partners GET Error]:", err);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل سجل الشركاء والعملاء" },
      { status: 500 }
    );
  }
}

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
        {
          success: false,
          message: "غير مصرح لك بتنفيذ هذه العملية / Unauthorized",
        },
        { status: 403 }
      );
    }

    if (!canManageRequests(admin.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "صلاحية المشاهدة (Viewer) لا تخولك إضافة شركاء أو عملاء جدد.",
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

    const parsed = createPartnerRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات السجل غير صالحة",
        },
        { status: 400 }
      );
    }

    const { partnerKey: requestedKey, data } = parsed.data;
    const baseIds = getAllBasePartnerIds();

    if (
      requestedKey &&
      baseIds.some((id) => id.toLowerCase() === requestedKey.toLowerCase())
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `المعرّف "${requestedKey}" مستخدم بالفعل لسجل أصلي. اختر معرّفًا آخر.`,
        },
        { status: 409 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { data: existingRows, error: checkErr }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService.from("site_partners").select("partner_key"),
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

    if (checkErr) {
      if (isPartnersSchemaMissingError(checkErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin Partners Check Error]:", checkErr);
      return NextResponse.json(
        { success: false, message: "تعذر التحقق من تفرّد معرّف السجل" },
        { status: 500 }
      );
    }

    const dbKeys = ((existingRows as Array<{ partner_key?: string }>) ?? [])
      .map((r) => r.partner_key || "")
      .filter(Boolean);

    if (
      requestedKey &&
      dbKeys.some((k) => k.toLowerCase() === requestedKey.toLowerCase())
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `المعرّف "${requestedKey}" مستخدم بالفعل في قاعدة البيانات.`,
        },
        { status: 409 }
      );
    }

    const enName =
      data.groupType === "manufacturer" ? data.name : data.nameEn;
    const arName =
      data.groupType === "manufacturer" ? data.nameAr : data.nameAr;

    const finalKey = requestedKey
      ? requestedKey
      : makeUniquePartnerId(
          generatePartnerId(enName, arName, data.groupType),
          [...baseIds, ...dbKeys]
        );

    const nowIso = new Date().toISOString();

    const { error: insertErr } = await adminService.from("site_partners").insert({
      partner_key: finalKey,
      group_type: data.groupType,
      record_type: "custom",
      entity_data: data,
      created_at: nowIso,
      updated_at: nowIso,
      updated_by_email: admin.email,
    });

    if (insertErr) {
      if (isPartnersSchemaMissingError(insertErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin Partners Insert Error]:", insertErr);
      return NextResponse.json(
        { success: false, message: "تعذر حفظ السجل الجديد في قاعدة البيانات" },
        { status: 500 }
      );
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "partner_created",
      requestId: null,
      requestRef: `partner:${finalKey}`,
      details: {
        partner_key: finalKey,
        group_type: data.groupType,
        name_en: enName,
      },
    });

    after(() => {
      revalidatePartnersCache();
    });

    const createdRecord = formPayloadToEntityRecord(finalKey, data);

    return NextResponse.json(
      {
        success: true,
        message: "تمت إضافة السجل الجديد وتحديث الدليل العام بنجاح.",
        id: finalKey,
        groupType: data.groupType,
        record: createdRecord,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Admin Partners POST Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء إضافة السجل" },
      { status: 500 }
    );
  }
}
