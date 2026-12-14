"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Loader2, AlertCircle, Shield } from "lucide-react";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    if (!email.trim() || !password) {
      setError("يرجى إدخال البريد الإلكتروني وكلمة المرور");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "فشل تسجيل الدخول. يرجى التحقق من بياناتك.");
        setLoading(false);
        return;
      }

      // Successful login
      router.push("/admin/dashboard");
      router.refresh();
    } catch (err) {
      console.error("Login fetch error:", err);
      setError("حدث خطأ في الاتصال بالخادم. يرجى المحاولة لاحقاً.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs leading-relaxed animate-in fade-in duration-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
          البريد الإلكتروني المعتمد
        </label>
        <div className="relative">
          <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            id="admin-email"
            type="email"
            dir="ltr"
            required
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@park.com.sa"
            className="w-full min-h-[44px] text-base md:text-xs text-left rounded-lg border border-slate-300 pr-10 pl-3.5 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#244976]/30 focus:border-[#244976] bg-white font-mono"
          />
        </div>
      </div>

      <div>
        <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
          كلمة المرور
        </label>
        <div className="relative">
          <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            enterKeyHint="go"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full min-h-[44px] text-base md:text-xs rounded-lg border border-slate-300 pr-10 pl-3.5 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#244976]/30 focus:border-[#244976] bg-white"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full min-h-[44px] mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold text-white bg-[#244976] hover:bg-[#1B3556] active:bg-[#12253E] transition-[background-color] duration-150 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-white" />
            <span>جاري التحقق من الصلاحيات...</span>
          </>
        ) : (
          <>
            <Shield className="h-4 w-4" />
            <span>تسجيل الدخول الآمن</span>
          </>
        )}
      </button>

      <div className="pt-3 border-t border-slate-100 text-center">
        <p className="text-[11px] text-slate-400 leading-relaxed">
          هذه البوابة مخصصة حصرياً للمسؤولين المعتمدين في مجموعة بارك المتحدة.
          <br />
          تخضع جميع محاولات الدخول للمراقبة وسجلات التدقيق الأمنية.
        </p>
      </div>
    </form>
  );
}
