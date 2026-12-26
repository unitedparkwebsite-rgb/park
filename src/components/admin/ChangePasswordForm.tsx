"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
} from "lucide-react";
import { evaluatePasswordChecklist } from "@/lib/validations/admin-account";

function ChecklistRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2 text-xs">
      <span
        aria-hidden="true"
        className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 ${
          ok
            ? "bg-emerald-100 text-emerald-700"
            : "bg-slate-200/80 text-slate-400"
        }`}
      >
        <Check className="h-3 w-3" />
      </span>
      <span className={ok ? "text-emerald-800 font-medium" : "text-slate-600"}>
        {label}
      </span>
    </li>
  );
}

function PasswordInputField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  disabled,
  show,
  onToggleShow,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder: string;
  disabled: boolean;
  show: boolean;
  onToggleShow: () => void;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-[#0F2036]"
      >
        {label}
      </label>
      <div className="relative">
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
        />
        <input
          id={id}
          name={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          disabled={disabled}
          dir="ltr"
          required
          className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-white pr-10 pl-11 py-2.5 text-sm text-[#0F2036] text-left placeholder:text-slate-400 placeholder:text-right focus:border-[#244976] focus:outline-2 focus:outline-offset-0 focus:outline-[#244976]/25 disabled:bg-slate-50 disabled:text-slate-500 transition-colors"
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          className="absolute left-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#0F2036] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#244976]"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const checklist = evaluatePasswordChecklist(
    newPassword,
    confirmPassword,
    currentPassword
  );

  const isChecklistComplete =
    checklist.minLength &&
    checklist.hasLetter &&
    checklist.hasNumber &&
    checklist.matchesConfirm &&
    checklist.differsFromCurrent;

  const canSubmit =
    !submitting && currentPassword.length >= 6 && isChecklistComplete;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!canSubmit) {
      setErrorMsg("يرجى استيفاء جميع شروط كلمة المرور الجديدة قبل الحفظ.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const payload = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !payload?.success) {
        setErrorMsg(
          payload?.message || "تعذر تغيير كلمة المرور. يرجى المحاولة مرة أخرى."
        );
        return;
      }

      setSuccessMsg(payload.message || "تم تغيير كلمة المرور بنجاح.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch {
      setErrorMsg("تعذر الاتصال بالخادم. يرجى التحقق من الاتصال والمحاولة.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-md border border-[#DCE1E8] p-5 sm:p-6 shadow-xs">
      <div className="flex items-center gap-3 pb-4 border-b border-[#DCE1E8]/80 mb-5">
        <div className="h-9 w-9 rounded-full bg-[#244976]/10 flex items-center justify-center text-[#244976] shrink-0">
          <KeyRound className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#0F2036]">تغيير كلمة المرور</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            أدخل كلمة المرور الحالية ثم اختر كلمة مرور قوية جديدة لحسابك
          </p>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800"
        >
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <PasswordInputField
          id="currentPassword"
          label="كلمة المرور الحالية"
          value={currentPassword}
          onChange={setCurrentPassword}
          autoComplete="current-password"
          placeholder="أدخل كلمة المرور الحالية"
          disabled={submitting}
          show={showCurrent}
          onToggleShow={() => setShowCurrent((v) => !v)}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <PasswordInputField
            id="newPassword"
            label="كلمة المرور الجديدة"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
            placeholder="10 أحرف على الأقل"
            disabled={submitting}
            show={showNew}
            onToggleShow={() => setShowNew((v) => !v)}
          />

          <PasswordInputField
            id="confirmPassword"
            label="تأكيد كلمة المرور الجديدة"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            placeholder="أعد كتابة كلمة المرور الجديدة"
            disabled={submitting}
            show={showConfirm}
            onToggleShow={() => setShowConfirm((v) => !v)}
          />
        </div>

        {/* Live Password Requirements */}
        <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] p-4">
          <p className="text-xs font-semibold text-[#0F2036] mb-2.5">
            متطلبات كلمة المرور الجديدة
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <ChecklistRow
              ok={checklist.minLength}
              label="10 أحرف على الأقل"
            />
            <ChecklistRow
              ok={checklist.hasLetter}
              label="تحتوي على حرف واحد على الأقل"
            />
            <ChecklistRow
              ok={checklist.hasNumber}
              label="تحتوي على رقم واحد على الأقل"
            />
            <ChecklistRow
              ok={checklist.differsFromCurrent}
              label="تختلف عن كلمة المرور الحالية"
            />
            <ChecklistRow
              ok={checklist.matchesConfirm}
              label="مطابقة لتأكيد كلمة المرور"
            />
          </ul>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-1">
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#244976] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1B385C] disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                <span>جاري التحديث...</span>
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                <span>حفظ كلمة المرور الجديدة</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
