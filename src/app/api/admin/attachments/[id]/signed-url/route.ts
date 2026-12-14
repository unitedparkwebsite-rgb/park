import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { UuidSchema } from "@/lib/validations/service-request";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Verify admin authentication
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك بالوصول إلى المرفقات / Unauthorized" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const idCheck = UuidSchema.safeParse(id);
    if (!idCheck.success) {
      return NextResponse.json(
        { success: false, message: "معرف المرفق غير صالح" },
        { status: 400 }
      );
    }

    const adminService = createAdminServiceClient();

    // 2. Query attachment record from request_attachments
    const { data: attachment, error: fetchError } = await adminService
      .from("request_attachments")
      .select("id, request_id, storage_path, original_file_name, mime_type, file_size_bytes")
      .eq("id", id)
      .maybeSingle();

    if (fetchError || !attachment) {
      return NextResponse.json(
        { success: false, message: "المرفق غير موجود في قاعدة البيانات" },
        { status: 404 }
      );
    }

    // 3. Generate short-lived signed URL (300 seconds = 5 minutes)
    const { data: signedData, error: signError } = await adminService.storage
      .from("request-attachments")
      .createSignedUrl(attachment.storage_path, 300, {
        download: false, // Allows inline preview if supported or direct download
      });

    if (signError || !signedData?.signedUrl) {
      console.error("[Signed URL Error]:", signError);
      return NextResponse.json(
        { success: false, message: "تعذر توليد رابط الوصول للملف" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      signedUrl: signedData.signedUrl,
      fileName: attachment.original_file_name,
      fileSize: attachment.file_size_bytes,
      mimeType: attachment.mime_type,
      expiresInSeconds: 300,
    });
  } catch (err) {
    console.error("[Attachment Access Unhandled Error]:", err);
    return NextResponse.json(
      { success: false, message: "حدث خطأ أثناء معالجة طلب المرفق" },
      { status: 500 }
    );
  }
}
