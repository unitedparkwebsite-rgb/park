/**
 * UNITED PARK GROUP — ADMINISTRATIVE NOTIFICATION DISPATCHER (Resend)
 * -----------------------------------------------------------------------------
 * Dispatches administrative intake alerts to the executive desk (default: info@park.com.sa)
 * using the Resend REST API strictly on the server.
 *
 * Security & Reliability Guarantees:
 * - Never includes sensitive customer attachments or raw PII/message contents in console logs.
 * - Never attaches customer files to notification emails (admins review them inside the
 *   authenticated dashboard via short-lived Private Storage signed URLs).
 * - Deduplicates repeated notifications at runtime + via Resend `Idempotency-Key`.
 * - Non-blocking: missing credentials or provider outages NEVER block DB request persistence.
 */

import { resolveSiteBaseUrl } from "@/lib/site-url";

export interface NotificationPayload {
  requestId?: string;
  requestNumber: string;
  customerName: string;
  companyName?: string;
  email: string;
  phone: string;
  serviceCategory: string;
  city?: string;
  message: string;
  attachmentsCount: number;
  createdAt?: string;
}

export interface NotificationDispatchResult {
  dispatched: boolean;
  provider: "resend" | "resend-deduped" | "unconfigured" | "failed";
  emailId?: string;
  httpStatus?: number;
  deduplicated?: boolean;
  notes?: string;
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_TARGET_EMAIL = "info@park.com.sa";
const DEFAULT_FROM_ADDRESS = "United Park Group <notifications@park.com.sa>";
const DISPATCH_LEDGER_TTL_MS = 24 * 60 * 60 * 1000; // 24h
const MAX_LEDGER_ENTRIES = 1000;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

const SECTOR_LABELS: Record<string, { ar: string; en: string }> = {
  "park-pumps": { ar: "بارك للمضخات", en: "Park Pumps" },
  "park-contracting": { ar: "بارك للمقاولات", en: "Park Contracting" },
  "park-real-estate": { ar: "بارك للعقار", en: "Park Real Estate" },
};

const dispatchedLedger = new Map<string, number>();
const inFlightDispatches = new Map<string, Promise<NotificationDispatchResult>>();

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeLogError(raw: unknown): string {
  const message =
    raw instanceof Error
      ? raw.message
      : typeof raw === "string"
        ? raw
        : "Unknown notification error";

  return message
    .replace(/re_[A-Za-z0-9_-]{8,}/g, "[REDACTED_KEY]")
    .replace(/Bearer\s+[^\s]+/gi, "Bearer [REDACTED]")
    .replace(/[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+/g, "[REDACTED_EMAIL]")
    .slice(0, 180);
}

function isSafeHeaderValue(value: string): boolean {
  return !/[\r\n]/.test(value);
}

function parseRecipientList(raw: string | undefined): string[] {
  const source = raw?.trim() || DEFAULT_TARGET_EMAIL;
  const valid = source
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry && isSafeHeaderValue(entry) && EMAIL_PATTERN.test(entry));

  return valid.length > 0 ? valid : [DEFAULT_TARGET_EMAIL];
}

function parseSenderAddress(raw: string | undefined): {
  from: string;
  domain: string;
} {
  const candidate = raw?.trim() || DEFAULT_FROM_ADDRESS;
  const safeCandidate = isSafeHeaderValue(candidate)
    ? candidate
    : DEFAULT_FROM_ADDRESS;

  const angleMatch = safeCandidate.match(/<([^<>]+)>/);
  const emailOnly = (angleMatch ? angleMatch[1] : safeCandidate).trim();
  if (!EMAIL_PATTERN.test(emailOnly)) {
    return { from: DEFAULT_FROM_ADDRESS, domain: "park.com.sa" };
  }

  const domain = emailOnly.split("@")[1]?.toLowerCase() || "park.com.sa";
  return { from: safeCandidate, domain };
}

function buildAdminRequestUrl(requestId?: string): string {
  const baseUrl = resolveSiteBaseUrl();
  if (requestId && UUID_PATTERN.test(requestId.trim())) {
    return `${baseUrl}/admin/requests/${requestId.trim()}`;
  }
  return `${baseUrl}/admin/requests`;
}

function formatSectorLabel(serviceCategory: string): string {
  const known = SECTOR_LABELS[serviceCategory];
  if (!known) return serviceCategory;
  return `${known.ar} (${known.en})`;
}

function formatTimestampRiyadh(createdAt?: string): string {
  const date = createdAt ? new Date(createdAt) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;

  try {
    const formatted = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(safeDate);
    return `${formatted} (Asia/Riyadh / UTC+3)`;
  } catch {
    return safeDate.toISOString();
  }
}

function pruneLedger(now: number): void {
  for (const [k, exp] of dispatchedLedger.entries()) {
    if (exp <= now) dispatchedLedger.delete(k);
  }
  while (dispatchedLedger.size > MAX_LEDGER_ENTRIES) {
    const oldest = dispatchedLedger.keys().next().value;
    if (!oldest) break;
    dispatchedLedger.delete(oldest);
  }
}

function getDedupeKey(payload: NotificationPayload): string {
  const idPart = payload.requestId?.trim();
  const refPart = payload.requestNumber.trim();
  return idPart ? `${idPart}:${refPart}` : refPart;
}

export function buildAdminNotificationEmail(payload: NotificationPayload): {
  subject: string;
  text: string;
  html: string;
  adminUrl: string;
  formattedDate: string;
  sectorLabel: string;
} {
  const sectorLabel = formatSectorLabel(payload.serviceCategory);
  const formattedDate = formatTimestampRiyadh(payload.createdAt);
  const adminUrl = buildAdminRequestUrl(payload.requestId);
  const safeAttachmentsCount = Math.max(0, Math.floor(payload.attachmentsCount || 0));

  const subject = `[United Park Group] New Service Request ${payload.requestNumber} | ${sectorLabel}`;

  const text = [
    "United Park Group — New Service Request Notification",
    "مجموعة بارك المتحدة — إشعار طلب خدمة جديد",
    "",
    `Reference Number / الرقم المرجعي: ${payload.requestNumber}`,
    `Sector / القطاع: ${sectorLabel}`,
    `Submitted At / تاريخ الطلب: ${formattedDate}`,
    `Attachments Count / عدد المرفقات: ${safeAttachmentsCount}`,
    `Admin Dashboard / لوحة الإدارة: ${adminUrl}`,
    "",
    "Security Note: Customer details and uploaded attachments are NOT included in this email.",
    "Please sign in to the Admin Dashboard to review full inquiry details and signed attachments.",
  ].join("\n");

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
  <body style="margin:0;padding:24px;background:#f4f6f9;font-family:Arial,Helvetica,sans-serif;color:#0f2036;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dce1e8;">
      <tr>
        <td style="padding:20px 24px;background:#0f2036;color:#ffffff;">
          <div style="font-size:12px;letter-spacing:1px;color:#b8c7da;">UNITED PARK GROUP · EXECUTIVE INTAKE</div>
          <h1 style="margin:6px 0 0;font-size:18px;font-weight:700;">إشعار استلام طلب خدمة جديد</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:14px;">
            <tr>
              <td style="border-bottom:1px solid #edf0f5;color:#526071;width:38%;">الرقم المرجعي</td>
              <td style="border-bottom:1px solid #edf0f5;font-family:monospace;font-weight:700;color:#244976;">${escapeHtml(payload.requestNumber)}</td>
            </tr>
            <tr>
              <td style="border-bottom:1px solid #edf0f5;color:#526071;">القطاع المطلوب</td>
              <td style="border-bottom:1px solid #edf0f5;font-weight:600;">${escapeHtml(sectorLabel)}</td>
            </tr>
            <tr>
              <td style="border-bottom:1px solid #edf0f5;color:#526071;">تاريخ الطلب</td>
              <td style="border-bottom:1px solid #edf0f5;direction:ltr;text-align:right;">${escapeHtml(formattedDate)}</td>
            </tr>
            <tr>
              <td style="border-bottom:1px solid #edf0f5;color:#526071;">عدد المرفقات</td>
              <td style="border-bottom:1px solid #edf0f5;">${safeAttachmentsCount}</td>
            </tr>
          </table>
          <div style="margin:24px 0 16px;">
            <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:12px 20px;background:#244976;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;">
              فتح الطلب في لوحة الإدارة
            </a>
          </div>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#5b6778;">
            تنبيه أمني: لأسباب الخصوصية وحماية البيانات، لا يُرفق هذا البريد ملفات العملاء أو تفاصيلهم الحساسة. يرجى مراجعة التفاصيل والمرفقات عبر لوحة الإدارة بعد تسجيل الدخول.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html, adminUrl, formattedDate, sectorLabel };
}

