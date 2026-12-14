import crypto from "node:crypto";
import { NextRequest, NextResponse, after } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@/lib/supabase/server";
import {
  MAX_ATTACHMENTS_COUNT,
  MAX_FILE_SIZE_BYTES,
  ServiceRequestInputSchema,
  ServiceRequestJsonPayloadSchema,
  UuidSchema,
  validateAttachmentsMetadataList,
} from "@/lib/validations/service-request";
import { sendAdminNotification } from "@/lib/notifications";
import {
  checkServiceRequestRateLimit,
  extractClientIp,
} from "@/lib/security/rate-limit";
import {
  computeRequestDedupeHash,
  generateReferenceNumber,
  verifyFileMagicBytes,
  verifyUploadSessionToken,
} from "@/lib/security/file-signature";
import {
  getCachedIdempotentReceipt,
  setCachedIdempotentReceipt,
} from "@/lib/security/idempotency-cache";

const DEDUPE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const IDEMPOTENCY_TTL_MS = 15 * 60 * 1000; // 15 minutes

function scheduleNotification(payload: Parameters<typeof sendAdminNotification>[0]) {
  const run = async () => {
    try {
      await sendAdminNotification(payload);
    } catch (notifErr) {
      console.warn(
        "[ServiceRequest API] Notification dispatch exception for",
        payload.requestNumber,
        notifErr instanceof Error ? notifErr.message : "unknown"
      );
    }
  };
  try {
    after(run);
  } catch {
    void run();
  }
}

async function cleanupStoragePaths(
  supabase: SupabaseClient,
  paths: string[]
): Promise<void> {
  if (paths.length === 0) return;
  try {
    await supabase.storage.from("request-attachments").remove(paths);
  } catch (err) {
    console.warn("[ServiceRequest API] Cleanup warning:", err);
  }
}

