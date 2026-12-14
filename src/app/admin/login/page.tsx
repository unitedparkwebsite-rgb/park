import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { LoginForm } from "./LoginForm";
import { ShieldCheck, Lock } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تسجيل الدخول الإداري | مجموعة بارك المتحدة",
  description: "بوابة الإدارة المركزية والتحكم في طلبات الخدمات - مجموعة بارك المتحدة",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLoginPage() {
  // If already authenticated as an authorized admin, redirect directly to dashboard
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect("/admin/dashboard");
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#0F2036] via-[#12253E] to-[#1E385B] flex flex-col items-center justify-center p-4 py-8 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] relative overflow-hidden">
      {/* Background Architectural Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
          backgroundSize: "24px 24px",
        }}
      />

      <div className="w-full max-w-md relative z-10">
        {/* Emblem & Title */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-[#244976] border-2 border-white/20 shadow-xl mb-4 font-serif text-white font-black text-2xl tracking-wider">
            UP
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            مجموعة بارك المتحدة
          </h1>
          <p className="text-xs text-slate-300 font-mono tracking-wider uppercase mt-1">
            Central Administrative Portal
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-100/80 p-6 sm:p-8">
          <div className="flex items-center gap-2 pb-4 mb-6 border-b border-slate-100">
            <div className="p-2 rounded-lg bg-blue-50 text-[#244976]">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">تسجيل دخول المسؤولين</h2>
              <p className="text-[11px] text-slate-500">قم بإدخال بيانات الاعتماد الإدارية للمتابعة</p>
            </div>
          </div>

          <LoginForm />
        </div>

        {/* Security watermark footer */}
        <div className="mt-6 text-center flex items-center justify-center gap-1.5 text-slate-400 text-[11px]">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>نظام مشفر ومحمي بواسطة Supabase PostgreSQL RLS</span>
        </div>
      </div>
    </div>
  );
}
