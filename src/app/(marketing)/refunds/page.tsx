import type { Metadata } from "next";
import { ReadingProgress } from "@/components/marketing/reading-progress";
import { Notice } from "@/components/ui/notice";
import { SUPPORT_EMAIL } from "@/config/brand";

export const metadata: Metadata = { title: "Refunds" };

export default function RefundsPage() {
  return (
    <>
      <ReadingProgress />
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:py-20">
        <header className="page-band" style={{ "--band": "var(--brand-night)" } as React.CSSProperties}>
        <p className="text-[0.9375rem] font-semibold text-primary">Legal</p>
        <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem]">
          Refund policy
        </h1>
        </header>
        <div className="mt-4">
          <Notice tone="warn" title="Payments are off in this build">
            This page describes the plan. No payments can be made yet.
          </Notice>
        </div>

        <div className="mt-8 space-y-8 rounded-[24px] bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-9">
          <section>
            <h2 className="text-[1.375rem] tracking-[-0.02em]">
              If a payment is taken twice
            </h2>
            <p className="measure mt-2 text-ink-muted">
              We refund the duplicate in full. Send us the reference and the date
              from the receipt.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">If the service fails you</h2>
            <p className="measure mt-2 text-ink-muted">
              If a paid feature does not work and we cannot fix it for you, we
              refund the part you paid for that season.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">Change of mind</h2>
            <p className="measure mt-2 text-ink-muted">
              A short window is planned, measured from the day the pass starts.
              The exact number of days will be published with the price, before
              payment.
            </p>
          </section>

          <section>
            <h2 className="text-[1.375rem]">How to ask</h2>
            <p className="measure mt-2 text-ink-muted">
              Write to {SUPPORT_EMAIL} with the payment reference, the email on
              the account, and what went wrong. We answer with a decision and the
              reason.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
