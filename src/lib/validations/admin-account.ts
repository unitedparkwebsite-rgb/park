import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;

export const ChangePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(6, "يرجى إدخال كلمة المرور الحالية")
      .max(PASSWORD_MAX_LENGTH, "كلمة المرور طويلة جدًا"),
    newPassword: z
      .string()
      .min(
        PASSWORD_MIN_LENGTH,
        "كلمة المرور الجديدة يجب أن تكون 10 أحرف على الأقل"
      )
      .max(PASSWORD_MAX_LENGTH, "كلمة المرور الجديدة طويلة جدًا")
      .refine(
        (val) => /[a-zA-Z\u0600-\u06FF]/.test(val),
        "يجب أن تحتوي كلمة المرور الجديدة على حرف واحد على الأقل"
      )
      .refine(
        (val) => /\d/.test(val),
        "يجب أن تحتوي كلمة المرور الجديدة على رقم واحد على الأقل"
      )
      .refine((val) => val.trim().length > 0, "كلمة المرور غير صالحة"),
    confirmPassword: z
      .string()
      .min(1, "يرجى تأكيد كلمة المرور الجديدة")
      .max(PASSWORD_MAX_LENGTH, "كلمة المرور طويلة جدًا"),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "تأكيد كلمة المرور غير مطابق",
      });
    }
    if (data.newPassword === data.currentPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["newPassword"],
        message: "كلمة المرور الجديدة يجب أن تختلف عن كلمة المرور الحالية",
      });
    }
  });

export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;

export interface PasswordChecklist {
  minLength: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
  matchesConfirm: boolean;
  differsFromCurrent: boolean;
}

export function evaluatePasswordChecklist(
  newPassword: string,
  confirmPassword: string,
  currentPassword: string
): PasswordChecklist {
  return {
    minLength: newPassword.length >= PASSWORD_MIN_LENGTH,
    hasLetter: /[a-zA-Z\u0600-\u06FF]/.test(newPassword),
    hasNumber: /\d/.test(newPassword),
    matchesConfirm:
      newPassword.length > 0 &&
      confirmPassword.length > 0 &&
      newPassword === confirmPassword,
    differsFromCurrent:
      newPassword.length > 0 &&
      (currentPassword.length === 0 || newPassword !== currentPassword),
  };
}
