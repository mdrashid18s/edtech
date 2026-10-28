import type { ListQuery } from "@edutech/shared/types";
import { EmptyState, Field, Input, Pagination, Select, buttonClass } from "@edutech/shared/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard } from "@/components/CourseCard";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Courses" };

type Search = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 100) : undefined);

/** Only known filters are forwarded to the API (which validates them again). */
function toQuery(sp: Search): ListQuery {
  const page = Number(one(sp.page));
  return {
    search: one(sp.search),
    category: one(sp.category),
    level: one(sp.level),
    mode: one(sp.mode),
    price: one(sp.price) === "free" || one(sp.price) === "paid" ? (one(sp.price) as "free" | "paid") : undefined,
    sort: one(sp.sort),
    page: Number.isInteger(page) && page > 0 ? page : undefined,
    per_page: 12,
  };
}

export default async function CoursesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const query = toQuery(sp);
  const api = await portal.publicApi();

  const [result, categories, meta] = await Promise.all([
    api.courses.list(query).catch(() => null),
    api.catalog.categories().catch(() => ({ data: [] })),
    api.catalog.meta().catch(() => null),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-ink">All courses</h1>
        <p className="mt-1 text-muted">{result ? `${result.meta.total} course${result.meta.total === 1 ? "" : "s"} available` : "Browse our catalogue"}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside>
          <form method="get" className="space-y-5 rounded-card border border-line bg-white p-5 shadow-card lg:sticky lg:top-24">
            <Field label="Search" name="search">
              <Input name="search" defaultValue={query.search} maxLength={100} placeholder="e.g. React, Python" />
            </Field>
            <Field label="Category" name="category">
              <Select name="category" defaultValue={query.category ?? ""}>
                <option value="">All categories</option>
                {categories.data.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Level" name="level">
              <Select name="level" defaultValue={query.level ?? ""}>
                <option value="">Any level</option>
                {meta?.course_levels.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
            <Field label="Mode" name="mode">
              <Select name="mode" defaultValue={query.mode ?? ""}>
                <option value="">Online & offline</option>
                {meta?.course_modes.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
            <Field label="Price" name="price">
              <Select name="price" defaultValue={query.price ?? ""}>
                <option value="">Any price</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </Select>
            </Field>
            <Field label="Sort by" name="sort">
              <Select name="sort" defaultValue={query.sort ?? ""}>
                <option value="">Newest</option>
                <option value="-students">Most popular</option>
                <option value="price">Price: low to high</option>
                <option value="-price">Price: high to low</option>
                <option value="title">Title A–Z</option>
              </Select>
            </Field>
            <div className="flex gap-2">
              <button type="submit" className={buttonClass("primary", "md", "flex-1")}>Apply</button>
              <Link href="/courses" className={buttonClass("ghost", "md")}>Reset</Link>
            </div>
          </form>
        </aside>

        <section>
          {!result ? (
            <EmptyState title="Courses are temporarily unavailable" description="Please refresh the page in a moment." />
          ) : result.data.length === 0 ? (
            <EmptyState title="No courses match your filters" description="Try a different search or clear the filters." action={<Link href="/courses" className={buttonClass("outline")}>Clear filters</Link>} />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.data.map((course) => <CourseCard key={course.id} course={course} />)}
              </div>
              <Pagination meta={result.meta} basePath="/courses" params={sp} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
