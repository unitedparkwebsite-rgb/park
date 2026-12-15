import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { isSchemaMissingError } from "@/lib/supabase/admin-phase-b";

export interface WeekDelta {
  hasComparison: boolean;
  pct: number;
  direction: "up" | "down" | "flat" | "none";
  currentWeekCount: number;
  previousWeekCount: number;
}

export interface ActivityEvent {
  id: string;
  kind: "request_created" | "status_changed";
  requestId: string;
  requestNumber: string;
  customerName: string;
  serviceCategory: string;
  previousStatus?: string;
  newStatus: string;
  timestamp: string;
}

export interface DashboardInsights {
  sparklines: {
    dates: string[];
    total: number[];
    new: number[];
    inProgress: number[];
    completed: number[];
  };
  weekDeltas: {
    total: WeekDelta;
    new: WeekDelta;
    inProgress: WeekDelta;
    completed: WeekDelta;
  };
  overdueNewCount: number;
  recentActivity: ActivityEvent[];
  fetchedAt: string;
}

const RIYADH_DAY_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Riyadh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function toRiyadhDayKey(date: Date): string {
  return RIYADH_DAY_FORMATTER.format(date);
}

function buildLast14DayKeys(nowMs: number): string[] {
  const keys: string[] = [];
  for (let offset = 13; offset >= 0; offset--) {
    keys.push(toRiyadhDayKey(new Date(nowMs - offset * 86_400_000)));
  }
  return keys;
}

function computeWeekDelta(series14: number[]): WeekDelta {
  const previousWeekCount = series14.slice(0, 7).reduce((sum, n) => sum + n, 0);
  const currentWeekCount = series14.slice(7, 14).reduce((sum, n) => sum + n, 0);

  if (previousWeekCount === 0) {
    return {
      hasComparison: false,
      pct: 0,
      direction: "none",
      currentWeekCount,
      previousWeekCount,
    };
  }

  const diff = currentWeekCount - previousWeekCount;
  const pct = Math.round((Math.abs(diff) / previousWeekCount) * 100);
  const direction = diff > 0 ? "up" : diff < 0 ? "down" : "flat";

  return {
    hasComparison: true,
    pct,
    direction,
    currentWeekCount,
    previousWeekCount,
  };
}

function createEmptyInsights(nowMs: number): DashboardInsights {
  const dates = buildLast14DayKeys(nowMs);
  const emptySeries = new Array<number>(14).fill(0);
  const emptyDelta: WeekDelta = {
    hasComparison: false,
    pct: 0,
    direction: "none",
    currentWeekCount: 0,
    previousWeekCount: 0,
  };

  return {
    sparklines: {
      dates,
      total: [...emptySeries],
      new: [...emptySeries],
      inProgress: [...emptySeries],
      completed: [...emptySeries],
    },
    weekDeltas: {
      total: emptyDelta,
      new: emptyDelta,
      inProgress: emptyDelta,
      completed: emptyDelta,
    },
    overdueNewCount: 0,
    recentActivity: [],
    fetchedAt: new Date(nowMs).toISOString(),
  };
}

/**
 * Read-only analytics query for the admin dashboard (SELECT only).
 * Computes 14-day sparklines, week-over-week trends, overdue count (>24h),
 * and recent timeline events strictly from existing PostgreSQL rows.
 */
export async function getDashboardInsights(): Promise<DashboardInsights> {
  const nowMs = Date.now();
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return createEmptyInsights(nowMs);
  }

  const adminService = createAdminServiceClient();

  const [initialRequestsRes, logsRes] = await Promise.all([
    adminService
      .from("service_requests")
      .select(
        "id, request_number, customer_name, company_name, service_category, status, created_at, updated_at"
      )
      .is("archived_at", null)
      .order("created_at", { ascending: false }),
    adminService
      .from("request_status_logs")
      .select(
        "id, request_id, previous_status, new_status, changed_by_email, notes, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  let requestsRes = initialRequestsRes;
  if (requestsRes.error && isSchemaMissingError(requestsRes.error)) {
    requestsRes = await adminService
      .from("service_requests")
      .select(
        "id, request_number, customer_name, company_name, service_category, status, created_at, updated_at"
      )
      .order("created_at", { ascending: false });
  }

  if (requestsRes.error || !requestsRes.data) {
    console.error("[DashboardInsights Requests Error]:", requestsRes.error);
    return createEmptyInsights(nowMs);
  }

  const requests = requestsRes.data;
  const logs = logsRes.error || !logsRes.data ? [] : logsRes.data;

  const dayKeys = buildLast14DayKeys(nowMs);
  const dayIndex = new Map<string, number>();
  dayKeys.forEach((key, idx) => dayIndex.set(key, idx));

  const totalSeries = new Array<number>(14).fill(0);
  const newSeries = new Array<number>(14).fill(0);
  const inProgressSeries = new Array<number>(14).fill(0);
  const completedSeries = new Array<number>(14).fill(0);

  let overdueNewCount = 0;
  const requestMap = new Map<
    string,
    {
      request_number: string;
      customer_name: string;
      service_category: string;
    }
  >();

  for (const req of requests) {
    requestMap.set(req.id, {
      request_number: req.request_number,
      customer_name: req.customer_name,
      service_category: req.service_category,
    });

    const createdMs = new Date(req.created_at).getTime();
    if (!Number.isNaN(createdMs)) {
      if (req.status === "new" && nowMs - createdMs > 86_400_000) {
        overdueNewCount++;
      }

      const key = toRiyadhDayKey(new Date(createdMs));
      const idx = dayIndex.get(key);
      if (idx !== undefined) {
        totalSeries[idx]++;
        if (req.status === "new") newSeries[idx]++;
        else if (req.status === "in_progress") inProgressSeries[idx]++;
        else if (req.status === "completed") completedSeries[idx]++;
      }
    }
  }

  const events: ActivityEvent[] = [];

  for (const req of requests.slice(0, 8)) {
    events.push({
      id: `req-${req.id}`,
      kind: "request_created",
      requestId: req.id,
      requestNumber: req.request_number,
      customerName: req.customer_name,
      serviceCategory: req.service_category,
      newStatus: "new",
      timestamp: req.created_at,
    });
  }

  for (const log of logs) {
    const parent = requestMap.get(log.request_id);
    if (!parent) continue;
    events.push({
      id: `log-${log.id}`,
      kind: "status_changed",
      requestId: log.request_id,
      requestNumber: parent.request_number,
      customerName: parent.customer_name,
      serviceCategory: parent.service_category,
      previousStatus: log.previous_status,
      newStatus: log.new_status,
      timestamp: log.created_at,
    });
  }

  events.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return {
    sparklines: {
      dates: dayKeys,
      total: totalSeries,
      new: newSeries,
      inProgress: inProgressSeries,
      completed: completedSeries,
    },
    weekDeltas: {
      total: computeWeekDelta(totalSeries),
      new: computeWeekDelta(newSeries),
      inProgress: computeWeekDelta(inProgressSeries),
      completed: computeWeekDelta(completedSeries),
    },
    overdueNewCount,
    recentActivity: events.slice(0, 6),
    fetchedAt: new Date(nowMs).toISOString(),
  };
}
