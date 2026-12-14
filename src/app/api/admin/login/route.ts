import { NextRequest, NextResponse } from "next/server";
import { createServerClientSSR, createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { checkAdminLoginRateLimit } from "@/lib/security/rate-limit";
import { z } from "zod";

const LoginSchema = z.object({
  email: z.string().trim().email("يرجى إدخال بريد إلكتروني صحيح"),
  password: z.string().min(6, "كلمة المرور يجب أن لا تقل عن 6 أحرف"),
});

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "صيغة طلب تسجيل الدخول غير صالحة",
        },
        { status: 400 }
      );
    }

    const parsed = LoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "بيانات تسجيل الدخول غير صالحة",
        },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    let adminService: ReturnType<typeof createAdminServiceClient> | null = null;
    try {
      adminService = createAdminServiceClient();
    } catch {
      adminService = null;
    }

    const rateRes = await checkAdminLoginRateLimit(req, email, adminService);
    if (!rateRes.allowed) {
      return NextResponse.json(
        {
          success: false,
          message:
            "تم تجاوز الحد المسموح من محاولات تسجيل الدخول. يرجى الانتظار والمحاولة لاحقًا.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateRes.retryAfterSeconds) },
        }
      );
    }

    const supabase = await createServerClientSSR();

    // 1. Authenticate credentials via Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        {
          success: false,
          message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
        },
        { status: 401 }
      );
    }

    // 2. Strict Admin Role Verification in public.admin_users
    if (!adminService) {
      adminService = createAdminServiceClient();
    }
    const { data: adminRecord, error: adminError } = await adminService
      .from("admin_users")
      .select("id, email, full_name, role, is_active")
      .eq("id", authData.user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (adminError || !adminRecord) {
      // User is authenticated in Supabase Auth, but NOT an authorized administrator
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: false,
          message: "هذا الحساب لا يملك صلاحيات إدارية للوصول إلى لوحة التحكم.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "تم تسجيل الدخول بنجاح",
      user: {
        id: adminRecord.id,
        email: adminRecord.email,
        fullName: adminRecord.full_name,
        role: adminRecord.role,
      },
    });
  } catch (err) {
    console.error("[Admin Login Error]:", err);
    return NextResponse.json(
      {
        success: false,
        message: "حدث خطأ غير متوقع أثناء تسجيل الدخول. يرجى المحاولة لاحقاً.",
      },
      { status: 500 }
    );
  }
}