export async function POST(req: NextRequest) {
  try {
    let supabase: SupabaseClient;
    try {
      supabase = createServerClient();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message:
            "نظام حفظ الطلبات غير مهيأ حاليًا. يرجى التواصل عبر info@park.com.sa / Service intake database is not configured.",
        },
        { status: 503 }
      );
    }

    // 1. Distributed Rate Limiting Check (uses RATE_LIMIT_MAX_REQUESTS_PER_HOUR)
    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent") || "";
    const rateRes = await checkServiceRequestRateLimit(req, "submit", supabase);

    if (!rateRes.allowed) {
      return NextResponse.json(
        {
          success: false,
          message:
            "تم تجاوز الحد المسموح من الطلبات المؤقتة. يرجى المحاولة لاحقًا / Rate limit exceeded. Please try again later.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateRes.retryAfterSeconds) },
        }
      );
    }

    const contentType = (req.headers.get("content-type") || "").toLowerCase();
    const isJsonPayload = contentType.includes("application/json");

    let validatedFields: {
      customerName: string;
      companyName?: string;
      email: string;
      phone: string;
      serviceCategory: "park-pumps" | "park-contracting" | "park-real-estate";
      city: string;
      message: string;
    };
    let idempotencyKey: string | undefined;
    let clientRequestId: string | undefined;
    let uploadSessionToken: string | undefined;
    let uploadedAttachmentsMeta: Array<{
      id: string;
      storagePath: string;
      originalFileName: string;
      fileSizeBytes: number;
      mimeType: "application/pdf" | "image/jpeg" | "image/png";
    }> = [];
    let multipartFiles: File[] = [];

    if (isJsonPayload) {
      let jsonBody: unknown;
      try {
        jsonBody = await req.json();
      } catch {
        return NextResponse.json(
          {
            success: false,
            message: "صيغة الطلب غير صالحة / Invalid JSON request body",
          },
          { status: 400 }
        );
      }

      const rawHoneypot =
        typeof jsonBody === "object" && jsonBody !== null
          ? ((jsonBody as Record<string, unknown>).hp_field as string) ||
            ((jsonBody as Record<string, unknown>).honeypot as string) ||
            ""
          : "";
      if (rawHoneypot) {
        return NextResponse.json({
          success: true,
          requestNumber: generateReferenceNumber(),
        });
      }

      const parsedJson = ServiceRequestJsonPayloadSchema.safeParse(jsonBody);
      if (!parsedJson.success) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of parsedJson.error.issues) {
          const fieldName = issue.path[0]?.toString() || "form";
          if (!fieldErrors[fieldName]) {
            fieldErrors[fieldName] = issue.message;
          }
        }
        return NextResponse.json(
          {
            success: false,
            errors: fieldErrors,
            message: "بيانات غير صالحة / Invalid form submission",
          },
          { status: 400 }
        );
      }

      validatedFields = parsedJson.data;
      idempotencyKey =
        parsedJson.data.idempotencyKey ||
        req.headers.get("x-idempotency-key") ||
        undefined;
      clientRequestId = parsedJson.data.requestId;
      uploadSessionToken = parsedJson.data.uploadSessionToken;
      uploadedAttachmentsMeta = parsedJson.data.uploadedAttachments || [];
    } else {
      const formData = await req.formData();
      const honeypot =
        (formData.get("hp_field") as string) ||
        (formData.get("honeypot") as string) ||
        "";

      if (honeypot) {
        return NextResponse.json({
          success: true,
          requestNumber: generateReferenceNumber(),
        });
      }

      const rawIdempotency =
        (formData.get("idempotencyKey") as string) ||
        req.headers.get("x-idempotency-key") ||
        "";
      if (rawIdempotency) {
        const validUuid = UuidSchema.safeParse(rawIdempotency);
        if (validUuid.success) idempotencyKey = validUuid.data;
      }

      const rawData = {
        customerName: (formData.get("customerName") as string) || "",
        companyName: (formData.get("companyName") as string) || "",
        email: (formData.get("email") as string) || "",
        phone: (formData.get("phone") as string) || "",
        serviceCategory: (formData.get("serviceCategory") as string) || "",
        city: (formData.get("city") as string) || "",
        message: (formData.get("message") as string) || "",
        consent:
          formData.get("consent") === "true" || formData.get("consent") === "on",
      };

      const validationResult = ServiceRequestInputSchema.safeParse(rawData);
      if (!validationResult.success) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of validationResult.error.issues) {
          const fieldName = issue.path[0]?.toString() || "form";
          if (!fieldErrors[fieldName]) {
            fieldErrors[fieldName] = issue.message;
          }
        }
        return NextResponse.json(
          {
            success: false,
            errors: fieldErrors,
            message: "بيانات غير صالحة / Invalid form submission",
          },
          { status: 400 }
        );
      }

      validatedFields = validationResult.data;
      const files = formData.getAll("attachments") as File[];
      multipartFiles = files.filter((f) => f && f.name);
    }

    // 2. Idempotency & Duplicate Submission Check (before touching Storage or DB writes)
    const dedupeHash = computeRequestDedupeHash({
      email: validatedFields.email,
      serviceCategory: validatedFields.serviceCategory,
      message: validatedFields.message,
    });

    if (idempotencyKey) {
      const cachedByKey = getCachedIdempotentReceipt(`idem:${idempotencyKey}`);
      if (cachedByKey) {
        return NextResponse.json(
          {
            success: true,
            deduplicated: true,
            requestNumber: cachedByKey.requestNumber,
            customerName: cachedByKey.customerName,
            serviceCategory: cachedByKey.serviceCategory,
            createdAt: cachedByKey.createdAt,
            attachmentsCount: cachedByKey.attachmentsCount,
          },
          { status: 200 }
        );
      }
    }

    const cachedByContent = getCachedIdempotentReceipt(`dedupe:${dedupeHash}`);
    if (cachedByContent) {
      return NextResponse.json(
        {
          success: true,
          deduplicated: true,
          requestNumber: cachedByContent.requestNumber,
          customerName: cachedByContent.customerName,
          serviceCategory: cachedByContent.serviceCategory,
          createdAt: cachedByContent.createdAt,
          attachmentsCount: cachedByContent.attachmentsCount,
        },
        { status: 200 }
      );
    }

    // 3. Validate Attachments (Direct Signed Upload Verification OR Multipart Magic Bytes)
    const preparedMultipartBuffers: Array<{
      id: string;
      storagePath: string;
      originalFileName: string;
      fileSizeBytes: number;
      mimeType: string;
      buffer: Buffer;
    }> = [];
    const verifiedSignedAttachments: Array<{
      id: string;
      storagePath: string;
      originalFileName: string;
      fileSizeBytes: number;
      mimeType: string;
    }> = [];

    let requestId: string = crypto.randomUUID();

    if (uploadedAttachmentsMeta.length > 0) {
      if (!uploadSessionToken || !clientRequestId) {
        return NextResponse.json(
          {
            success: false,
            errors: {
              attachments:
                "رمز التحقق الخاص بالمرفقات مفقود / Missing signed upload verification token",
            },
          },
          { status: 400 }
        );
      }

      const verifiedToken = verifyUploadSessionToken(uploadSessionToken);
      if (
        !verifiedToken.valid ||
        verifiedToken.payload.requestId !== clientRequestId
      ) {
        return NextResponse.json(
          {
            success: false,
            errors: {
              attachments:
                "جلسة رفع المرفقات غير صالحة أو منتهية الصلاحية / Invalid or expired upload session",
            },
          },
          { status: 400 }
        );
      }

      if (
        uploadedAttachmentsMeta.length > MAX_ATTACHMENTS_COUNT ||
        uploadedAttachmentsMeta.length > verifiedToken.payload.files.length
      ) {
        await cleanupStoragePaths(
          supabase,
          verifiedToken.payload.files.map((f) => f.storagePath)
        );
        return NextResponse.json(
          {
            success: false,
            errors: {
              attachments: `الحد الأقصى للمرفقات هو ${MAX_ATTACHMENTS_COUNT} ملفات فقط / Maximum ${MAX_ATTACHMENTS_COUNT} files allowed`,
            },
          },
          { status: 400 }
        );
      }

      requestId = verifiedToken.payload.requestId;
      const expectedById = new Map(
        verifiedToken.payload.files.map((f) => [f.id, f])
      );
      const sessionPaths = verifiedToken.payload.files.map((f) => f.storagePath);

      for (const att of uploadedAttachmentsMeta) {
        const constraint = expectedById.get(att.id);
        if (
          !constraint ||
          constraint.storagePath !== att.storagePath ||
          constraint.mimeType !== att.mimeType
        ) {
          await cleanupStoragePaths(supabase, sessionPaths);
          return NextResponse.json(
            {
              success: false,
              errors: {
                attachments:
                  "بيانات المرفق لا تطابق جلسة الرفع المعتمدة / Attachment does not match signed upload session",
              },
            },
            { status: 400 }
          );
        }

        // Verify uploaded object exists in Storage and inspect actual Magic Bytes & size
        const { data: blobData, error: downloadError } = await supabase.storage
          .from("request-attachments")
          .download(constraint.storagePath);

        if (downloadError || !blobData) {
          await cleanupStoragePaths(supabase, sessionPaths);
          return NextResponse.json(
            {
              success: false,
              errors: {
                attachments: `تعذر التحقق من رفع الملف (${constraint.originalFileName}). يرجى إعادة المحاولة / Uploaded file could not be verified`,
              },
            },
            { status: 400 }
          );
        }

        const buf = Buffer.from(await blobData.arrayBuffer());
        if (buf.length <= 0 || buf.length > MAX_FILE_SIZE_BYTES) {
          await cleanupStoragePaths(supabase, sessionPaths);
          return NextResponse.json(
            {
              success: false,
              errors: {
                attachments: `حجم الملف (${constraint.originalFileName}) خارج الحدود المسموحة (حتى 10MB) / File size out of bounds`,
              },
            },
            { status: 400 }
          );
        }

        const magicCheck = verifyFileMagicBytes({
          bytes: buf,
          fileName: constraint.originalFileName,
          mimeType: constraint.mimeType,
        });

        if (!magicCheck.ok) {
          await cleanupStoragePaths(supabase, sessionPaths);
          return NextResponse.json(
            {
              success: false,
              errors: { attachments: magicCheck.reason },
              message: magicCheck.reason,
            },
            { status: 400 }
          );
        }

        verifiedSignedAttachments.push({
          id: constraint.id,
          storagePath: constraint.storagePath,
          originalFileName: constraint.originalFileName,
          fileSizeBytes: buf.length,
          mimeType: constraint.mimeType,
        });
      }
    } else if (multipartFiles.length > 0) {
      const metaCheck = validateAttachmentsMetadataList(
        multipartFiles.map((f) => ({
          name: f.name,
          type: f.type,
          size: f.size,
        }))
      );
      if (!metaCheck.valid) {
        return NextResponse.json(
          {
            success: false,
            errors: { attachments: metaCheck.message },
            message: metaCheck.message,
          },
          { status: 400 }
        );
      }

      for (const file of multipartFiles) {
        const buf = Buffer.from(await file.arrayBuffer());
        const magicCheck = verifyFileMagicBytes({
          bytes: buf,
          fileName: file.name,
          mimeType: file.type,
        });

        if (!magicCheck.ok) {
          return NextResponse.json(
            {
              success: false,
              errors: { attachments: magicCheck.reason },
              message: magicCheck.reason,
            },
            { status: 400 }
          );
        }

        const sanitizedBase = file.name
          .replace(/[^a-zA-Z0-9._-]/g, "_")
          .slice(-60);
        const fileId = crypto.randomUUID();
        preparedMultipartBuffers.push({
          id: fileId,
          storagePath: `requests/${requestId}/${fileId}-${sanitizedBase}`,
          originalFileName: file.name,
          fileSizeBytes: buf.length,
          mimeType: file.type.toLowerCase().split(";")[0].trim(),
          buffer: buf,
        });
      }
    }

    // 4. DB-level Idempotency / Dedupe lookup (graceful if migration 4 columns are absent)
    if (idempotencyKey) {
      const { data: existingByKey, error: keyLookupErr } = await supabase
        .from("service_requests")
        .select("request_number, customer_name, service_category, created_at")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();

      if (!keyLookupErr && existingByKey) {
        return NextResponse.json(
          {
            success: true,
            deduplicated: true,
            requestNumber: existingByKey.request_number,
            customerName: existingByKey.customer_name,
            serviceCategory: existingByKey.service_category,
            createdAt: existingByKey.created_at,
          },
          { status: 200 }
        );
      }
    }

    const fiveMinAgoIso = new Date(Date.now() - DEDUPE_TTL_MS).toISOString();
    const { data: existingByHash, error: hashLookupErr } = await supabase
      .from("service_requests")
      .select("request_number, customer_name, service_category, created_at")
      .eq("dedupe_hash", dedupeHash)
      .gte("created_at", fiveMinAgoIso)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!hashLookupErr && existingByHash) {
      return NextResponse.json(
        {
          success: true,
          deduplicated: true,
          requestNumber: existingByHash.request_number,
          customerName: existingByHash.customer_name,
          serviceCategory: existingByHash.service_category,
          createdAt: existingByHash.created_at,
        },
        { status: 200 }
      );
    }

    // 5. Upload Multipart Buffers BEFORE inserting DB record so failed upload never orphans a DB row
    const uploadedPathsForRollback: string[] = verifiedSignedAttachments.map(
      (a) => a.storagePath
    );

    if (preparedMultipartBuffers.length > 0) {
      for (const item of preparedMultipartBuffers) {
        const { error: uploadErr } = await supabase.storage
          .from("request-attachments")
          .upload(item.storagePath, item.buffer, {
            contentType: item.mimeType,
            upsert: false,
          });

        if (uploadErr) {
          console.error(
            `[ServiceRequest API] Attachment upload failed (${item.originalFileName}):`,
            uploadErr
          );
          await cleanupStoragePaths(supabase, uploadedPathsForRollback);
          return NextResponse.json(
            {
              success: false,
              errors: {
                attachments: `فشل رفع الملف (${item.originalFileName}). لم يتم تسجيل الطلب؛ يرجى إعادة المحاولة / Failed to upload attachment (${item.originalFileName}).`,
              },
              message: `فشل رفع الملف (${item.originalFileName}) / Attachment upload failed`,
            },
            { status: 500 }
          );
        }

        uploadedPathsForRollback.push(item.storagePath);
      }
    }

    // 6. Insert Service Request with Reference Number Collision Retry
    const createdAt = new Date().toISOString();
    let requestNumber = generateReferenceNumber();
    let inserted = false;
    let lastInsertError: { code?: string; message?: string } | null = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      const insertPayload: Record<string, unknown> = {
        id: requestId,
        request_number: requestNumber,
        customer_name: validatedFields.customerName,
        company_name: validatedFields.companyName || null,
        email: validatedFields.email,
        phone: validatedFields.phone,
        service_category: validatedFields.serviceCategory,
        city: validatedFields.city,
        message: validatedFields.message,
        status: "new",
        priority: "normal",
        client_ip: ip,
        user_agent: userAgent,
        created_at: createdAt,
        updated_at: createdAt,
      };

      if (idempotencyKey) insertPayload.idempotency_key = idempotencyKey;
      insertPayload.dedupe_hash = dedupeHash;

      let { error: insertError } = await supabase
        .from("service_requests")
        .insert(insertPayload);

      // Compatibility fallback if corrective SQL migration 20261206000000 is not yet applied
      if (insertError?.code === "42703") {
        delete insertPayload.idempotency_key;
        delete insertPayload.dedupe_hash;
        ({ error: insertError } = await supabase
          .from("service_requests")
          .insert(insertPayload));
      }

      if (!insertError) {
        inserted = true;
        break;
      }

      lastInsertError = insertError;
      if (insertError.code === "23505") {
        if (insertError.message?.includes("idempotency_key") && idempotencyKey) {
          const { data: dupeRow } = await supabase
            .from("service_requests")
            .select("request_number, customer_name, service_category, created_at")
            .eq("idempotency_key", idempotencyKey)
            .maybeSingle();
          if (dupeRow) {
            return NextResponse.json(
              {
                success: true,
                deduplicated: true,
                requestNumber: dupeRow.request_number,
                customerName: dupeRow.customer_name,
                serviceCategory: dupeRow.service_category,
                createdAt: dupeRow.created_at,
              },
              { status: 200 }
            );
          }
        }
        requestNumber = generateReferenceNumber();
        continue;
      }

      break;
    }

    if (!inserted) {
      console.error("[ServiceRequest API] Supabase Insert Error:", lastInsertError);
      await cleanupStoragePaths(supabase, uploadedPathsForRollback);
      return NextResponse.json(
        {
          success: false,
          message:
            "تعذر حفظ الطلب في قاعدة البيانات حاليًا. يرجى التواصل عبر info@park.com.sa / Unable to record request at this time.",
        },
        { status: 500 }
      );
    }

    // 7. Insert Verified Attachment Records (Rollback request + storage on failure)
    const finalAttachments = [
      ...verifiedSignedAttachments,
      ...preparedMultipartBuffers.map((b) => ({
        id: b.id,
        storagePath: b.storagePath,
        originalFileName: b.originalFileName,
        fileSizeBytes: b.fileSizeBytes,
        mimeType: b.mimeType,
      })),
    ];

    if (finalAttachments.length > 0) {
      const ledgerRows = finalAttachments.map((att) => ({
        id: att.id,
        request_id: requestId,
        storage_path: att.storagePath,
        original_file_name: att.originalFileName,
        file_size_bytes: att.fileSizeBytes,
        mime_type: att.mimeType,
        created_at: createdAt,
      }));

      const { error: attachInsertErr } = await supabase
        .from("request_attachments")
        .insert(ledgerRows);

      if (attachInsertErr) {
        console.error(
          "[ServiceRequest API] Attachment ledger insert error:",
          attachInsertErr
        );
        await supabase.from("service_requests").delete().eq("id", requestId);
        await cleanupStoragePaths(supabase, uploadedPathsForRollback);
        return NextResponse.json(
          {
            success: false,
            errors: {
              attachments:
                "تعذر ربط المرفقات بالطلب. لم يتم اعتماد الإرسال؛ يرجى إعادة المحاولة / Failed to register attachments. Please retry.",
            },
            message:
              "تعذر ربط المرفقات بالطلب. يرجى إعادة المحاولة / Failed to register attachments.",
          },
          { status: 500 }
        );
      }
    }

    // Cache receipt for short-window idempotency / duplicate protection
    const receiptCacheData = {
      requestNumber,
      customerName: validatedFields.customerName,
      serviceCategory: validatedFields.serviceCategory,
      createdAt,
      attachmentsCount: finalAttachments.length,
    };
    if (idempotencyKey) {
      setCachedIdempotentReceipt(
        `idem:${idempotencyKey}`,
        receiptCacheData,
        IDEMPOTENCY_TTL_MS
      );
    }
    setCachedIdempotentReceipt(
      `dedupe:${dedupeHash}`,
      receiptCacheData,
      DEDUPE_TTL_MS
    );

    // 8. Dispatch Administrative Notification (Non-blocking via Next.js after())
    scheduleNotification({
      requestId,
      requestNumber,
      customerName: validatedFields.customerName,
      companyName: validatedFields.companyName,
      email: validatedFields.email,
      phone: validatedFields.phone,
      serviceCategory: validatedFields.serviceCategory,
      city: validatedFields.city,
      message: validatedFields.message,
      attachmentsCount: finalAttachments.length,
      createdAt,
    });

    return NextResponse.json(
      {
        success: true,
        requestNumber,
        customerName: validatedFields.customerName,
        serviceCategory: validatedFields.serviceCategory,
        createdAt,
        attachmentsCount: finalAttachments.length,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[ServiceRequest API] Unhandled Exception:", err);
    return NextResponse.json(
      {
        success: false,
        message:
          "حدث خطأ غير متوقع أثناء معالجة الطلب. يرجى إعادة المحاولة / An unexpected error occurred.",
      },
      { status: 500 }
    );
  }
}
