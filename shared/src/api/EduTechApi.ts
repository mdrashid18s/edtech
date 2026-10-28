import type {
  AuthSession,
  Batch,
  Booking,
  Category,
  CheckoutData,
  Course,
  CourseStatus,
  Dashboard,
  Enrollment,
  ListQuery,
  Meta,
  Order,
  Paginated,
  Resource,
  User,
} from "../types";
import { ApiClient, seg } from "./ApiClient";

/**
 * Typed endpoints, grouped one class per section. Every method is shared by
 * the frontend and the backend app; where the two need different endpoints
 * the difference is a parameter (e.g. `scope`), never a second function.
 */

export type CourseScope = "public" | "manage";

export class AuthApi {
  constructor(private readonly http: ApiClient) {}

  login(email: string, password: string) {
    return this.http.post<AuthSession>("/auth/login", { email, password });
  }

  register(input: { name: string; email: string; phone?: string | null; password: string; password_confirmation: string }) {
    return this.http.post<AuthSession>("/auth/register", input);
  }

  me() {
    return this.http.get<Resource<User>>("/auth/me");
  }

  logout() {
    return this.http.post<{ message: string }>("/auth/logout");
  }

  logoutAll() {
    return this.http.post<{ message: string }>("/auth/logout-all");
  }

  forgotPassword(email: string) {
    return this.http.post<{ message: string }>("/auth/forgot-password", { email });
  }

  resetPassword(input: { token: string; email: string; password: string; password_confirmation: string }) {
    return this.http.post<{ message: string }>("/auth/reset-password", input);
  }
}

export class CatalogApi {
  constructor(private readonly http: ApiClient) {}

  meta() {
    return this.http.get<Meta>("/meta", undefined, { revalidate: 300, tags: ["meta"] });
  }

  categories() {
    return this.http.get<Resource<Category[]>>("/categories", undefined, { revalidate: 300, tags: ["categories"] });
  }
}

export class CourseApi {
  constructor(private readonly http: ApiClient) {}

  /** public → published catalogue; manage → the signed-in teacher's courses. */
  list(query: ListQuery = {}, scope: CourseScope = "public") {
    return scope === "manage"
      ? this.http.get<Paginated<Course>>("/manage/courses", query)
      : this.http.get<Paginated<Course>>("/courses", query, { revalidate: 60, tags: ["courses"] });
  }

  /** public → by slug; manage → by id. */
  get(key: string, scope: CourseScope = "public") {
    return scope === "manage"
      ? this.http.get<Resource<Course>>(`/manage/courses/${seg(key)}`)
      : this.http.get<Resource<Course>>(`/courses/${seg(key)}`, undefined, { revalidate: 30, tags: ["courses", `course:${key}`] });
  }

  create(input: Record<string, unknown>) {
    return this.http.post<Resource<Course>>("/manage/courses", input);
  }

  update(id: string, input: Record<string, unknown>) {
    return this.http.put<Resource<Course>>(`/manage/courses/${seg(id)}`, input);
  }

  setStatus(id: string, status: CourseStatus) {
    return this.http.post<Resource<Course>>(`/manage/courses/${seg(id)}/status`, { status });
  }

  uploadThumbnail(id: string, image: File) {
    const form = new FormData();
    form.append("image", image);
    return this.http.upload<Resource<Course>>(`/manage/courses/${seg(id)}/thumbnail`, form);
  }

  remove(id: string) {
    return this.http.delete<{ message: string }>(`/manage/courses/${seg(id)}`);
  }

  batches(courseId: string) {
    return this.http.get<Resource<Batch[]>>(`/manage/courses/${seg(courseId)}/batches`);
  }

  createBatch(courseId: string, input: Record<string, unknown>) {
    return this.http.post<Resource<Batch>>(`/manage/courses/${seg(courseId)}/batches`, input);
  }

