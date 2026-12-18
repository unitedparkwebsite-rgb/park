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
  getAdminArticleById,
  isArticlesSchemaMissingError,
  mapArticleRow,
  revalidateArticlesCache,
} from "@/lib/supabase/articles";
import { UuidSchema } from "@/lib/validations/service-request";
import {
  ArticleInputSchema,
  ArticleStatusPatchSchema,
} from "@/lib/validations/articles";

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
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "معرّف المقال غير صالح" },
        { status: 400 }
      );
    }

    const res = await getAdminArticleById(id);
    if (!res.supported) {
      return NextResponse.json(
        {
          success: false,
          code: "MIGRATION_REQUIRED",
          message: PHASE_B_MIGRATION_REQUIRED_MESSAGE,
        },
        { status: 503 }
      );
    }
    if (!res.article) {
      return NextResponse.json(
        { success: false, message: "المقال غير موجود" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      article: res.article,
      categories: res.categories,
    });
  } catch (err) {
    console.error("[Admin Article GET Error]:", err);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل بيانات المقال" },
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك تعديل المقالات.",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "معرّف المقال غير صالح" },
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

    const data = parsed.data;
    const adminService = createAdminServiceClient();
    const [
      rateRes,
      { data: currentRow, error: fetchError },
      { data: conflictRow },
    ] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService
        .from("articles")
        .select("id, slug, status, published_at")
        .eq("id", id)
        .maybeSingle(),
      adminService
        .from("articles")
        .select("id")
        .eq("slug", data.slug)
        .neq("id", id)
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
      if (isArticlesSchemaMissingError(fetchError)) {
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
        { success: false, message: "تعذر العثور على المقال" },
        { status: 500 }
      );
    }

    if (!currentRow) {
      return NextResponse.json(
        { success: false, message: "المقال غير موجود" },
        { status: 404 }
      );
    }

    if (conflictRow) {
      return NextResponse.json(
        {
          success: false,
          message: `الرابط المختصر "${data.slug}" مستخدم في مقال آخر. اختر رابطًا مختلفًا.`,
        },
        { status: 409 }
      );
    }

    const nowIso = new Date().toISOString();
    const publishedAtIso =
      data.publishedAt !== null
        ? new Date(data.publishedAt).toISOString()
        : currentRow.published_at
          ? String(currentRow.published_at)
          : data.status === "published"
            ? nowIso
            : null;

    const { data: updatedRow, error: updateError } = await adminService
      .from("articles")
      .update({
        slug: data.slug,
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
        updated_at: nowIso,
        updated_by_email: admin.email,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (updateError || !updatedRow) {
      console.error("[Admin Article Update Error]:", updateError);
      return NextResponse.json(
        { success: false, message: "تعذر تحديث المقال" },
        { status: 500 }
      );
    }

    const prevStatus = currentRow.status === "published" ? "published" : "draft";
    const auditTasks = [
      recordAdminAuditLog(adminService, {
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "article_updated",
        requestId: null,
        requestRef: `article:${data.slug}`,
        details: {
          article_id: id,
          old_slug: currentRow.slug,
          new_slug: data.slug,
          status: data.status,
        },
      }),
    ];

    if (prevStatus !== data.status) {
      auditTasks.push(
        recordAdminAuditLog(adminService, {
          actorEmail: admin.email,
          actorRole: admin.role,
          action:
            data.status === "published"
              ? "article_published"
              : "article_unpublished",
          requestId: null,
          requestRef: `article:${data.slug}`,
          details: { article_id: id, slug: data.slug },
        })
      );
    }

    await Promise.all(auditTasks);

    const affectedSlugs = [String(currentRow.slug || ""), data.slug];
    after(() => {
      revalidateArticlesCache(affectedSlugs);
    });

    return NextResponse.json({
      success: true,
      message: "تم حفظ تحديثات المقال بنجاح.",
      article: mapArticleRow(updatedRow as Record<string, unknown>),
    });
  } catch (err) {
    console.error("[Admin Article PUT Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء تحديث المقال" },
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك تغيير حالة النشر.",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "معرّف المقال غير صالح" },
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

    const parsed = ArticleStatusPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "قيمة الحالة غير صالحة" },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { data: currentRow, error: fetchError }] = await Promise.all([
      checkAdminWriteRateLimit(admin.id, adminService),
      adminService
        .from("articles")
        .select("id, slug, status, title_ar, title_en, content_ar, content_en, published_at")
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
      if (isArticlesSchemaMissingError(fetchError)) {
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
        { success: false, message: "تعذر العثور على المقال" },
        { status: 500 }
      );
    }

    if (!currentRow) {
      return NextResponse.json(
        { success: false, message: "المقال غير موجود" },
        { status: 404 }
      );
    }

    const nextStatus = parsed.data.status;
    if (nextStatus === "published") {
      const arReady =
        typeof currentRow.title_ar === "string" &&
        currentRow.title_ar.trim().length > 0 &&
        typeof currentRow.content_ar === "string" &&
        currentRow.content_ar.trim().length > 0;
      const enReady =
        typeof currentRow.title_en === "string" &&
        currentRow.title_en.trim().length > 0 &&
        typeof currentRow.content_en === "string" &&
        currentRow.content_en.trim().length > 0;

      if (!arReady && !enReady) {
        return NextResponse.json(
          {
            success: false,
            message:
              "لا يمكن نشر المقال بدون عنوان ومحتوى كامل بلغة واحدة على الأقل.",
          },
          { status: 400 }
        );
      }
    }

    const nowIso = new Date().toISOString();
    const publishedAtIso =
      currentRow.published_at
        ? String(currentRow.published_at)
        : nextStatus === "published"
          ? nowIso
          : null;

    const { error: patchError } = await adminService
      .from("articles")
      .update({
        status: nextStatus,
        published_at: publishedAtIso,
        updated_at: nowIso,
        updated_by_email: admin.email,
      })
      .eq("id", id);

    if (patchError) {
      return NextResponse.json(
        { success: false, message: "تعذر تحديث حالة المقال" },
        { status: 500 }
      );
    }

    const slug = String(currentRow.slug || "");
    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action:
        nextStatus === "published" ? "article_published" : "article_unpublished",
      requestId: null,
      requestRef: `article:${slug}`,
      details: { article_id: id, slug },
    });

    after(() => {
      revalidateArticlesCache([slug]);
    });

    return NextResponse.json({
      success: true,
      message:
        nextStatus === "published"
          ? "تم نشر المقال بنجاح."
          : "تم تحويل المقال إلى مسودة وإخفاؤه عن الموقع العام.",
      status: nextStatus,
      publishedAt: publishedAtIso,
    });
  } catch (err) {
    console.error("[Admin Article PATCH Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء تغيير حالة المقال" },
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
          message: "صلاحية المشاهدة (Viewer) لا تخولك حذف المقالات.",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "معرّف المقال غير صالح" },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const [rateRes, { data: existingRow, error: fetchError }] =
      await Promise.all([
        checkAdminWriteRateLimit(admin.id, adminService),
        adminService
          .from("articles")
          .select("id, slug, title_ar, title_en")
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
      if (isArticlesSchemaMissingError(fetchError)) {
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
        { success: false, message: "تعذر الوصول إلى المقال" },
        { status: 500 }
      );
    }

    if (!existingRow) {
      return NextResponse.json(
        { success: false, message: "المقال غير موجود" },
        { status: 404 }
      );
    }

    const { error: deleteError } = await adminService
      .from("articles")
      .delete()
      .eq("id", id);

    if (deleteError) {
      console.error("[Admin Article DELETE Error]:", deleteError);
      return NextResponse.json(
        { success: false, message: "تعذر حذف المقال" },
        { status: 500 }
      );
    }

    const slug = String(existingRow.slug || "");
    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "article_deleted",
      requestId: null,
      requestRef: `article:${slug}`,
      details: {
        article_id: id,
        slug,
        title_ar: existingRow.title_ar,
        title_en: existingRow.title_en,
      },
    });

    after(() => {
      revalidateArticlesCache([slug]);
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف المقال نهائيًا وتحديث الموقع.",
    });
  } catch (err) {
    console.error("[Admin Article DELETE Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ غير متوقع أثناء حذف المقال" },
      { status: 500 }
    );
  }
}
