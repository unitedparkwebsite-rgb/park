import { NextRequest, NextResponse, after } from "next/server";
import { PROJECTS } from "@/data/projects";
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
  getAdminProjectByCode,
  isProjectsSchemaMissingError,
  revalidateProjectsCache,
} from "@/lib/supabase/projects";
import {
  PROJECT_CODE_REGEX,
  ProjectCmsInputSchema,
  ProjectPatchActionSchema,
  ProjectPermanentDeleteSchema,
  buildProjectRecordFromCmsInput,
} from "@/lib/validations/projects-cms";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك / Unauthorized" },
        { status: 403 }
      );
    }

    const { code } = await context.params;
    const normalizedCode = (code || "").trim().toUpperCase();
    if (!PROJECT_CODE_REGEX.test(normalizedCode)) {
      return NextResponse.json(
        { success: false, message: "كود المشروع غير صالح" },
        { status: 400 }
      );
    }

    const { item, supported } = await getAdminProjectByCode(normalizedCode);
    if (!item) {
      return NextResponse.json(
        { success: false, message: "المشروع غير موجود" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, item, supported });
  } catch (err) {
    console.error("[Admin Project GET Error]:", err);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل بيانات المشروع" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك تعديل المشاريع.",
        },
        { status: 403 }
      );
    }

    const { code } = await context.params;
    const normalizedCode = (code || "").trim().toUpperCase();
    if (!PROJECT_CODE_REGEX.test(normalizedCode)) {
      return NextResponse.json(
        { success: false, message: "كود المشروع غير صالح" },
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

    const baseProject =
      PROJECTS.find((p) => p.code.toUpperCase() === normalizedCode) ?? null;

    const adminService = createAdminServiceClient();
    const [rateRes, { data: existingRow, error: fetchErr }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService
        .from("site_projects")
        .select("id, code, slug, record_type")
        .eq("code", normalizedCode)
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

    if (fetchErr) {
      if (isProjectsSchemaMissingError(fetchErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { success: false, message: "تعذر الوصول إلى سجل المشروع" },
        { status: 500 }
      );
    }

    if (!baseProject && !existingRow) {
      return NextResponse.json(
        { success: false, message: "المشروع غير موجود" },
        { status: 404 }
      );
    }

    // Lock code & slug to preserve SEO and avoid broken links
    const lockedSlug = baseProject
      ? baseProject.slug
      : String(existingRow?.slug || "");
    const recordType = baseProject ? "override" : "custom";

    const rawBodyObj =
      body && typeof body === "object" ? (body as Record<string, unknown>) : {};
    const parsed = ProjectCmsInputSchema.safeParse({
      ...rawBodyObj,
      code: normalizedCode,
      slug: lockedSlug,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات المشروع غير صالحة",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const nowIso = new Date().toISOString();

    const { error: upsertErr } = await adminService
      .from("site_projects")
      .upsert(
        {
          code: normalizedCode,
          slug: lockedSlug,
          record_type: recordType,
          project_data: data,
          updated_at: nowIso,
          updated_by_email: admin.email,
        },
        { onConflict: "code" }
      );

    if (upsertErr) {
      if (isProjectsSchemaMissingError(upsertErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin Project Upsert Error]:", upsertErr);
      return NextResponse.json(
        { success: false, message: "تعذر حفظ تعديلات المشروع" },
        { status: 500 }
      );
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "project_updated",
      requestId: null,
      requestRef: `project:${normalizedCode}`,
      details: {
        code: normalizedCode,
        slug: lockedSlug,
        record_type: recordType,
        featured: data.featured,
      },
    });

    after(() => {
      revalidateProjectsCache([lockedSlug]);
    });

    const updatedProject = buildProjectRecordFromCmsInput(data, { baseProject });

    return NextResponse.json({
      success: true,
      message: `تم حفظ تحديثات المشروع (${normalizedCode}) وتحديث الموقع العام بنجاح.`,
      project: updatedProject,
    });
  } catch (err) {
    console.error("[Admin Project PUT Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء تحديث المشروع" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك تعديل حالة المشروع.",
        },
        { status: 403 }
      );
    }

    const { code } = await context.params;
    const normalizedCode = (code || "").trim().toUpperCase();
    if (!PROJECT_CODE_REGEX.test(normalizedCode)) {
      return NextResponse.json(
        { success: false, message: "كود المشروع غير صالح" },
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

    const parsed = ProjectPatchActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "الإجراء المطلوب غير صالح",
        },
        { status: 400 }
      );
    }

    const baseProject =
      PROJECTS.find((p) => p.code.toUpperCase() === normalizedCode) ?? null;

    if (!baseProject) {
      return NextResponse.json(
        {
          success: false,
          message:
            "إجراءات الإخفاء واستعادة الأصل مخصصة للمشاريع الأصلية في الملف فقط. للمشاريع الجديدة استخدم الحذف النهائي.",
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

    const action = parsed.data.action;
    const nowIso = new Date().toISOString();

    if (action === "hide") {
      const { error: upsertErr } = await adminService
        .from("site_projects")
        .upsert(
          {
            code: baseProject.code,
            slug: baseProject.slug,
            record_type: "hidden",
            project_data: null,
            updated_at: nowIso,
            updated_by_email: admin.email,
          },
          { onConflict: "code" }
        );

      if (upsertErr) {
        if (isProjectsSchemaMissingError(upsertErr)) {
          return NextResponse.json(
            {
              success: false,
              code: "MIGRATION_REQUIRED",
              message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
            },
            { status: 503 }
          );
        }
        return NextResponse.json(
          { success: false, message: "تعذر إخفاء المشروع" },
          { status: 500 }
        );
      }

      await recordAdminAuditLog(adminService, {
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "project_hidden",
        requestId: null,
        requestRef: `project:${baseProject.code}`,
        details: { code: baseProject.code, slug: baseProject.slug },
      });

      after(() => {
        revalidateProjectsCache([baseProject.slug]);
      });

      return NextResponse.json({
        success: true,
        message: `تم إخفاء المشروع (${baseProject.code}) من الموقع العام دون حذفه من الملف الأصلي.`,
      });
    }

    // action === "show" | "restore": remove DB override/hidden marker and restore base file project
    const { error: delErr } = await adminService
      .from("site_projects")
      .delete()
      .eq("code", baseProject.code);

    if (delErr) {
      if (isProjectsSchemaMissingError(delErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { success: false, message: "تعذر استعادة النسخة الأصلية للمشروع" },
        { status: 500 }
      );
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "project_restored",
      requestId: null,
      requestRef: `project:${baseProject.code}`,
      details: { code: baseProject.code, slug: baseProject.slug, trigger: action },
    });

    after(() => {
      revalidateProjectsCache([baseProject.slug]);
    });

    return NextResponse.json({
      success: true,
      message:
        action === "show"
          ? `تم إعادة إظهار المشروع (${baseProject.code}) في الموقع العام.`
          : `تمت استعادة البيانات الأصلية للمشروع (${baseProject.code}) بنجاح.`,
    });
  } catch (err) {
    console.error("[Admin Project PATCH Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء تنفيذ الإجراء" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك حذف المشاريع.",
        },
        { status: 403 }
      );
    }

    const { code } = await context.params;
    const normalizedCode = (code || "").trim().toUpperCase();
    if (!PROJECT_CODE_REGEX.test(normalizedCode)) {
      return NextResponse.json(
        { success: false, message: "كود المشروع غير صالح" },
        { status: 400 }
      );
    }

    const baseProject =
      PROJECTS.find((p) => p.code.toUpperCase() === normalizedCode) ?? null;
    if (baseProject) {
      return NextResponse.json(
        {
          success: false,
          message:
            "المشاريع الأصلية في السجل لا تُحذف نهائيًا؛ يمكنك إخفاؤها عن الموقع العام أو استعادة أصلها.",
        },
        { status: 409 }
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

    const parsed = ProjectPermanentDeleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "تأكيد الكود مطلوب",
        },
        { status: 400 }
      );
    }

    if (parsed.data.confirmCode.trim().toUpperCase() !== normalizedCode) {
      return NextResponse.json(
        {
          success: false,
          message: `كود التأكيد المدخل غير مطابق لكود المشروع (${normalizedCode}).`,
        },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { data: existingRow, error: fetchErr }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService
        .from("site_projects")
        .select("id, code, slug, record_type")
        .eq("code", normalizedCode)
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

    if (fetchErr) {
      if (isProjectsSchemaMissingError(fetchErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { success: false, message: "تعذر الوصول إلى المشروع" },
        { status: 500 }
      );
    }

    if (!existingRow || existingRow.record_type !== "custom") {
      return NextResponse.json(
        { success: false, message: "المشروع المضاف غير موجود" },
        { status: 404 }
      );
    }

    const { error: deleteErr } = await adminService
      .from("site_projects")
      .delete()
      .eq("code", normalizedCode);

    if (deleteErr) {
      console.error("[Admin Project DELETE Error]:", deleteErr);
      return NextResponse.json(
        { success: false, message: "تعذر حذف المشروع من قاعدة البيانات" },
        { status: 500 }
      );
    }

    const slug = String(existingRow.slug || "");
    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "project_deleted",
      requestId: null,
      requestRef: `project:${normalizedCode}`,
      details: { code: normalizedCode, slug },
    });

    after(() => {
      revalidateProjectsCache([slug]);
    });

    return NextResponse.json({
      success: true,
      message: `تم حذف المشروع (${normalizedCode}) نهائيًا وتحديث السجل العام.`,
    });
  } catch (err) {
    console.error("[Admin Project DELETE Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حذف المشروع" },
      { status: 500 }
    );
  }
}
