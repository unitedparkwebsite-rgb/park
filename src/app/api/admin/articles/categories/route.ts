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
  getAdminArticleCategories,
  isArticlesSchemaMissingError,
  revalidateArticlesCache,
} from "@/lib/supabase/articles";
import {
  ArticleCategoryCreateSchema,
  generateArticleSlug,
  makeUniqueSlug,
} from "@/lib/validations/articles";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك / Unauthorized" },
        { status: 403 }
      );
    }
    const res = await getAdminArticleCategories();
    return NextResponse.json({ success: true, ...res });
  } catch (err) {
    console.error("[Admin Article Categories GET Error]:", err);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل التصنيفات" },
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
        { success: false, message: "غير مصرح لك / Unauthorized" },
        { status: 403 }
      );
    }

    if (!canManageRequests(admin.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "صلاحية المشاهدة (Viewer) لا تخولك إنشاء التصنيفات.",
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

    const parsed = ArticleCategoryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات التصنيف غير صالحة",
        },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { data: existingCats, error: listErr }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService.from("article_categories").select("slug"),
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

    if (listErr) {
      if (isArticlesSchemaMissingError(listErr)) {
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
        { success: false, message: "تعذر التحقق من التصنيفات" },
        { status: 500 }
      );
    }

    const data = parsed.data;
    const baseSlug =
      data.slug || generateArticleSlug(data.nameEn, data.nameAr, "category");
    const uniqueSlug = makeUniqueSlug(
      baseSlug,
      (existingCats ?? [])
        .map((c) => (typeof c.slug === "string" ? c.slug : ""))
        .filter(Boolean)
    );

    const { data: inserted, error: insertErr } = await adminService
      .from("article_categories")
      .insert({
        slug: uniqueSlug,
        name_ar: data.nameAr,
        name_en: data.nameEn,
      })
      .select("id, slug, name_ar, name_en, created_at")
      .single();

    if (insertErr || !inserted) {
      if (isArticlesSchemaMissingError(insertErr)) {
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
        { success: false, message: "تعذر إنشاء التصنيف" },
        { status: 500 }
      );
    }

    after(async () => {
      try {
        await recordAdminAuditLog(adminService, {
          actorEmail: admin.email,
          actorRole: admin.role,
          action: "article_category_created",
          requestId: null,
          requestRef: `article_category:${uniqueSlug}`,
          details: {
            category_id: inserted.id,
            slug: uniqueSlug,
            name_ar: inserted.name_ar,
            name_en: inserted.name_en,
          },
        });
      } catch (err) {
        console.warn("[Article Category Audit after() Error]:", err);
      }
      revalidateArticlesCache();
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إضافة التصنيف بنجاح.",
        category: {
          id: inserted.id,
          slug: inserted.slug,
          nameAr: inserted.name_ar,
          nameEn: inserted.name_en,
          createdAt: inserted.created_at,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Admin Article Categories POST Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء إضافة التصنيف" },
      { status: 500 }
    );
  }
}
