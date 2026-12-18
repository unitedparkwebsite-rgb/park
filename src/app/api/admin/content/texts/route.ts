import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { getAdminSiteTextsState } from "@/lib/supabase/site-texts";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك / Unauthorized" },
        { status: 403 }
      );
    }
    const state = await getAdminSiteTextsState();
    return NextResponse.json({ success: true, ...state });
  } catch (err) {
    console.error("[Admin SiteTexts GET Error]:", err);
    return NextResponse.json(
      { success: false, message: "تعذر تحميل نصوص الصفحات" },
      { status: 500 }
    );
  }
}
