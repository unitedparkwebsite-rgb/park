import { NextResponse } from "next/server";
import { createServerClientSSR } from "@/lib/supabase/server-ssr";

export async function POST() {
  try {
    const supabase = await createServerClientSSR();
    await supabase.auth.signOut();
    return NextResponse.json({
      success: true,
      message: "تم تسجيل الخروج بنجاح",
    });
  } catch (err) {
    console.error("[Admin Logout Error]:", err);
    return NextResponse.json(
      {
        success: false,
        message: "حدث خطأ أثناء تسجيل الخروج",
      },
      { status: 500 }
    );
  }
}
