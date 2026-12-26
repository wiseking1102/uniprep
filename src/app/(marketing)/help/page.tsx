import type { Metadata } from "next";
import Link from "next/link";
import { SUPPORT_EMAIL } from "@/config/brand";

export const metadata: Metadata = { title: "Help" };

const faqs = [
  {
    question: "Do I need an account to try a question?",
    answer:
      "No. The sample on the home page works without an account. An account stores your subjects, attempts and revision list.",
  },
  {
    question: "My answers did not save. What happened?",
    answer:
      "The screen shows Saving, Saved or Offline. Offline means the answers are kept on this device and will retry. Do not clear your browser data while the indicator says Offline.",
  },
  {
    question: "Can I sit an exam on my phone?",
    answer:
      "Yes. The exam screen is built for phones first, with a question map in a bottom drawer and a fixed action bar.",
  },
  {
    question: "Why do you show raw scores, not a JAMB score?",
    answer:
      "JAMB calculates its own scores. We show correct, wrong and unanswered counts with the number of questions, so the number means something you can check.",
  },
  {
    question: "Are the questions real past questions?",
    answer:
      "Sample items in this build are original and fictional, and they are labelled SAMPLE. We do not copy other publishers' banks.",
  },
  {
    question: "Can a parent pay for the student?",
    answer:
      "A parent payment link is planned. It asks for the minimum details and sends the receipt to the parent.",
  },
  {
    question: "Do you use the JAMB logo?",
    answer:
      "No. We are independent and we do not use official marks.",
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:py-20">
      <header className="page-band" style={{ "--band": "var(--cover-wine)" } as React.CSSProperties}>
      <p className="text-[0.9375rem] font-semibold text-primary">Support</p>
      <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem]">
        Help
      </h1>
      <p className="measure mt-3 text-[1.0625rem] text-ink-muted">
        Short answers to the questions we get most.
      </p>
      </header>

      <div className="mt-8 space-y-3">
        {faqs.map((faq) => (
          <details key={faq.question} className="faq rounded-[18px] bg-surface shadow-[var(--shadow-soft)]">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {faq.question}
              <span aria-hidden="true" className="faq-sign text-2xl text-primary">+</span>
            </summary>
            <p className="measure px-6 pb-5 text-ink-muted">{faq.answer}</p>
          </details>
        ))}
      </div>

      <p className="measure mt-8 text-sm text-ink-muted">
        Still stuck? Write to{" "}
        <Link href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">
          {SUPPORT_EMAIL}
        </Link>
        . This address is a placeholder until the domain is chosen.
      </p>
    </div>
  );
}
