import { cache } from "react";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { UuidSchema } from "@/lib/validations/service-request";
import {
  getRequestInternalNotes,
  isSchemaMissingError,
  type RequestInternalNoteRecord,
} from "@/lib/supabase/admin-phase-b";

/**
 * Lightweight request-memoized count of active new requests for the sidebar badge.
 * Uses head: true count query instead of fetching full table rows.
 */
export const getNewRequestsCount = cache(async (): Promise<number> => {
  const adminService = createAdminServiceClient();

  let { count, error } = await adminService
    .from("service_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "new")
    .is("archived_at", null);

  if (error && isSchemaMissingError(error)) {
    const fallback = await adminService
      .from("service_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "new");
    count = fallback.count;
    error = fallback.error;
  }

  if (error) {
    console.error("[getNewRequestsCount Error]:", error);
    return 0;
  }

  return count ?? 0;
});

export interface DashboardStats {
  total: number;
  newCount: number;
  inProgressCount: number;
  completedCount: number;
  sectors: {
    pumps: number;
    contracting: number;
    realEstate: number;
  };
  recentRequests: any[];
}

export interface ServiceRequestRecord {
  id: string;
  request_number: string;
  customer_name: string;
  company_name: string | null;
  email: string;
  phone: string;
  service_category: "park-pumps" | "park-contracting" | "park-real-estate";
  city: string | null;
  message: string;
  status: "new" | "in_progress" | "completed";
  priority: "low" | "normal" | "high" | "urgent";
  archived_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface RequestAttachmentRecord {
  id: string;
  request_id: string;
  storage_path: string;
  original_file_name: string;
  file_size_bytes: number;
  mime_type: string;
  created_at: string;
}

export interface StatusLogRecord {
  id: string;
  request_id: string;
  previous_status: string;
  new_status: string;
  changed_by: string | null;
  changed_by_email: string | null;
  notes: string | null;
  created_at: string;
}

/**
 * Fetch real aggregate statistics from Supabase for the dashboard cards and charts.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const adminService = createAdminServiceClient();

  let { data: allRequests, error } = await adminService
    .from("service_requests")
    .select("id, request_number, customer_name, company_name, service_category, status, created_at")
    .is("archived_at", null)
    .order("created_at", { ascending: false });

  if (error && isSchemaMissingError(error)) {
    const fallback = await adminService
      .from("service_requests")
      .select("id, request_number, customer_name, company_name, service_category, status, created_at")
      .order("created_at", { ascending: false });
    allRequests = fallback.data;
    error = fallback.error;
  }

  if (error || !allRequests) {
    console.error("[DashboardStats Error]:", error);
    return {
      total: 0,
      newCount: 0,
      inProgressCount: 0,
      completedCount: 0,
      sectors: { pumps: 0, contracting: 0, realEstate: 0 },
      recentRequests: [],
    };
  }

  let newCount = 0;
  let inProgressCount = 0;
  let completedCount = 0;
  let pumps = 0;
  let contracting = 0;
  let realEstate = 0;

  for (const r of allRequests) {
    if (r.status === "new") newCount++;
    else if (r.status === "in_progress") inProgressCount++;
    else if (r.status === "completed") completedCount++;

    if (r.service_category === "park-pumps") pumps++;
    else if (r.service_category === "park-contracting") contracting++;
    else if (r.service_category === "park-real-estate") realEstate++;
  }

  return {
    total: allRequests.length,
    newCount,
    inProgressCount,
    completedCount,
    sectors: { pumps, contracting, realEstate },
    recentRequests: allRequests.slice(0, 5),
  };
}

/**
 * Fetch paginated, filtered, and searched list of service requests.
 */
export async function getRequestsList(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  category?: string;
  sort?: "newest" | "oldest";
  archived?: boolean;
}) {
  const adminService = createAdminServiceClient();
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(50, params.limit || 10));
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const ascending = params.sort === "oldest";
  const wantArchived = params.archived === true;

  const runListQuery = async (includeArchiveSupport: boolean) => {
    const selectCols = includeArchiveSupport
      ? "id, request_number, customer_name, company_name, email, phone, service_category, city, message, status, priority, archived_at, created_at, updated_at"
      : "id, request_number, customer_name, company_name, email, phone, service_category, city, message, status, priority, created_at, updated_at";

    let query = adminService
      .from("service_requests")
      .select(selectCols, {
        count: "exact",
      });

    if (includeArchiveSupport) {
      query = wantArchived
        ? query.not("archived_at", "is", null)
        : query.is("archived_at", null);
    }

    if (!wantArchived && params.status && params.status !== "all") {
      query = query.eq("status", params.status);
    }

    if (params.category && params.category !== "all") {
      query = query.eq("service_category", params.category);
    }

    if (params.search && params.search.trim()) {
      const term = params.search.trim().replace(/[(),%\\]/g, "");
      if (term) {
        query = query.or(
          `request_number.ilike.%${term}%,customer_name.ilike.%${term}%,company_name.ilike.%${term}%,email.ilike.%${term}%`
        );
      }
    }

    query = query.order("created_at", { ascending });
    query = query.range(from, to);
    return query;
  };

  let archiveMigrationRequired = false;
  let { data, count, error } = await runListQuery(true);

  if (error && isSchemaMissingError(error)) {
    archiveMigrationRequired = true;
    if (wantArchived) {
      return {
        requests: [] as ServiceRequestRecord[],
        totalCount: 0,
        totalPages: 1,
        currentPage: page,
        archiveMigrationRequired: true,
      };
    }
    const fallback = await runListQuery(false);
    data = fallback.data;
    count = fallback.count;
    error = fallback.error;
  }

  if (error) {
    console.error("[getRequestsList Error]:", error);
    return {
      requests: [] as ServiceRequestRecord[],
      totalCount: 0,
      totalPages: 1,
      currentPage: page,
      archiveMigrationRequired,
    };
  }

  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / limit) || 1;

  return {
    requests: ((data || []) as unknown) as ServiceRequestRecord[],
    totalCount,
    totalPages,
    currentPage: page,
    archiveMigrationRequired,
  };
}

/**
 * Fetch a single request with its attachments, status audit trail, and internal notes.
 */
export async function getRequestDetail(id: string) {
  if (!UuidSchema.safeParse(id).success) {
    return null;
  }
  const adminService = createAdminServiceClient();

  const [reqRes, attRes, logRes, notesRes] = await Promise.all([
    adminService.from("service_requests").select("*").eq("id", id).maybeSingle(),
    adminService
      .from("request_attachments")
      .select("*")
      .eq("request_id", id)
      .order("created_at", { ascending: true }),
    adminService
      .from("request_status_logs")
      .select("*")
      .eq("request_id", id)
      .order("created_at", { ascending: false }),
    getRequestInternalNotes(id),
  ]);

  if (reqRes.error || !reqRes.data) {
    return null;
  }

  const rawRequest = reqRes.data as Record<string, unknown>;
  const archiveSupported = Object.prototype.hasOwnProperty.call(
    rawRequest,
    "archived_at"
  );
  const request: ServiceRequestRecord = {
    ...(reqRes.data as ServiceRequestRecord),
    archived_at: archiveSupported
      ? ((rawRequest.archived_at as string | null | undefined) ?? null)
      : null,
  };

  return {
    request,
    attachments: (attRes.data || []) as RequestAttachmentRecord[],
    auditLogs: (logRes.data || []) as StatusLogRecord[],
    internalNotes: notesRes.notes as RequestInternalNoteRecord[],
    notesSupported: notesRes.notesSupported,
    archiveSupported,
  };
}
