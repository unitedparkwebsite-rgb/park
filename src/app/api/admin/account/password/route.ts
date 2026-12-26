import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import {
  createAdminServiceClient,
  createServerClientSSR,
} from "@/lib/supabase/server-ssr";
import {
  recordAdminAuditLog,
  verifySameOriginRequest,
} from "@/lib/supabase/admin-phase-b";
import { checkRateLimit, extractClientIp } from "@/lib/security/rate-limit";
import { ChangePasswordSchema } from "@/lib/validations/admin-account";

export const runtime = "nodejs";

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

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "صيغة الطلب غير صالحة" },
        { status: 400 }
      );
    }

    const parsed = ChangePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message ||
            "بيانات تغيير كلمة المرور غير صالحة",
        },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();
    const rateRes = await checkRateLimit({
      scope: "admin_password_change",
      identifier: `${admin.id}:${extractClientIp(req)}`,
      limit: 5,
      windowSeconds: 900, // 15 minutes
      supabaseClient: adminService,
    });

    if (!rateRes.allowed) {
      return NextResponse.json(
        {
          success: false,
          message:
            "تم تجاوز الحد المسموح من محاولات تغيير كلمة المرور. يرجى الانتظار والمحاولة لاحقًا.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateRes.retryAfterSeconds) },
        }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        {
          success: false,
          message: "إعدادات المصادقة غير مكتملة على الخادم.",
        },
        { status: 500 }
      );
    }

    // Verify current password using an isolated stateless anon client so the active cookie session stays untouched on failure
    const verifyClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { data: verifyData, error: verifyError } =
      await verifyClient.auth.signInWithPassword({
        email: admin.email,
        password: parsed.data.currentPassword,
      });

    if (verifyError || !verifyData.user || verifyData.user.id !== admin.id) {
      return NextResponse.json(
        {
          success: false,
          message: "كلمة المرور الحالية غير صحيحة",
        },
        { status: 401 }
      );
    }

    // Update password using Admin API (never logs or stores the password value)
    const { error: updateError } =
      await adminService.auth.admin.updateUserById(admin.id, {
        password: parsed.data.newPassword,
      });

    if (updateError) {
      console.error("[Admin Password Update Error]:", {
        code: updateError.code,
        status: updateError.status,
        message: updateError.message,
      });
      return NextResponse.json(
        {
          success: false,
          message: "تعذر تحديث كلمة المرور حاليًا. يرجى المحاولة لاحقًا.",
        },
        { status: 500 }
      );
    }

    // Refresh current browser SSR session cookies so the user remains signed in cleanly
    try {
      const ssrClient = await createServerClientSSR();
      await ssrClient.auth.signInWithPassword({
        email: admin.email,
        password: parsed.data.newPassword,
      });
    } catch {
      // Non-fatal: password is already updated in Supabase Auth
    }

    await recordAdminAuditLog(adminService, {
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "admin_password_changed",
      requestId: null,
      requestRef: `admin_user:${admin.id}`,
      details: { self_service: true },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم تغيير كلمة المرور بنجاح.",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[Admin Password Change Unhandled Error]:", err);
    return NextResponse.json(
      {
        success: false,
        message: "حدث خطأ غير متوقع أثناء تغيير كلمة المرور.",
      },
      { status: 500 }
    );
  }
}
