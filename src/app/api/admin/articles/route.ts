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
  getAdminArticlesList,
  isArticlesSchemaMissingError,
  mapArticleRow,
  revalidateArticlesCache,
} from "@/lib/supabase/articles";
import {
  ArticleInputSchema,
  makeUniqueSlug,
} from "@/lib/validations/articles";

export async function GET(req: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك / Unauthorized" },
        { status: 403 }
      );
    }

    const search = req.nextUrl.searchParams.get("q") || "";
    const statusParam = req.nextUrl.searchParams.get("status");
    const status =
      statusParam === "published" || statusParam === "draft"
        ? statusParam
        : "all";

    const state = await getAdminArticlesList({ search, status });
    return NextResponse.json({ success: true, ...state });
  } catch (err) {
    console.error("[Admin Articles GET Error]:", err);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل المقالات" },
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
          message:
            "صلاحية المشاهدة (Viewer) لا تخولك إنشاء أو تعديل المقالات.",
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

    const parsed = ArticleInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات المقال غير صالحة",
        },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { data: existingSlugsRows, error: slugErr }] =
      await Promise.all([
        checkAdminWriteRateLimit(admin.id, adminService),
        adminService.from("articles").select("slug"),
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

    if (slugErr) {
      if (isArticlesSchemaMissingError(slugErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin Articles Slug Check Error]:", slugErr);
      return NextResponse.json(
        { success: false, message: "تعذر التحقق من رابط المقال المختصر" },
        { status: 500 }
      );
    }

    const data = parsed.data;
    const existingSlugs = (existingSlugsRows ?? [])
      .map((r) => (typeof r.slug === "string" ? r.slug : ""))
      .filter(Boolean);
    const uniqueSlug = makeUniqueSlug(data.slug, existingSlugs);

    const nowIso = new Date().toISOString();
    const publishedAtIso =
      data.publishedAt !== null
        ? new Date(data.publishedAt).toISOString()
        : data.status === "published"
          ? nowIso
          : null;

    const { data: insertedRow, error: insertError } = await adminService
      .from("articles")
      .insert({
        slug: uniqueSlug,
        status: data.status,
        category_id: data.categoryId,
        cover_image_url: data.coverImageUrl,
        cover_image_alt_ar: data.coverImageAltAr,
        cover_image_alt_en: data.coverImageAltEn,
        title_ar: data.titleAr,
        title_en: data.titleEn,
        excerpt_ar: data.excerptAr,
        excerpt_en: data.excerptEn,
        content_ar: data.contentAr,
        content_en: data.contentEn,
        seo_description_ar: data.seoDescriptionAr,
        seo_description_en: data.seoDescriptionEn,
        published_at: publishedAtIso,
        created_at: nowIso,
        updated_at: nowIso,
        created_by_email: admin.email,
        updated_by_email: admin.email,
      })
      .select("*")
      .single();

    if (insertError || !insertedRow) {
      if (isArticlesSchemaMissingError(insertError)) {
        return NextResponse.json(
          {
            success: false,
            code: "MIGRATION_REQUIRED",
            message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
          },
          { status: 503 }
        );
      }
      console.error("[Admin Articles Insert Error]:", insertError);
      return NextResponse.json(
        { success: false, message: "تعذر حفظ المقال في قاعدة البيانات" },
        { status: 500 }
      );
    }

    const article = mapArticleRow(insertedRow as Record<string, unknown>);

    const auditTasks = [
      recordAdminAuditLog(adminService, {
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "article_created",
        requestId: null,
        requestRef: `article:${uniqueSlug}`,
        details: {
          article_id: insertedRow.id,
          slug: uniqueSlug,
          status: data.status,
        },
      }),
    ];

    if (data.status === "published") {
      auditTasks.push(
        recordAdminAuditLog(adminService, {
          actorEmail: admin.email,
          actorRole: admin.role,
          action: "article_published",
          requestId: null,
          requestRef: `article:${uniqueSlug}`,
          details: { article_id: insertedRow.id, slug: uniqueSlug },
        })
      );
    }

    await Promise.all(auditTasks);

    after(() => {
      revalidateArticlesCache([uniqueSlug]);
    });

    return NextResponse.json(
      {
        success: true,
        message:
          data.status === "published"
            ? "تم إنشاء المقال ونشره بنجاح."
            : "تم حفظ مسودة المقال بنجاح.",
        article,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Admin Articles POST Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حفظ المقال" },
      { status: 500 }
    );
  }
}
