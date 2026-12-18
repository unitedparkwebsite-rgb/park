import type { NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { AdminUser } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { checkRateLimit, type RateLimitResult } from "@/lib/security/rate-limit";

export const PHASE_B_MIGRATION_REQUIRED_MESSAGE =
  "هذه الميزة تحتاج تحديث قاعدة البيانات";

export const InternalNoteCreateSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "يرجى كتابة نص الملاحظة الداخلية")
    .max(2000, "الملاحظة الداخلية يجب أن لا تتجاوز 2000 حرف"),
});

export const ArchiveToggleSchema = z.object({
  archived: z.boolean({
    message: "قيمة حالة الأرشفة غير صالحة",
  }),
});

export const PermanentDeleteSchema = z.object({
  confirmRequestNumber: z
    .string()
    .trim()
    .min(1, "يرجى كتابة الرقم المرجعي للطلب للتأكيد")
    .max(64, "الرقم المرجعي طويل جدًا"),
});

export interface RequestInternalNoteRecord {
  id: string;
  request_id: string;
  author_email: string;
  body: string;
  created_at: string;
}

export interface RequestsTabCounts {
  all: number;
  newCount: number;
  inProgressCount: number;
  completedCount: number;
  archivedCount: number;
  archiveSupported: boolean;
}

const SCHEMA_MISSING_CODES = new Set(["42703", "42P01", "PGRST204", "PGRST205"]);

/**
 * Detects Postgres / PostgREST errors caused by running Phase B code before
 * admin_phase_b.sql has been applied to Supabase.
 */
export function isSchemaMissingError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const errObj = error as {
    code?: unknown;
    message?: unknown;
    details?: unknown;
    hint?: unknown;
  };

  if (typeof errObj.code === "string" && SCHEMA_MISSING_CODES.has(errObj.code)) {
    return true;
  }

  const combined = [errObj.message, errObj.details, errObj.hint]
    .filter((part): part is string => typeof part === "string")
    .join(" ")
    .toLowerCase();

  if (!combined) return false;

  const mentionsPhaseBObject =
    combined.includes("archived_at") ||
    combined.includes("request_internal_notes") ||
    combined.includes("admin_audit_log") ||
    combined.includes("site_contact_settings") ||
    combined.includes("site_social_links");

  if (!mentionsPhaseBObject) return false;

  return (
    combined.includes("does not exist") ||
    combined.includes("could not find") ||
    combined.includes("schema cache")
  );
}

/**
 * Viewer is read-only. Admin and Super Admin may manage statuses, internal notes,
 * archive, and restore requests.
 */
export function canManageRequests(
  role: AdminUser["role"] | string | undefined | null
): boolean {
  return role === "admin" || role === "super_admin";
}

/**
 * Permanent deletion is strictly limited to Super Admin.
 */
export function canPermanentlyDeleteRequests(
  role: AdminUser["role"] | string | undefined | null
): boolean {
  return role === "super_admin";
}

/**
 * Validates all server-side preconditions for permanent deletion:
 * 1) caller must be super_admin
 * 2) target request must already be archived
 * 3) typed confirmation string must match the request's reference number verbatim
 */
export function validatePermanentDeletePreconditions(params: {
  role: AdminUser["role"] | string | undefined | null;
  archivedAt: string | null | undefined;
  expectedRequestNumber: string;
  confirmationText: string;
}):
  | { ok: true }
  | { ok: false; status: 400 | 403 | 409; message: string } {
  if (!canPermanentlyDeleteRequests(params.role)) {
    return {
      ok: false,
      status: 403,
      message:
        "الحذف النهائي للطلبات متاح فقط لصلاحية المدير الأعلى (Super Admin).",
    };
  }

  if (!params.archivedAt) {
    return {
      ok: false,
      status: 409,
      message: "لا يمكن حذف الطلب نهائيًا إلا بعد أرشفته أولاً.",
    };
  }

  if (
    !params.confirmationText ||
    params.confirmationText.trim() !== params.expectedRequestNumber.trim()
  ) {
    return {
      ok: false,
      status: 400,
      message:
        "الرقم المرجعي المدخل غير مطابق لرقم الطلب. لم يتم تنفيذ الحذف.",
    };
  }

  return { ok: true };
}

/**
 * Defense-in-depth CSRF / Same-Origin check for state-changing admin endpoints.
 */
export function verifySameOriginRequest(req: NextRequest): boolean {
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite.toLowerCase() === "cross-site") {
    return false;
  }

  const origin = req.headers.get("origin");
  if (!origin) {
    return true;
  }

  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  const allowedHosts = new Set<string>();
  const forwardedHost = req.headers.get("x-forwarded-host");
  const host = req.headers.get("host");
  if (forwardedHost) allowedHosts.add(forwardedHost.split(",")[0].trim().toLowerCase());
  if (host) allowedHosts.add(host.trim().toLowerCase());

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowedHosts.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase());
    } catch {
      // Ignore malformed env var
    }
  }

  if (allowedHosts.size === 0) return false;
  return allowedHosts.has(originHost);
}