export async function sendAdminNotification(
  payload: NotificationPayload,
  options?: { fetchImpl?: typeof fetch }
): Promise<NotificationDispatchResult> {
  const recipients = parseRecipientList(process.env.NOTIFICATION_EMAIL);
  const { from, domain } = parseSenderAddress(
    process.env.EMAIL_FROM || process.env.NOTIFICATION_FROM_EMAIL
  );
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY?.trim();

  if (!apiKey || apiKey === "your-email-provider-api-key-optional") {
    console.info(
      `[Notifications] DRY-RUN requestNumber=${payload.requestNumber} sector=${payload.serviceCategory} provider=unconfigured reason=missing_api_key`
    );
    return {
      dispatched: false,
      provider: "unconfigured",
      notes: "EMAIL_PROVIDER_API_KEY not configured. Request persisted without live email.",
    };
  }

  const dedupeKey = getDedupeKey(payload);
  const now = Date.now();
  pruneLedger(now);

  const alreadySentUntil = dispatchedLedger.get(dedupeKey);
  if (alreadySentUntil && alreadySentUntil > now) {
    console.info(
      `[Notifications] DEDUPED requestNumber=${payload.requestNumber} sector=${payload.serviceCategory}`
    );
    return {
      dispatched: false,
      provider: "resend-deduped",
      deduplicated: true,
      notes: "Duplicate admin notification suppressed in runtime ledger.",
    };
  }

  const existingInFlight = inFlightDispatches.get(dedupeKey);
  if (existingInFlight) {
    return existingInFlight;
  }

  const runDispatch = async (): Promise<NotificationDispatchResult> => {
    const fetchFn = options?.fetchImpl ?? globalThis.fetch;
    if (typeof fetchFn !== "function") {
      console.error(
        `[Notifications] FAILED requestNumber=${payload.requestNumber} provider=resend reason=fetch_unavailable`
      );
      return {
        dispatched: false,
        provider: "failed",
        notes: "HTTP client unavailable in runtime.",
      };
    }

    if (domain.endsWith("resend.dev")) {
      console.warn(
        `[Notifications] WARN requestNumber=${payload.requestNumber} reason=sandbox_sender_domain`
      );
    }

    const emailContent = buildAdminNotificationEmail(payload);
    const idempotencyHeader = `upg-sr-${dedupeKey}`.slice(0, 256);

    try {
      const response = await fetchFn(RESEND_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyHeader,
        },
        body: JSON.stringify({
          from,
          to: recipients,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
          // Explicit security guarantee: NEVER attach sensitive customer files to emails
        }),
        signal: AbortSignal.timeout(8000),
      });

      const responseBody = (await response.json().catch(() => ({}))) as {
        id?: string;
        message?: string;
        name?: string;
      };

      if (!response.ok) {
        const safeReason = sanitizeLogError(
          responseBody?.message || responseBody?.name || `HTTP ${response.status}`
        );
        console.error(
          `[Notifications] FAILED requestNumber=${payload.requestNumber} sector=${payload.serviceCategory} provider=resend status=${response.status} error="${safeReason}"`
        );
        return {
          dispatched: false,
          provider: "failed",
          httpStatus: response.status,
          notes: safeReason,
        };
      }

      dispatchedLedger.set(dedupeKey, Date.now() + DISPATCH_LEDGER_TTL_MS);
      const emailId = typeof responseBody.id === "string" ? responseBody.id : undefined;

      console.info(
        `[Notifications] SENT requestNumber=${payload.requestNumber} sector=${payload.serviceCategory} provider=resend status=${response.status} emailId=${emailId || "unknown"}`
      );

      return {
        dispatched: true,
        provider: "resend",
        emailId,
        httpStatus: response.status,
      };
    } catch (error) {
      const safeReason = sanitizeLogError(error);
      console.error(
        `[Notifications] FAILED requestNumber=${payload.requestNumber} sector=${payload.serviceCategory} provider=resend error="${safeReason}"`
      );
      return {
        dispatched: false,
        provider: "failed",
        notes: safeReason,
      };
    }
  };

  const promise = runDispatch().finally(() => {
    inFlightDispatches.delete(dedupeKey);
  });
  inFlightDispatches.set(dedupeKey, promise);
  return promise;
}

/**
 * Exposed purely for deterministic unit/integration testing.
 */
export function __resetNotificationCacheForTests(): void {
  dispatchedLedger.clear();
  inFlightDispatches.clear();
}
