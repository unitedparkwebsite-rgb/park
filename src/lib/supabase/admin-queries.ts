import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { UuidSchema } from "@/lib/validations/service-request";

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

  const { data: allRequests, error } = await adminService
    .from("service_requests")
    .select("id, request_number, customer_name, company_name, service_category, status, created_at")
    .order("created_at", { ascending: false });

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
}) {
  const adminService = createAdminServiceClient();
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(50, params.limit || 10));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = adminService
    .from("service_requests")
    .select("id, request_number, customer_name, company_name, email, phone, service_category, city, status, priority, created_at, updated_at", {
      count: "exact",
    });

  if (params.status && params.status !== "all") {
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

  const ascending = params.sort === "oldest";
  query = query.order("created_at", { ascending });
  query = query.range(from, to);

  const { data, count, error } = await query;

  if (error) {
    console.error("[getRequestsList Error]:", error);
    return {
      requests: [] as ServiceRequestRecord[],
      totalCount: 0,
      totalPages: 1,
      currentPage: page,
    };
  }

  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / limit) || 1;

  return {
    requests: (data || []) as ServiceRequestRecord[],
    totalCount,
    totalPages,
    currentPage: page,
  };
}

/**
 * Fetch a single request with its attachments and audit trail.
 */
export async function getRequestDetail(id: string) {
  if (!UuidSchema.safeParse(id).success) {
    return null;
  }
  const adminService = createAdminServiceClient();

  const [reqRes, attRes, logRes] = await Promise.all([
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
  ]);

  if (reqRes.error || !reqRes.data) {
    return null;
  }

  return {
    request: reqRes.data as ServiceRequestRecord,
    attachments: (attRes.data || []) as RequestAttachmentRecord[],
    auditLogs: (logRes.data || []) as StatusLogRecord[],
  };
}