  updateBatch(batchId: string, input: Record<string, unknown>) {
    return this.http.put<Resource<Batch>>(`/manage/batches/${seg(batchId)}`, input);
  }

  removeBatch(batchId: string) {
    return this.http.delete<{ message: string }>(`/manage/batches/${seg(batchId)}`);
  }
}

/** Bookings, orders and enrollments: same endpoints for both roles (the API scopes rows to the viewer). */
export class BookingApi {
  constructor(private readonly http: ApiClient) {}

  list(query: ListQuery = {}) {
    return this.http.get<Paginated<Booking>>("/bookings", query);
  }

  get(id: string) {
    return this.http.get<Resource<Booking>>(`/bookings/${seg(id)}`);
  }

  /** Student: hold a seat; returns the order to pay. */
  book(batchId: string) {
    return this.http.post<Resource<Order>>(`/batches/${seg(batchId)}/book`);
  }

  cancel(id: string, reason?: string) {
    return this.http.post<Resource<Booking>>(`/bookings/${seg(id)}/cancel`, { reason });
  }
}

export class OrderApi {
  constructor(private readonly http: ApiClient) {}

  list(query: ListQuery = {}) {
    return this.http.get<Paginated<Order>>("/orders", query);
  }

  get(id: string) {
    return this.http.get<Resource<Order>>(`/orders/${seg(id)}`);
  }

  checkout(id: string) {
    return this.http.post<Resource<CheckoutData>>(`/orders/${seg(id)}/checkout`);
  }

  verify(id: string, input: { gateway_order_id: string; payment_id: string; signature: string }) {
    return this.http.post<Resource<Order>>(`/orders/${seg(id)}/verify`, input);
  }
}

export class EnrollmentApi {
  constructor(private readonly http: ApiClient) {}

  list(query: ListQuery = {}) {
    return this.http.get<Paginated<Enrollment>>("/enrollments", query);
  }

  update(id: string, input: { status?: "active" | "completed"; progress_percent?: number }) {
    return this.http.patch<Resource<Enrollment>>(`/manage/enrollments/${seg(id)}`, input);
  }
}

export class ProfileApi {
  constructor(private readonly http: ApiClient) {}

  get() {
    return this.http.get<Resource<User>>("/profile");
  }

  update(input: Record<string, unknown>) {
    return this.http.put<Resource<User>>("/profile", input);
  }

  changePassword(input: { current_password: string; password: string; password_confirmation: string }) {
    return this.http.put<{ message: string; token: string; expires_at: string }>("/profile/password", input);
  }

  uploadAvatar(image: File) {
    const form = new FormData();
    form.append("image", image);
    return this.http.upload<Resource<User>>("/profile/avatar", form);
  }
}

export class DashboardApi {
  constructor(private readonly http: ApiClient) {}

  /** Teacher or student summary, decided by the token's role. */
  summary<T extends Dashboard = Dashboard>() {
    return this.http.get<Resource<T>>("/dashboard");
  }

  students(query: ListQuery = {}) {
    return this.http.get<Paginated<User>>("/manage/students", query);
  }
}

/** Facade: `api.courses.list(...)`, `api.orders.get(...)`, … */
export class EduTechApi {
  readonly auth: AuthApi;
  readonly catalog: CatalogApi;
  readonly courses: CourseApi;
  readonly bookings: BookingApi;
  readonly orders: OrderApi;
  readonly enrollments: EnrollmentApi;
  readonly profile: ProfileApi;
  readonly dashboard: DashboardApi;

  constructor(readonly http: ApiClient) {
    this.auth = new AuthApi(http);
    this.catalog = new CatalogApi(http);
    this.courses = new CourseApi(http);
    this.bookings = new BookingApi(http);
    this.orders = new OrderApi(http);
    this.enrollments = new EnrollmentApi(http);
    this.profile = new ProfileApi(http);
    this.dashboard = new DashboardApi(http);
  }
}
