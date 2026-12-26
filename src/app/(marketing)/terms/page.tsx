import type { Metadata } from "next";
import { ReadingProgress } from "@/components/marketing/reading-progress";
import { Notice } from "@/components/ui/notice";
import { INDEPENDENCE_NOTICE, PRODUCT_NAME } from "@/config/brand";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <>
      <ReadingProgress />
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:py-20">
        <header className="page-band" style={{ "--band": "var(--brand-night)" } as React.CSSProperties}>
        <p className="text-[0.9375rem] font-semibold text-primary">Legal</p>
        <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem]">
          Terms of use
        </h1>
        </header>
        <div className="mt-4">
          <Notice tone="warn" title="Draft for legal review">
            These terms are a draft. They will change after counsel reviews them.
          </Notice>
        </div>

        <div className="mt-8 space-y-8 rounded-[24px] bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-9">
          <section>
            <h2 className="text-[1.375rem] tracking-[-0.02em]">
              Who may use the service
            </h2>
            <p className="measure mt-2 text-ink-muted">
              You may use {PRODUCT_NAME} if you can form a binding contract, or if
              a parent or guardian agrees on your behalf. One account per person.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Your account</h2>
            <p className="measure mt-2 text-ink-muted">
              Keep your password private. You are responsible for activity under
              your account. Tell us if you think someone else has access.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Content and licence</h2>
            <p className="measure mt-2 text-ink-muted">
              Questions, explanations and review text belong to us or our
              licensors. We grant you a personal, non-transferable licence to use
              them for study. Do not copy, resell, publish or feed them to another
              product.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">What we do not promise</h2>
            <p className="measure mt-2 text-ink-muted">
              We do not promise a score, a rank, an admission or that a question
              will appear in a real examination. Scores here are raw counts for
              learning.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Acceptable use</h2>
            <p className="measure mt-2 text-ink-muted">
              Do not attack the service, scrape content, share answer keys, run
              automated scripts, or try to obtain other users&apos; data.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Availability and changes</h2>
            <p className="measure mt-2 text-ink-muted">
              We may change or pause parts of the service while we improve it.
              Where a paid feature is affected, the refund policy applies.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Independence</h2>
            <p className="measure mt-2 text-ink-muted">{INDEPENDENCE_NOTICE}</p>
          </section>

          <p className="text-sm text-ink-muted">
            Last updated 21 December 2026. A refund policy sits on its own page.
          </p>
        </div>
      </div>
    </>
  );
}
