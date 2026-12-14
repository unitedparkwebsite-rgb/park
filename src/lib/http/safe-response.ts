export interface ParsedApiResponse<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data: T | null;
  rawText: string;
  isJson: boolean;
}

/**
 * Safely parses HTTP responses that may return non-JSON bodies (such as HTTP 413 Payload Too Large
 * or upstream gateway HTML error pages) instead of throwing a JSON SyntaxError.
 */
export async function parseSafeApiResponse<T = Record<string, unknown>>(
  res: Response
): Promise<ParsedApiResponse<T>> {
  const rawText = await res.text();
  const contentType = (res.headers.get("content-type") || "").toLowerCase();

  let data: T | null = null;
  let isJson = false;

  if (rawText && (contentType.includes("application/json") || rawText.trim().startsWith("{"))) {
    try {
      data = JSON.parse(rawText) as T;
      isJson = true;
    } catch {
      isJson = false;
    }
  }

  return {
    ok: res.ok,
    status: res.status,
    data,
    rawText,
    isJson,
  };
}

export function formatNonJsonHttpError(
  status: number,
  locale: "ar" | "en"
): string {
  if (status === 413) {
    return locale === "ar"
      ? "حجم الطلب أو المرفقات يتجاوز الحد المسموح به للخادم (HTTP 413). يرجى تقليل حجم الملفات والمحاولة مجددًا."
      : "Request payload or attachment exceeds server size limits (HTTP 413). Please reduce file sizes and retry.";
  }

  if (status === 429) {
    return locale === "ar"
      ? "تم تجاوز الحد المسموح من المحاولات مؤقتًا. يرجى الانتظار قليلاً ثم المحاولة مجددًا."
      : "Too many requests in a short period. Please wait briefly and try again.";
  }

  if (status >= 500) {
    return locale === "ar"
      ? `تعذر إتمام الطلب حاليًا (خطأ خادم ${status}). يرجى المحاولة لاحقًا أو التواصل عبر info@park.com.sa.`
      : `Service is temporarily unavailable (HTTP ${status}). Please try again later or contact info@park.com.sa.`;
  }

  return locale === "ar"
    ? `استجابة غير متوقعة من الخادم (HTTP ${status}). يرجى المحاولة مجددًا.`
    : `Unexpected server response (HTTP ${status}). Please try again.`;
}
