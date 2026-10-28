/**
 * API contract types — mirror the Laravel API Resources (apis/app/Http/Resources).
 * Both Next.js apps import these, so a change is made in one place only.
 */

export type Role = "student" | "teacher";
export type PortalName = "frontend" | "backend";

export type CourseLevel = "beginner" | "intermediate" | "advanced" | "all_levels";
export type CourseMode = "online" | "offline" | "hybrid";
export type CourseStatus = "draft" | "published" | "archived";
export type BatchStatus = "upcoming" | "ongoing" | "completed" | "cancelled";
export type BookingStatus = "held" | "confirmed" | "cancelled" | "expired";
export type OrderStatus = "pending" | "paid" | "failed" | "cancelled" | "refund_pending" | "refunded";
export type EnrollmentStatus = "active" | "completed" | "cancelled";

export interface Profile {
  headline: string | null;
  bio: string | null;
  date_of_birth: string | null;
  gender: "male" | "female" | "other" | "prefer_not_to_say" | null;
  qualification: string | null;
  address_line: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postal_code: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  status: "active" | "suspended";
  avatar_url: string | null;
  profile?: Profile;
  enrollments_count?: number;
  last_login_at: string | null;
  created_at: string;
}

export interface Teacher {
  id: string;
  name: string;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parent_id: number | null;
  courses_count?: number;
}

export interface Pricing {
  subtotal: string;
  discount: string;
  tax: string;
  total: string;
  currency: string;
}

export interface Batch {
  id: string;
  name: string;
  start_date: string;
  end_date: string | null;
  schedule: string | null;
  start_time: string | null;
  end_time: string | null;
  venue: string | null;
  total_seats: number;
  booked_seats: number;
  seats_left: number;
  is_bookable: boolean;
  status: BatchStatus;
  enrolled_count?: number;
  course?: Course;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  thumbnail_url: string | null;
  level: CourseLevel;
  mode: CourseMode;
  language: string;
  duration_hours: number;
  price: string;
  sale_price: string | null;
  effective_price: string;
  currency: string;
  pricing: Pricing;
  what_you_learn: string[];
  requirements: string[];
  is_featured: boolean;
  status: CourseStatus;
  published_at: string | null;
  category?: Category | null;
  category_id: number | null;
  teacher?: Teacher;
  batches?: Batch[];
  students_count?: number;
  batches_count?: number;
  next_batch_date?: string | null;
  revenue?: string;
  created_at: string;
  updated_at: string;
}

export interface CourseRef {
  id: string;
  title: string;
  slug: string;
  mode?: CourseMode;
  thumbnail_url?: string | null;
  teacher?: string | null;
}

export interface StudentRef {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
}

export interface Booking {
  id: string;
  reference: string;
  status: BookingStatus;
  expires_at: string | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
  course?: CourseRef;
  batch?: Batch;
  order?: { id: string; order_number: string; status: OrderStatus; total: string; currency: string } | null;
  student?: StudentRef;
}

export interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: string;
  discount: string;
  tax: string;
  total: string;
  currency: string;
  paid_at: string | null;
  created_at: string;
  course?: CourseRef;
  batch?: Batch;
  booking?: { id: string; reference: string; status: BookingStatus; expires_at: string | null };
  enrollment_id?: string | null;
  payments?: { id: string; gateway: string; status: string; method: string | null; amount: string; captured_at: string | null }[];
  student?: StudentRef;
}

export interface Enrollment {
  id: string;
  status: EnrollmentStatus;
  progress_percent: number;
  enrolled_at: string;
  completed_at: string | null;
  course?: CourseRef;
  batch?: Batch;
  student?: StudentRef;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface Resource<T> {
  data: T;
}

export interface Option<V extends string = string> {
  value: V;
  label: string;
}

export interface Meta {
  course_levels: Option<CourseLevel>[];
  course_modes: Option<CourseMode>[];
  course_statuses: Option<CourseStatus>[];
  batch_statuses: Option<BatchStatus>[];
  booking_statuses: Option<BookingStatus>[];
  order_statuses: Option<OrderStatus>[];
  enrollment_statuses: Option<EnrollmentStatus>[];
  billing: { currency: string; tax_percent: number };
  booking: { hold_minutes: number };
  payment_gateway: "razorpay" | "mock";
}

export interface AuthSession {
  user: User;
  token: string;
  expires_at: string;
}

export interface TeacherDashboard {
  role: "teacher";
  stats: {
    courses_total: number;
    courses_published: number;
    courses_draft: number;
    students: number;
    revenue_total: string;
    revenue_month: string;
    pending_bookings: number;
    seats_total: number;
    seats_booked: number;
  };
  revenue_by_month: { month: string; revenue: string; orders: number }[];
  top_courses: { id: string; title: string; slug: string; status: CourseStatus; students_count: number }[];
}

export interface StudentDashboard {
  role: "student";
  stats: {
    enrollments_active: number;
    enrollments_completed: number;
    pending_bookings: number;
    total_spent: string;
  };
  upcoming: { id: string; course: { title: string; slug: string }; batch: { name: string; start_date: string; schedule: string | null } }[];
}

export type Dashboard = TeacherDashboard | StudentDashboard;

export interface CheckoutData {
  gateway: "razorpay" | "mock";
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string | null };
  expires_at: string | null;
  mock?: { payment_id: string; signature: string };
}

/** Query string accepted by every list endpoint (apis/app/Http/Requests/ListRequest.php). */
export interface ListQuery {
  search?: string;
  status?: string;
  category?: string;
  course?: string;
  level?: string;
  mode?: string;
  price?: "free" | "paid";
  featured?: boolean;
  sort?: string;
  page?: number;
  per_page?: number;
}

/** Result of every Server Action (forms read it through useActionState). */
export interface ActionState {
  ok: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  /** Echo of submitted non-secret fields so the form can be refilled after an error. */
  values?: Record<string, string>;
}
