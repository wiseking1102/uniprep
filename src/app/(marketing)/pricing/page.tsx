import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { INDEPENDENCE_NOTICE } from "@/config/brand";
import { FLAGS } from "@/config/flags";

export const metadata: Metadata = { title: "Pricing" };

export default function PricingPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:py-20">
      <header className="page-band" style={{ "--band": "var(--cover-teal)" } as React.CSSProperties}>
      <p className="text-[0.9375rem] font-semibold text-primary">Pricing</p>
      <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem]">
        Simple and honest
      </h1>
      <p className="measure mt-3 text-[1.0625rem] text-ink-muted">
        Practice samples are free. A one-time season pass is planned for the
        full question bank, mocks and review tools.
      </p>
      </header>

      <div className="mt-8 rounded-[24px] bg-surface p-7 shadow-[var(--shadow-soft)] sm:p-9">
        <h2 className="text-[1.5rem] tracking-[-0.025em]">Season pass</h2>
        <p className="numbers mt-3 text-[2.25rem] font-semibold leading-none tracking-[-0.03em] text-ink">
          Price not set
        </p>
        <p className="measure mt-3 text-ink-muted">
          We have not published a price yet. When we do, it will show here and
          on the payment screen before you pay. No card details are collected on
          this page.
        </p>
        <ul className="measure mt-4 space-y-2 text-sm text-ink-muted">
          <li>One payment for the season, not a monthly subscription.</li>
          <li>Receipt by email, and a refund path you can read first.</li>
          <li>A parent can pay from their own link, without the student&apos;s full details.</li>
        </ul>
        <div className="mt-6">
          <ButtonLink href="/sign-up">Create a free account</ButtonLink>
        </div>
      </div>

      <div className="mt-6">
        <Notice tone="warn" title="Payments are not live">
          {FLAGS.payments
            ? "Checkout is enabled."
            : "Card payments are switched off in this build. No money can be taken."}
        </Notice>
      </div>

      <p className="measure mt-8 text-sm text-ink-muted">
        {INDEPENDENCE_NOTICE}
      </p>
    </div>
  );
}
