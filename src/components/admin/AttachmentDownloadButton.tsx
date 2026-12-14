"use client";

import { useState } from "react";
import { Download, ExternalLink, Loader2, FileText, AlertCircle } from "lucide-react";

export function AttachmentDownloadButton({
  attachmentId,
  fileName,
  fileSizeBytes,
  mimeType,
}: {
  attachmentId: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  async function handleDownload() {
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/attachments/${attachmentId}/signed-url`);
      const data = await res.json();

      if (!res.ok || !data.success || !data.signedUrl) {
        setError(data.message || "تعذر إنشاء رابط الوصول الآمن");
        setLoading(false);
        return;
      }

      // Open signed URL in a new window/tab
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
      setLoading(false);
    } catch (err) {
      console.error("Download error:", err);
      setError("حدث خطأ في الاتصال بالخادم");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-4 p-3 bg-white border border-slate-200 rounded-lg shadow-xs hover:border-[#244976]/40 transition-colors">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-[#244976] shrink-0">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate" title={fileName}>
              {fileName}
            </p>
            <p className="text-xs text-slate-500">
              {formatSize(fileSizeBytes)} · <span className="font-mono text-[11px]">{mimeType}</span>
            </p>
          </div>
        </div>

        <button
          onClick={handleDownload}
          disabled={loading}
          type="button"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#244976] text-white hover:bg-[#1B3556] transition-colors shrink-0 disabled:opacity-50 cursor-pointer shadow-xs"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>جاري التحميل...</span>
            </>
          ) : (
            <>
              <Download className="h-3.5 w-3.5" />
              <span>فتح المرفق الآمن</span>
              <ExternalLink className="h-3 w-3 opacity-70" />
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-1 text-xs text-rose-600 px-1">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
