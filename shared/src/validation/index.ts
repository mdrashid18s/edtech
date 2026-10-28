import { z } from "zod";

/**
 * Input schemas shared by both apps. They mirror the Laravel FormRequests so
 * users get instant feedback; Laravel still validates everything again
 * (the server is the source of truth — client checks are never trusted).
 */

const email = z.email("Enter a valid email address.").max(191).transform((v) => v.trim().toLowerCase());

export const passwordRule = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128)
  .regex(/[a-z]/, "Add a lowercase letter.")
  .regex(/[A-Z]/, "Add an uppercase letter.")
  .regex(/[0-9]/, "Add a number.")
  .regex(/[^A-Za-z0-9]/, "Add a symbol.");

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{10,15}$/, "Enter a valid phone number (10–15 digits).")
  .or(z.literal(""))
  .transform((v) => v || null);

const confirmed = <T extends { password: string; password_confirmation: string }>(data: T) => data.password === data.password_confirmation;
const confirmMessage = { message: "Passwords do not match.", path: ["password_confirmation"] };

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password.").max(128),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name.").max(120),
    email,
    phone: phone.optional(),
    password: passwordRule,
    password_confirmation: z.string(),
  })
  .refine(confirmed, confirmMessage);

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1).max(255),
    email,
    password: passwordRule,
    password_confirmation: z.string(),
  })
  .refine(confirmed, confirmMessage);

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Enter your current password.").max(128),
    password: passwordRule,
    password_confirmation: z.string(),
  })
  .refine(confirmed, confirmMessage)
  .refine((d) => d.password !== d.current_password, { message: "Choose a password different from the current one.", path: ["password"] });

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null)
    .optional();

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: phone.optional(),
  headline: optionalText(160),
  bio: optionalText(2000),
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .or(z.literal(""))
    .transform((v) => v || null)
    .optional(),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say", ""]).transform((v) => v || null).optional(),
  qualification: optionalText(120),
  address_line: optionalText(191),
  city: optionalText(80),
  state: optionalText(80),
  country: z
    .string()
    .trim()
    .regex(/^([A-Za-z]{2})?$/, "Use a 2-letter country code (e.g. IN).")
    .transform((v) => (v ? v.toUpperCase() : null))
    .optional(),
  postal_code: optionalText(12),
});

const lines = z
  .string()
  .max(4000)
  .transform((v) =>
    v
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 20),
  );

export const courseSchema = z
  .object({
    title: z.string().trim().min(5).max(180),
    short_description: z.string().trim().min(20).max(300),
    description: z.string().trim().min(50).max(20000),
    category_id: z.coerce.number().int().positive().nullable().or(z.literal("").transform(() => null)),
    level: z.enum(["beginner", "intermediate", "advanced", "all_levels"]),
    mode: z.enum(["online", "offline", "hybrid"]),
    language: z.string().trim().min(2).max(40),
    duration_hours: z.coerce.number().int().min(0).max(5000),
    price: z.coerce.number().min(0).max(9999999),
    sale_price: z.union([z.literal("").transform(() => null), z.coerce.number().min(0)]).optional(),
    what_you_learn: lines.optional(),
    requirements: lines.optional(),
    is_featured: z.preprocess((v) => v === "on" || v === "1" || v === true, z.boolean()),
  })
  .refine((d) => d.sale_price == null || d.sale_price <= d.price, { message: "Sale price cannot exceed the price.", path: ["sale_price"] });

export const batchSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a start date."),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")).transform((v) => v || null).optional(),
    schedule: optionalText(120),
    start_time: z.string().regex(/^\d{2}:\d{2}$/).or(z.literal("")).transform((v) => v || null).optional(),
    end_time: z.string().regex(/^\d{2}:\d{2}$/).or(z.literal("")).transform((v) => v || null).optional(),
    venue: optionalText(191),
    total_seats: z.coerce.number().int().min(1).max(5000),
    status: z.enum(["upcoming", "ongoing", "completed", "cancelled"]).optional(),
  })
  .refine((d) => !d.end_date || d.end_date >= d.start_date, { message: "End date must be after the start date.", path: ["end_date"] });

/** Ids and slugs that come from URLs or hidden inputs. */
export const uuidSchema = z.uuid();
export const slugSchema = z.string().regex(/^[a-z0-9-]{1,200}$/);

/** Converts a zod error into the same shape Laravel uses for 422 errors. */
export function fieldErrors(error: z.ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    (out[key] ??= []).push(issue.message);
  }
  return out;
}

export { z };