export async function checkAdminWriteRateLimit(
  adminId: string,
  adminService: SupabaseClient
): Promise<RateLimitResult> {
  return checkRateLimit({
    scope: "admin_request_write",
    identifier: adminId,
    limit: 60,
    windowSeconds: 300,
    supabaseClient: adminService,
  });
}

export async function recordAdminAuditLog(
  adminService: SupabaseClient,
  params: {
    actorEmail: string;
    actorRole: AdminUser["role"];
    action: string;
    requestId: string | null;
    requestRef: string;
    details?: Record<string, unknown>;
  }
): Promise<{
  logged: boolean;
  migrationRequired: boolean;
  error?: unknown;
}> {
  try {
    const { error } = await adminService.from("admin_audit_log").insert({
      actor_email: params.actorEmail,
      actor_role: params.actorRole,
      action: params.action,
      request_id: params.requestId,
      request_ref: params.requestRef,
      details: params.details ?? {},
    });

    if (error) {
      if (isSchemaMissingError(error)) {
        return { logged: false, migrationRequired: true, error };
      }
      console.warn("[AdminAuditLog Error]:", error);
      return { logged: false, migrationRequired: false, error };
    }

    return { logged: true, migrationRequired: false };
  } catch (err) {
    if (isSchemaMissingError(err)) {
      return { logged: false, migrationRequired: true, error: err };
    }
    console.warn("[AdminAuditLog Exception]:", err);
    return { logged: false, migrationRequired: false, error: err };
  }
}

/**
 * Read-only query: fetch internal notes for a single service request (newest first).
 * Falls back cleanly if request_internal_notes has not been created yet.
 */
export async function getRequestInternalNotes(requestId: string): Promise<{
  notes: RequestInternalNoteRecord[];
  notesSupported: boolean;
}> {
  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("request_internal_notes")
    .select("id, request_id, author_email, body, created_at")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false });

  if (error) {
    if (isSchemaMissingError(error)) {
      return { notes: [], notesSupported: false };
    }
    console.error("[getRequestInternalNotes Error]:", error);
    return { notes: [], notesSupported: true };
  }

  return {
    notes: (data || []) as RequestInternalNoteRecord[],
    notesSupported: true,
  };
}

/**
 * Read-only query: fetch request counts for quick filter chips on /admin/requests.
 * Uses parallel head: true count queries instead of scanning all rows.
 * Falls back cleanly when archived_at column has not been added yet.
 */
export async function getRequestsTabCounts(
  clientOverride?: SupabaseClient
): Promise<RequestsTabCounts> {
  const adminService = clientOverride ?? createAdminServiceClient();

  const [allRes, newRes, inProgressRes, completedRes, archivedRes] =
    await Promise.all([
      adminService
        .from("service_requests")
        .select("id", { count: "exact", head: true })
        .is("archived_at", null),
      adminService
        .from("service_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "new")
        .is("archived_at", null),
      adminService
        .from("service_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "in_progress")
        .is("archived_at", null),
      adminService
        .from("service_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "completed")
        .is("archived_at", null),
      adminService
        .from("service_requests")
        .select("id", { count: "exact", head: true })
        .not("archived_at", "is", null),
    ]);

  const firstError =
    allRes.error ||
    newRes.error ||
    inProgressRes.error ||
    completedRes.error ||
    archivedRes.error;

  if (!firstError) {
    return {
      all: allRes.count ?? 0,
      newCount: newRes.count ?? 0,
      inProgressCount: inProgressRes.count ?? 0,
      completedCount: completedRes.count ?? 0,
      archivedCount: archivedRes.count ?? 0,
      archiveSupported: true,
    };
  }

  if (!isSchemaMissingError(firstError)) {
    console.error("[getRequestsTabCounts Error]:", firstError);
    return {
      all: 0,
      newCount: 0,
      inProgressCount: 0,
      completedCount: 0,
      archivedCount: 0,
      archiveSupported: true,
    };
  }

  // Fallback before admin_phase_b.sql has been executed
  const [fbAll, fbNew, fbInProgress, fbCompleted] = await Promise.all([
    adminService
      .from("service_requests")
      .select("id", { count: "exact", head: true }),
    adminService
      .from("service_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    adminService
      .from("service_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "in_progress"),
    adminService
      .from("service_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "completed"),
  ]);

  const fbError =
    fbAll.error || fbNew.error || fbInProgress.error || fbCompleted.error;
  if (fbError) {
    console.error("[getRequestsTabCounts Fallback Error]:", fbError);
    return {
      all: 0,
      newCount: 0,
      inProgressCount: 0,
      completedCount: 0,
      archivedCount: 0,
      archiveSupported: false,
    };
  }

  return {
    all: fbAll.count ?? 0,
    newCount: fbNew.count ?? 0,
    inProgressCount: fbInProgress.count ?? 0,
    completedCount: fbCompleted.count ?? 0,
    archivedCount: 0,
    archiveSupported: false,
  };
}
