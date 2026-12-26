"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center gap-5 px-5 text-center">
      <h1 className="text-[2rem]">Something went wrong.</h1>
      <p className="text-ink-muted">Your saved answers are safe. Try again.</p>
      <Button size="lg" onClick={reset}>Try again</Button>
    </main>
  );
}
