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
  getAdminProjectsState,
  isProjectsSchemaMissingError,
  revalidateProjectsCache,
} from "@/lib/supabase/projects";
import {
  ProjectCmsInputSchema,
  buildProjectRecordFromCmsInput,
  makeUniqueProjectSlug,
} from "@/lib/validations/projects-cms";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك / Unauthorized" },
        { status: 403 }
      );
    }
    const state = await getAdminProjectsState();
    return NextResponse.json({ success: true, ...state });
  } catch (err) {
    console.error("[Admin Projects GET Error]:", err);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل سجل المشاريع" },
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
        { success: false, message: "غير مصرح لك بتنفيذ هذه العملية / Unauthorized" },
        { status: 403 }
      );
    }

    if (!canManageRequests(admin.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "صلاحية المشاهدة (Viewer) لا تخولك إضافة مشاريع جديدة.",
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

    const parsed = ProjectCmsInputSchema.safeParse(body);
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
    if (PROJECTS.some((p) => p.code.toUpperCase() === data.code.toUpperCase())) {
      return NextResponse.json(
        {
          success: false,
          message: `الكود "${data.code}" مستخدم بالفعل لمشروع أصلي في السجل. اختر كودًا آخر.`,
        },
        { status: 409 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { data: existingRows, error: checkErr }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService.from("site_projects").select("code, slug"),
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

    if (checkErr) {
      if (isProjectsSchemaMissingError(checkErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin Projects Check Error]:", checkErr);
      return NextResponse.json(
        { success: false, message: "تعذر التحقق من تفرّد كود ورابط المشروع" },
        { status: 500 }
      );
    }

    const dbRows = (existingRows as Array<{ code?: string; slug?: string }>) ?? [];
    if (dbRows.some((r) => (r.code || "").toUpperCase() === data.code.toUpperCase())) {
      return NextResponse.json(
        {
          success: false,
          message: `الكود "${data.code}" مستخدم بالفعل في قاعدة البيانات.`,
        },
        { status: 409 }
      );
    }

    const allSlugs = [
      ...PROJECTS.map((p) => p.slug),
      ...dbRows.map((r) => r.slug || "").filter(Boolean),
    ];
    const uniqueSlug = makeUniqueProjectSlug(data.slug, allSlugs);
    const nowIso = new Date().toISOString();

    const { error: insertErr } = await adminService.from("site_projects").insert({
      code: data.code,
      slug: uniqueSlug,
      record_type: "custom",
      project_data: {
        ...data,
        slug: uniqueSlug,
      },
      created_at: nowIso,
      updated_at: nowIso,
      updated_by_email: admin.email,
    });

    if (insertErr) {
      if (isProjectsSchemaMissingError(insertErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin Projects Insert Error]:", insertErr);
      return NextResponse.json(
        { success: false, message: "تعذر حفظ المشروع الجديد في قاعدة البيانات" },
        { status: 500 }
      );
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "project_created",
      requestId: null,
      requestRef: `project:${data.code}`,
      details: {
        code: data.code,
        slug: uniqueSlug,
        featured: data.featured,
      },
    });

    after(() => {
      revalidateProjectsCache([uniqueSlug]);
    });

    const createdProject = buildProjectRecordFromCmsInput(
      { ...data, slug: uniqueSlug },
      { legacyOrder: PROJECTS.length + dbRows.length + 1 }
    );

    return NextResponse.json(
      {
        success: true,
        message: `تمت إضافة المشروع (${data.code}) وتحديث السجل العام بنجاح.`,
        project: createdProject,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Admin Projects POST Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء إضافة المشروع" },
      { status: 500 }
    );
  }
}
