"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import type { SampleQuestion } from "@/features/questions/sample";
import { SAMPLE_LABEL } from "@/config/brand";

type OptionKey = SampleQuestion["options"][number]["key"];

export function SampleQuestionMoment({
  question,
}: {
  question: SampleQuestion;
}) {
  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [stage, setStage] = useState<1 | 2 | 3>(1);

  const chosen = question.options.find((option) => option.key === selected);

  return (
    <section
      aria-labelledby="sample-heading"
      className="mx-auto w-full max-w-6xl px-5 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[0.9375rem] font-semibold text-primary">
          See it work
        </p>
        <h2
          id="sample-heading"
          className="mt-2 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem]"
        >
          Try one question now.
          <br />
          No account needed.
        </h2>
        <p className="measure mx-auto mt-4 text-[1.0625rem] text-ink-muted sm:text-[1.1875rem]">
          This is a sample item written by our team. Answer it, then scroll to
          see how review works.
        </p>
      </div>

      <div className="mt-14 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16">
        <div className="signature-sticky md:sticky md:top-24 md:self-start">
          <div className="rounded-[24px] bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[0.8125rem] font-medium text-ink-muted">
                {question.subject}
              </p>
              <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[0.6875rem] font-semibold tracking-[0.04em] text-ink-muted">
                {SAMPLE_LABEL}
              </span>
            </div>
            <p className="mt-5 text-[1.1875rem] leading-[1.55] tracking-[-0.014em] text-ink">
              {question.stem}
            </p>
            <fieldset className="mt-6">
              <legend className="sr-only">Answer options</legend>
              <div className="space-y-2.5">
                {question.options.map((option) => {
                  const isSelected = selected === option.key;
                  const showCorrectness = stage >= 2 && Boolean(selected);
                  return (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={isSelected}
                      data-result={showCorrectness && isSelected ? (option.correct ? "right" : "wrong") : undefined}
                      onClick={() => {
                        setSelected(option.key);
                        setStage(2);
                      }}
                      className={[
                        "flex min-h-12 w-full items-start gap-3 rounded-[14px] border px-4 py-3 text-left text-base transition-colors duration-200",
                        isSelected
                          ? "border-primary bg-primary-tint"
                          : "border-border bg-surface hover:border-border-strong",
                      ].join(" ")}
                    >
                      <span className="numbers mt-0.5 text-[0.8125rem] font-semibold text-ink-muted">
                        {option.key}
                      </span>
                      <span className="flex-1 text-ink">{option.text}</span>
                      {showCorrectness ? (
                        option.correct ? (
                          <Check
                            aria-label="Correct option"
                            className="mt-0.5 size-5 shrink-0 text-success"
                          />
                        ) : isSelected ? (
                          <X
                            aria-label="Your choice, not correct"
                            className="mt-0.5 size-5 shrink-0 text-error"
                          />
                        ) : null
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <p aria-live="polite" className="mt-4 text-[0.8125rem] text-ink-muted">
              {selected
                ? chosen?.correct
                  ? "Correct. The next stage explains each option."
                  : "Not correct. The next stage explains each option."
                : "Pick an option to see how review works."}
            </p>
          </div>
        </div>

        <div className="space-y-8 md:space-y-12">
          <article className="md:min-h-[15rem]">
            <p className="numbers text-[0.8125rem] font-semibold text-primary">
              01
            </p>
            <h3 className="mt-1 text-[1.375rem] font-semibold tracking-[-0.02em]">
              Answer it
            </h3>
            <p className="measure mt-2 text-ink-muted">
              Read the stem first, then the options. One tap. No timer, no
              pressure. The exam screen uses the same layout, so nothing
              surprises you later.
            </p>
            <p className="measure mt-2 text-ink-muted">
              Your answer key never reaches the browser before feedback is
              allowed. Every score is calculated on the server.
            </p>
          </article>

          <article className="md:min-h-[15rem]">
            <p className="numbers text-[0.8125rem] font-semibold text-primary">
              02
            </p>
            <h3 className="mt-1 text-[1.375rem] font-semibold tracking-[-0.02em]">
              See why each option is right or wrong
            </h3>
            {selected ? (
              <ul className="mt-3 space-y-2.5">
                {question.options.map((option) => (
                  <li
                    key={option.key}
                    className="rounded-[14px] bg-surface p-4 shadow-[var(--shadow-soft)]"
                  >
                    <p className="text-sm font-semibold text-ink">
                      {option.key}. {option.correct ? "Correct" : "Not correct"}
                    </p>
                    <p className="measure mt-1 text-sm leading-relaxed text-ink-muted">
                      {option.why}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="measure mt-2 text-ink-muted">
                Pick an option above and this stage fills in.
              </p>
            )}
          </article>

          <article className="md:min-h-[15rem]">
            <p className="numbers text-[0.8125rem] font-semibold text-primary">
              03
            </p>
            <h3 className="mt-1 text-[1.375rem] font-semibold tracking-[-0.02em]">
              Get the next revision step
            </h3>
            <p className="measure mt-2 text-ink-muted">
              {selected
                ? question.nextStep
                : "After you answer, this stage shows one task, tied to the topic."}
            </p>
            <p className="measure mt-2 text-ink-muted">
              In your account, wrong answers collect in a revision list, and the
              dashboard shows which topics need work first.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
