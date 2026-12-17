"use client";

import { useState, useRef } from "react";
import {
  CheckCircle2,
  AlertCircle,
  Upload,
  FileText,
  X,
  Loader2,
  Building2,
  Phone,
  Mail,
  Copy,
  Check,
} from "lucide-react";
import { COMPANY_INFO, GROUP_SECTORS } from "@/data/company";
import type { Locale } from "@/lib/i18n";
import { supabaseClient } from "@/lib/supabase/client";
import {
  formatNonJsonHttpError,
  parseSafeApiResponse,
} from "@/lib/http/safe-response";
import {
  MAX_ATTACHMENTS_COUNT,
  ServiceRequestInputSchema,
  pickLocaleMessage,
  validateAttachmentMetadata,
  type ServiceCategory,
} from "@/lib/validations/service-request";
import { verifyFileMagicBytes } from "@/lib/validations/file-magic";
import {
  toTelHref,
  type SiteContactContent,
} from "@/lib/validations/site-content";

const FALLBACK_FORM_CONTACT: SiteContactContent = {
  unifiedPhone: COMPANY_INFO.unifiedPhone,
  phone: COMPANY_INFO.phone,
  fax: COMPANY_INFO.fax,
  email: COMPANY_INFO.email,
  website: COMPANY_INFO.website,
  addressAr: COMPANY_INFO.addressAr,
  addressEn: COMPANY_INFO.addressEn,
  riyadhAddressAr: COMPANY_INFO.riyadhAddressAr,
  riyadhAddressEn: COMPANY_INFO.riyadhAddressEn,
  workshopsAr: COMPANY_INFO.workshopsAr,
  workshopsEn: COMPANY_INFO.workshopsEn,
};

interface FormErrors {
  customerName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  city?: string;
  serviceCategory?: string;
  message?: string;
  consent?: string;
  attachments?: string;
  general?: string;
}

interface SubmittedData {
  requestNumber: string;
  customerName: string;
  serviceCategory: string;
  createdAt: string;
  attachmentsCount?: number;
}

function localizeServerErrors(
  rawErrors: FormErrors,
  locale: Locale
): FormErrors {
  const out: FormErrors = {};
  for (const [key, val] of Object.entries(rawErrors)) {
    if (typeof val === "string") {
      out[key as keyof FormErrors] = pickLocaleMessage(val, locale);
    }
  }
  return out;
}

