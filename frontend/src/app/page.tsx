import { Button, buttonClass } from "@edutech/shared/ui";
import Link from "next/link";
import { CourseCard } from "@/components/CourseCard";
import { portal } from "@/lib/portal";

export default async function HomePage() {
  const api = await portal.publicApi();
  const [featured, categories] = await Promise.all([
    api.courses.list({ featured: true, per_page: 6 }).catch(() => null),
    api.catalog.categories().catch(() => null),
  ]);

  const steps = [
    ["Choose a course", "Browse mentor-led programmes and compare batches, timings and seats."],
    ["Book your seat", `Reserve a seat in your preferred batch — it is held for you while you pay.`],
    ["Pay & start learning", "Pay securely online. Your enrollment is confirmed instantly."],
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-canvas">
        <div className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-brand-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 size-[24rem] rounded-full bg-accent-100/60 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-700">
              <span className="size-1.5 rounded-full bg-emerald-500" /> New batches open for enrollment
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Learn skills that matter, <span className="bg-gradient-to-r from-brand-600 to-violet-600 bg-clip-text text-transparent">seat by seat.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Small, mentor-led batches online and in the classroom. Book your seat in minutes and learn alongside people who are serious about growing.
            </p>
            <form action="/courses" method="get" role="search" className="mt-8 flex max-w-xl gap-2 rounded-2xl border border-line bg-white p-2 shadow-card">
              <label htmlFor="hero-search" className="sr-only">Search courses</label>
              <input
                id="hero-search"
                name="search"
                maxLength={100}
                placeholder="What do you want to learn?"
                className="h-12 flex-1 rounded-xl px-4 text-sm outline-none placeholder:text-muted/70"
              />
              <button type="submit" className={buttonClass("primary", "lg")}>Search</button>
            </form>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6">
              {[["Mentor-led", "batches"], ["Live", "doubt clearing"], ["Secure", "payments"]].map(([a, b]) => (
                <div key={a}>
                  <dt className="text-base font-bold text-ink">{a}</dt>
                  <dd className="text-sm text-muted">{b}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              {(featured?.data ?? []).slice(0, 4).map((c, i) => (
                <div key={c.id} className={i % 2 ? "translate-y-8" : ""}>
                  <CourseCard course={c} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Featured courses</h2>
            <p className="mt-1 text-muted">Hand-picked programmes with upcoming batches.</p>
          </div>
          <Button href="/courses" variant="outline">View all courses →</Button>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured?.data.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
        {!featured && <p className="mt-8 text-sm text-muted">Courses are temporarily unavailable. Please try again shortly.</p>}
      </section>

      {categories && categories.data.length > 0 && (
        <section id="categories" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Explore by category</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.data.map((cat) => (
              <Link
                key={cat.id}
                href={`/courses?category=${encodeURIComponent(cat.slug)}`}
                className="group flex items-center justify-between rounded-card border border-line bg-white p-5 shadow-card transition hover:border-brand-200 hover:shadow-lift"
              >
                <div>
                  <h3 className="font-semibold text-ink group-hover:text-brand-700">{cat.name}</h3>
                  <p className="mt-0.5 text-sm text-muted">{cat.description}</p>
                </div>
                <span className="ml-4 shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">{cat.courses_count ?? 0}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">How it works</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <div key={title} className="rounded-card border border-line bg-white p-6 shadow-card">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-600 font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 font-semibold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-violet-700 px-6 py-12 text-center sm:px-12">
          <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-white/10" />
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready to start?</h2>
          <p className="mx-auto mt-2 max-w-lg text-brand-100">Create your free account and book a seat in less than two minutes.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href="/register" variant="accent" size="lg">Create free account</Button>
            <Button href="/courses" size="lg" className="bg-white/10 text-white hover:bg-white/20">Browse courses</Button>
          </div>
        </div>
      </section>
    </>
  );
}
