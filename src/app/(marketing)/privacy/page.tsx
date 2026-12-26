import type { Metadata } from "next";
import { ReadingProgress } from "@/components/marketing/reading-progress";
import { Notice } from "@/components/ui/notice";
import { PRODUCT_NAME, SUPPORT_EMAIL } from "@/config/brand";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <>
      <ReadingProgress />
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:py-20">
        <header className="page-band" style={{ "--band": "var(--brand-night)" } as React.CSSProperties}>
        <p className="text-[0.9375rem] font-semibold text-primary">Legal</p>
        <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem]">
          Privacy notice
        </h1>
        </header>
        <div className="mt-4">
          <Notice tone="warn" title="Draft for legal review">
            This notice describes what this build does. It is a draft, not legal
            advice, and it will change after counsel reviews it.
          </Notice>
        </div>

        <div className="mt-8 space-y-8 rounded-[24px] bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-9">
          <section>
            <h2 className="text-[1.375rem] tracking-[-0.02em]">What we collect</h2>
            <ul className="measure mt-3 space-y-2 text-ink-muted">
              <li>Your email address and a password (stored as a hash by our auth provider).</li>
              <li>Your chosen subjects and the answers you submit in practice and mocks.</li>
              <li>Technical events needed to run an attempt: start time, answer times, submit time.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[1.375rem]">What we never ask for</h2>
            <p className="measure mt-2 text-ink-muted">
              We do not ask for your NIN, biometric data, JAMB profile code, or
              registration credentials. If a page on this site asks for them,
              leave it and tell us.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Why we collect it</h2>
            <p className="measure mt-2 text-ink-muted">
              To run your attempts, score them on the server, show your review
              and build your revision list. We do not sell personal data.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Minors</h2>
            <p className="measure mt-2 text-ink-muted">
              Many candidates are under 18. Guardian consent and the deletion
              flow need legal review before we run a public campaign. Until then
              we keep the data we collect to the minimum above.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Your choices</h2>
            <p className="measure mt-2 text-ink-muted">
              You can ask us to delete your account and its attempts. Write to{" "}
              {SUPPORT_EMAIL}. We will confirm when it is done.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Cookies</h2>
            <p className="measure mt-2 text-ink-muted">
              We set cookies to keep you signed in. We do not use session replay
              on exam, identity or payment screens.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Law</h2>
            <p className="measure mt-2 text-ink-muted">
              We aim to meet the Nigeria Data Protection Act 2023. This statement
              is part of a draft that counsel will review.
            </p>
          </section>

          <p className="text-sm text-ink-muted">
            {PRODUCT_NAME}. Last updated 21 December 2026.
          </p>
        </div>
      </div>
    </>
  );
}
