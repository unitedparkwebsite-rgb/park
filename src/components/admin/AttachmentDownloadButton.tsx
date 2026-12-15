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
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5 bg-[#F7F8FA]/70 border border-[#DCE1E8] rounded-md hover:border-[#244976]/40 transition-colors duration-150 motion-reduce:transition-none">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-md bg-[#EEF3F8] border border-[#DCE1E8] flex items-center justify-center text-[#244976] shrink-0">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#0F2036] truncate" title={fileName}>
              {fileName}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              {formatSize(fileSizeBytes)} · <span className="font-mono text-xs">{mimeType}</span>
            </p>
          </div>
        </div>

        <button
          onClick={handleDownload}
          disabled={loading}
          type="button"
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B385C] transition-colors duration-150 motion-reduce:transition-none shrink-0 disabled:opacity-50 cursor-pointer shadow-xs"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
              <span>جاري التحميل...</span>
            </>
          ) : (
            <>
              <Download className="h-3.5 w-3.5" />
              <span>فتح المرفق الآمن</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-75" />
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
