"use client";

import { Button } from "@edutech/shared/ui";

/** Generic error screen: details stay in the server logs, never on the page. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Something went wrong</h1>
      <p className="mt-3 text-muted">Please try again. If the problem continues, come back in a few minutes.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="outline">Dashboard</Button>
      </div>
    </div>
  );
}