export function ServiceRequestForm({
  locale,
  contact = FALLBACK_FORM_CONTACT,
}: {
  locale: Locale;
  contact?: SiteContactContent;
}) {
  const isRtl = locale === "ar";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`
  );

  // Form State
  const [sector, setSector] = useState<ServiceCategory>("park-pumps");
  const [customerName, setCustomerName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  // Attachments State
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  // Submission Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedData, setSubmittedData] = useState<SubmittedData | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Handle File Selection (strict ext + MIME pairing + client-side Magic Bytes pre-check)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) return;

    const newErrors: FormErrors = { ...errors };
    delete newErrors.attachments;

    const combined = [...selectedFiles, ...files];
    if (combined.length > MAX_ATTACHMENTS_COUNT) {
      newErrors.attachments = isRtl
        ? `الحد الأقصى للمرفقات هو ${MAX_ATTACHMENTS_COUNT} ملفات فقط`
        : `Maximum ${MAX_ATTACHMENTS_COUNT} files allowed`;
      setErrors(newErrors);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    for (const f of files) {
      const check = validateAttachmentMetadata({
        name: f.name,
        type: f.type,
        size: f.size,
      });
      if (!check.valid) {
        newErrors.attachments = pickLocaleMessage(check.message, locale);
        setErrors(newErrors);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      const headerBytes = new Uint8Array(await f.slice(0, 8).arrayBuffer());
      const sigCheck = verifyFileMagicBytes({
        bytes: headerBytes,
        fileName: f.name,
        mimeType: check.mime,
      });
      if (!sigCheck.ok) {
        newErrors.attachments = pickLocaleMessage(sigCheck.reason, locale);
        setErrors(newErrors);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
    }

    setSelectedFiles(combined.slice(0, MAX_ATTACHMENTS_COUNT));
    setErrors(newErrors);

    // Reset input so user can pick again if needed
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Client-Side Pre-validation (reuses shared Zod schema for 100% server parity)
  const validateClient = (): boolean => {
    const parsed = ServiceRequestInputSchema.safeParse({
      customerName,
      companyName,
      email,
      phone,
      serviceCategory: sector,
      city,
      message,
      consent,
    });

    if (parsed.success) {
      setErrors({});
      return true;
    }

    const errs: FormErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]?.toString() as keyof FormErrors | undefined;
      if (field && !errs[field]) {
        errs[field] = pickLocaleMessage(issue.message, locale);
      }
    }

    setErrors(errs);
    return false;
  };

  // Handle Submission via Direct Signed Upload + Idempotent JSON Intake
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) {
      return;
    }

    if (!validateClient()) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    try {
      let requestId: string | undefined;
      let uploadSessionToken: string | undefined;
      const uploadedAttachments: Array<{
        id: string;
        storagePath: string;
        originalFileName: string;
        fileSizeBytes: number;
        mimeType: string;
      }> = [];

      // Step 1: If attachments exist, request Signed Upload URLs and upload directly to private bucket
      if (selectedFiles.length > 0) {
        const intentRes = await fetch("/api/service-requests/upload-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            files: selectedFiles.map((f) => ({
              name: f.name,
              type: f.type,
              size: f.size,
            })),
            hp_field: honeypot || undefined,
          }),
        });

        const parsedIntent = await parseSafeApiResponse<{
          success?: boolean;
          message?: string;
          errors?: FormErrors;
          requestId?: string;
          uploadSessionToken?: string;
          uploads?: Array<{
            id: string;
            storagePath: string;
            signedUrl: string;
            token: string;
            originalFileName: string;
            fileSizeBytes: number;
            mimeType: string;
          }>;
        }>(intentRes);

        if (!parsedIntent.ok || !parsedIntent.data?.success) {
          if (parsedIntent.data?.errors) {
            setErrors(localizeServerErrors(parsedIntent.data.errors, locale));
          } else {
            setErrors({
              attachments: parsedIntent.isJson
                ? pickLocaleMessage(
                    parsedIntent.data?.message || "",
                    locale
                  ) ||
                  (isRtl
                    ? "تعذر تهيئة رفع المرفقات حاليًا. يرجى المحاولة مجددًا."
                    : "Unable to prepare attachment upload. Please try again.")
                : formatNonJsonHttpError(parsedIntent.status, locale),
            });
          }
          return;
        }

        requestId = parsedIntent.data.requestId;
        uploadSessionToken = parsedIntent.data.uploadSessionToken;
        const uploads = parsedIntent.data.uploads || [];

        if (uploadSessionToken && requestId && uploads.length === selectedFiles.length) {
          const completedPaths: string[] = [];
          for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            const slot = uploads[i];

            const { error: storageErr } = await supabaseClient.storage
              .from("request-attachments")
              .uploadToSignedUrl(slot.storagePath, slot.token, file, {
                contentType: slot.mimeType,
              });

            if (storageErr) {
              // Roll back any previously uploaded sibling files in this session
              if (completedPaths.length > 0) {
                void fetch("/api/service-requests/upload-intent", {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    requestId,
                    uploadSessionToken,
                    storagePaths: completedPaths,
                  }),
                }).catch(() => {});
              }

              setErrors({
                attachments: isRtl
                  ? `فشل رفع الملف (${file.name}). لم يتم تسجيل الطلب؛ يرجى التحقق من الملف وإعادة المحاولة.`
                  : `Failed to upload file (${file.name}). Your request was not submitted; please retry.`,
              });
              return;
            }

            completedPaths.push(slot.storagePath);
            uploadedAttachments.push({
              id: slot.id,
              storagePath: slot.storagePath,
              originalFileName: slot.originalFileName,
              fileSizeBytes: slot.fileSizeBytes,
              mimeType: slot.mimeType,
            });
          }
        }
      }

      // Step 2: Finalize Service Request via compact JSON payload (immune to Vercel 4.5MB body cap)
      const res = await fetch("/api/service-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          companyName: companyName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          serviceCategory: sector,
          city: city.trim(),
          message: message.trim(),
          consent: true,
          hp_field: honeypot || undefined,
          idempotencyKey: idempotencyKeyRef.current,
          requestId,
          uploadSessionToken,
          uploadedAttachments:
            uploadedAttachments.length > 0 ? uploadedAttachments : undefined,
        }),
      });

      const parsedRes = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
        errors?: FormErrors;
        requestNumber?: string;
        customerName?: string;
        serviceCategory?: string;
        createdAt?: string;
        attachmentsCount?: number;
      }>(res);

      if (!parsedRes.ok || !parsedRes.data?.success) {
        if (parsedRes.data?.errors) {
          setErrors(localizeServerErrors(parsedRes.data.errors, locale));
        } else {
          setErrors({
            general: parsedRes.isJson
              ? pickLocaleMessage(parsedRes.data?.message || "", locale) ||
                (isRtl
                  ? "تعذر إرسال الطلب حاليًا. يرجى المحاولة لاحقًا أو التواصل عبر info@park.com.sa"
                  : "Unable to submit request. Please try again or contact info@park.com.sa")
              : formatNonJsonHttpError(parsedRes.status, locale),
          });
        }
        return;
      }

      // Success
      setSubmittedData({
        requestNumber: parsedRes.data.requestNumber || "",
        customerName: parsedRes.data.customerName || customerName,
        serviceCategory: parsedRes.data.serviceCategory || sector,
        createdAt: parsedRes.data.createdAt || new Date().toISOString(),
        attachmentsCount:
          parsedRes.data.attachmentsCount ?? uploadedAttachments.length,
      });
    } catch (networkError) {
      console.error("Submission error:", networkError);
      setErrors({
        general: isRtl
          ? "حدث خطأ في الاتصال بالخادم. يرجى التأكد من اتصال الإنترنت أو التواصل المباشر مع الدعم الفني."
          : "Network connection error. Please check your connection or contact engineering support directly.",
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    if (submittedData?.requestNumber) {
      navigator.clipboard.writeText(submittedData.requestNumber);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    }
  };

  const resetForm = () => {
    idempotencyKeyRef.current =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setSubmittedData(null);
    setCustomerName("");
    setCompanyName("");
    setEmail("");
    setPhone("");
    setCity("");
    setMessage("");
    setSelectedFiles([]);
    setConsent(false);
    setErrors({});
  };

  // SUCCESS CONFIRMATION RECEIPT CARD
  if (submittedData) {
    return (
      <div className="border border-[#244976]/40 bg-white p-7 sm:p-12 shadow-[0_16px_40px_rgba(15,32,54,0.06)]">
        <div className="flex items-center gap-3 text-[#244976]">
          <div className="flex h-12 w-12 items-center justify-center bg-[#EEF3F8]">
            <CheckCircle2 className="h-7 w-7 text-[#244976]" />
          </div>
          <div>
            <span className="font-mono-tech text-xs font-semibold tracking-wider text-[#244976]">
              {isRtl ? "تأكيد استلام الطلب" : "OFFICIAL INTAKE RECEIPT"}
            </span>
            <h3 className="mt-0.5 text-2xl font-semibold text-[#0F2036] sm:text-3xl">
              {isRtl
                ? "تم استلام طلبك بنجاح"
                : "Your request has been received successfully."}
            </h3>
          </div>
        </div>

        {/* Corporate Confirmation Notice */}
        <div className="mt-6 border-s-2 border-[#244976] bg-[#F7F8FA] p-5 text-sm leading-relaxed text-[#465466]">
          <p className="font-medium text-[#0F2036]">
            {isRtl
              ? "شكرًا لتواصلك مع مجموعة بارك المتحدة"
              : "Thank you for contacting United Park Group."}
          </p>
          <p className="mt-1.5">
            {isRtl
              ? "تم تسجيل طلبك وسيقوم الفريق المختص بمراجعته والتواصل معك"
              : "Your request has been registered and our team will review it and contact you."}
          </p>
        </div>

        {/* Official Reference Block */}
        <div className="mt-6 border border-[#DCE1E8] bg-[#FBFBFC] p-6">
          <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#767E80]">
            {isRtl ? "رقم الطلب المرجعي" : "Request Reference"}
          </p>
          <div className="mt-2 flex items-center justify-between gap-4">
            <span className="font-mono-tech text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
              {submittedData.requestNumber}
            </span>
            <button
              type="button"
              onClick={copyToClipboard}
              className="inline-flex items-center gap-2 border border-[#DCE1E8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#244976] transition-colors hover:border-[#244976]"
            >
              {copiedRef ? (
                <>
                  <Check className="h-3.5 w-3.5 text-green-600" />
                  <span className="text-green-600">
                    {isRtl ? "تم النسخ" : "Copied"}
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{isRtl ? "نسخ الرقم" : "Copy"}</span>
                </>
              )}
            </button>
          </div>
          <p className="mt-2 text-xs text-[#767E80]">
            {isRtl
              ? "يرجى الاحتفاظ بهذا الرقم لاستخدامه عند الاستفسار عن حالة الطلب عبر الهاتف أو البريد الإلكتروني."
              : "Please retain this reference code for future communications with our engineering team."}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE1E8] pt-6">
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex h-10 items-center border border-[#244976] px-5 text-xs font-semibold text-[#244976] transition-colors hover:bg-[#244976] hover:text-white"
          >
            {isRtl ? "تقديم طلب خدمة إضافي" : "Submit Another Service Request"}
          </button>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono-tech text-[#465466]">
            <a
              href={`tel:${toTelHref(contact.unifiedPhone)}`}
              className="inline-flex items-center gap-1.5 font-semibold text-[#0F2036] hover:text-[#244976]"
            >
              <span className="font-sans font-medium text-[#767E80]">
                {isRtl ? "الرقم الموحد:" : "Unified:"}
              </span>
              <bdi dir="ltr" className="[direction:ltr] [unicode-bidi:isolate]">
                {contact.unifiedPhone}
              </bdi>
            </a>
            <span className="text-[#B4B8BB]">|</span>
            <a
              href={`tel:${toTelHref(contact.phone)}`}
              dir="ltr"
              className="hover:text-[#244976] [direction:ltr] [unicode-bidi:isolate]"
            >
              <bdi dir="ltr">{contact.phone}</bdi>
            </a>
            <span className="text-[#B4B8BB]">|</span>
            <a href={`mailto:${contact.email}`} className="hover:text-[#244976]">
              {contact.email}
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border border-[#DCE1E8] bg-white p-6 sm:p-10 shadow-[0_4px_20px_rgba(15,32,54,0.03)]"
    >
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          name="hp_field"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* General Error Banner */}
      {errors.general && (
        <div className="mb-6 flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <p>{errors.general}</p>
        </div>
      )}

      {/* Sector Selection */}
      <div>
        <label className="block font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#244976]">
          {isRtl ? "القطاع الهندسي المطلوب *" : "TARGET BUSINESS SECTOR *"}
        </label>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {GROUP_SECTORS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                setSector(sec.id as ServiceCategory);
                if (errors.serviceCategory) {
                  const updated = { ...errors };
                  delete updated.serviceCategory;
                  setErrors(updated);
                }
              }}
              className={`border p-4 text-start transition-all ${
                sector === sec.id
                  ? "border-[#244976] bg-[#EEF3F8] shadow-xs"
                  : "border-[#DCE1E8] bg-white hover:border-[#767E80]"
              }`}
            >
              <span className="font-mono-tech text-[12px] sm:text-[11px] font-semibold text-[#767E80]">
                {sec.code}
              </span>
              <p className="mt-1 text-sm font-semibold text-[#0F2036]">
                {isRtl ? sec.nameAr : sec.nameEn}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Input Fields Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Customer Name */}
        <div>
          <label className="block text-xs font-semibold text-[#0F2036]">
            {isRtl ? "الاسم الكامل / مسؤول التواصل *" : "Full Name / Contact Person *"}
          </label>
          <input
            type="text"
            required
            autoComplete="name"
            value={customerName}
            onChange={(e) => {
              setCustomerName(e.target.value);
              if (errors.customerName) {
                const u = { ...errors };
                delete u.customerName;
                setErrors(u);
              }
            }}
            placeholder={isRtl ? "مثال: م. أحمد الغامدي" : "e.g. Eng. Ahmed Al-Ghamdi"}
            className={`mt-2 h-11 w-full border bg-[#F7F8FA] px-3.5 text-base text-[#0F2036] transition-colors focus:bg-white focus:outline-none sm:text-sm ${
              errors.customerName
                ? "border-red-400 focus:border-red-500"
                : "border-[#DCE1E8] focus:border-[#244976]"
            }`}
          />
          {errors.customerName && (
            <p className="mt-1.5 text-xs text-red-600">{errors.customerName}</p>
          )}
        </div>

        {/* Company Name (Optional) */}
        <div>
          <label className="block text-xs font-semibold text-[#0F2036]">
            {isRtl ? "اسم الشركة / الجهة (اختياري)" : "Company / Organization Name (Optional)"}
          </label>
          <input
            type="text"
            autoComplete="organization"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder={isRtl ? "اسم المنشأة أو المؤسسة" : "Organization name"}
            className="mt-2 h-11 w-full border border-[#DCE1E8] bg-[#F7F8FA] px-3.5 text-base text-[#0F2036] transition-colors focus:border-[#244976] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        {/* Email Address */}
        <div>
          <label className="block text-xs font-semibold text-[#0F2036]">
            {isRtl ? "البريد الإلكتروني الرسمي *" : "Official Email Address *"}
          </label>
          <input
            type="email"
            required
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                const u = { ...errors };
                delete u.email;
                setErrors(u);
              }
            }}
            placeholder="name@company.com"
            className={`mt-2 h-11 w-full border bg-[#F7F8FA] px-3.5 text-base text-[#0F2036] transition-colors focus:bg-white focus:outline-none sm:text-sm ${
              errors.email
                ? "border-red-400 focus:border-red-500"
                : "border-[#DCE1E8] focus:border-[#244976]"
            }`}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label className="flex items-center justify-between text-xs font-semibold text-[#0F2036]">
            <span>{isRtl ? "رقم الجوال / الهاتف *" : "Phone Number *"}</span>
            <span
              className="font-mono-tech text-[12px] sm:text-[11px] font-normal text-[#767E80] [direction:ltr] [unicode-bidi:isolate]"
              dir="ltr"
            >
              <bdi>+966 5X XXX XXXX</bdi>
            </span>
          </label>
          <input
            type="tel"
            dir="ltr"
            required
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) {
                const u = { ...errors };
                delete u.phone;
                setErrors(u);
              }
            }}
            placeholder="‎+966 5X XXX XXXX"
            className={`mt-2 h-11 w-full border bg-[#F7F8FA] px-3.5 text-left font-mono-tech text-base text-[#0F2036] transition-colors focus:bg-white focus:outline-none sm:text-sm [direction:ltr] [unicode-bidi:isolate] ${
              errors.phone
                ? "border-red-400 focus:border-red-500"
                : "border-[#DCE1E8] focus:border-[#244976]"
            }`}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>
          )}
        </div>

        {/* City / Location */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#0F2036]">
            {isRtl ? "المدينة وموقع المشروع *" : "City & Project Location *"}
          </label>
          <input
            type="text"
            required
            enterKeyHint="done"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              if (errors.city) {
                const u = { ...errors };
                delete u.city;
                setErrors(u);
              }
            }}
            placeholder={isRtl ? "مثال: جدة، الرياض، مكة المكرمة، ينبع..." : "e.g. Jeddah, Riyadh, Makkah, Yanbu..."}
            className={`mt-2 h-11 w-full border bg-[#F7F8FA] px-3.5 text-base text-[#0F2036] transition-colors focus:bg-white focus:outline-none sm:text-sm ${
              errors.city
                ? "border-red-400 focus:border-red-500"
                : "border-[#DCE1E8] focus:border-[#244976]"
            }`}
          />
          {errors.city && (
            <p className="mt-1.5 text-xs text-red-600">{errors.city}</p>
          )}
        </div>
      </div>

      {/* Scope / Message */}
      <div className="mt-5">
        <label className="block text-xs font-semibold text-[#0F2036]">
          {isRtl
            ? "نطاق الطلب والمواصفات الفنية المطلوبة *"
            : "Project Scope & Technical Specifications *"}
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) {
              const u = { ...errors };
              delete u.message;
              setErrors(u);
            }
          }}
          placeholder={
            isRtl
              ? "يرجى كتابة تفاصيل متطلبات الأنظمة، الكميات التقريبية، ونوع المنشأة (مستشفى، مبنى تجاري، مجمع سكني، مشروع صناعي)..."
              : "Describe your system requirements, approximate quantities, and facility type..."
          }
          className={`mt-2 w-full border bg-[#F7F8FA] p-3.5 text-base text-[#0F2036] transition-colors focus:bg-white focus:outline-none sm:text-sm ${
            errors.message
              ? "border-red-400 focus:border-red-500"
              : "border-[#DCE1E8] focus:border-[#244976]"
          }`}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-600">{errors.message}</p>
        )}
      </div>

      {/* Attachments Section */}
      <div className="mt-6 border-t border-[#DCE1E8] pt-6">
        <label className="block text-xs font-semibold text-[#0F2036]">
          {isRtl
            ? "مرفقات المخططات أو جداول الكميات (اختياري)"
            : "Drawings or BOQ Attachments (Optional)"}
        </label>
        <p className="mt-1 text-xs text-[#767E80]">
          {isRtl
            ? "الحد الأقصى: 3 ملفات، 10 ميجابايت للملف الواحد. الصيغ المقبولة: PDF, JPG, PNG"
            : "Maximum 3 files, 10MB each. Accepted: PDF, JPG, PNG"}
        </p>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* File picker button & file list */}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {selectedFiles.length < MAX_ATTACHMENTS_COUNT && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 border border-dashed border-[#244976] bg-[#F7F8FA] px-4 py-2.5 text-xs font-semibold text-[#244976] transition-colors hover:bg-white"
            >
              <Upload className="h-4 w-4" />
              <span>
                {isRtl ? "إضافة ملف مرفق" : "Attach Engineering File"}
              </span>
            </button>
          )}

          {selectedFiles.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="inline-flex items-center gap-2 border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-1.5 text-xs text-[#0F2036]"
            >
              <FileText className="h-3.5 w-3.5 text-[#244976]" />
              <span className="max-w-[140px] truncate sm:max-w-[200px]">
                {file.name}
              </span>
              <span className="font-mono-tech text-[12px] sm:text-[10px] text-[#767E80]">
                ({(file.size / (1024 * 1024)).toFixed(1)}MB)
              </span>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="inline-flex h-9 w-9 -me-1.5 items-center justify-center text-[#767E80] hover:text-red-600"
                aria-label="Remove file"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {errors.attachments && (
          <p className="mt-2 text-xs text-red-600">{errors.attachments}</p>
        )}
      </div>

      {/* Consent Checkbox */}
      <div className="mt-6 border-t border-[#DCE1E8] pt-5">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (errors.consent) {
                const u = { ...errors };
                delete u.consent;
                setErrors(u);
              }
            }}
            className="mt-0.5 h-4 w-4 rounded-none border-[#DCE1E8] text-[#244976] focus:ring-[#244976]"
          />
          <span className="text-xs leading-relaxed text-[#465466]">
            {isRtl
              ? "أوافق على قيام مجموعة بارك المتحدة بمعالجة البيانات والمرفقات المدخلة لغرض دراسة الطلب والتواصل الفني وإعداد عروض الأسعار."
              : "I consent to United Park Group processing the provided details and attachments to evaluate this inquiry and prepare technical proposals."}
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1.5 text-xs text-red-600">{errors.consent}</p>
        )}
      </div>

      {/* Submit Action */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#244976] px-8 text-sm font-semibold text-white transition-all hover:bg-[#1B385C] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:min-h-0 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>
                {isRtl ? "جارٍ تسجيل وحفظ الطلب..." : "Registering Request..."}
              </span>
            </>
          ) : (
            <span>{isRtl ? "إرسال طلب الخدمة رسميًا" : "Submit Service Request"}</span>
          )}
        </button>

        <span className="font-mono-tech text-xs text-[#767E80]">
          {isRtl
            ? "نظام استقبال معتمد ومشفّر بنسبة 100%"
            : "Encrypted & Direct Engineering Intake Desk"}
        </span>
      </div>
    </form>
  );
}
