import { Button } from "@edutech/shared/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Page not found</h1>
      <p className="mt-3 text-muted">The page you are looking for does not exist or is no longer available.</p>
      <Button href="/courses" className="mt-8">Browse courses</Button>
    </div>
  );
}
