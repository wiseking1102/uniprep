import { Flag } from "lucide-react";

/**
 * A real, styled preview of the exam screen built from markup, not an image.
 * It uses the same palette and question layout as the live exam screen.
 */
export function ExamPreview() {
  return (
    <div
      aria-label="Preview of the StudyFlect exam screen"
      role="img"
      className="mx-auto mt-14 w-full max-w-4xl overflow-hidden rounded-[24px] bg-surface text-left shadow-[var(--shadow-overlay)] ring-1 ring-black/[0.06]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] bg-surface-muted/70 px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-surface px-3 py-1 text-[0.6875rem] font-medium text-ink-muted shadow-[var(--shadow-soft)]">
            English
          </span>
          <span className="rounded-full bg-surface px-3 py-1 text-[0.6875rem] font-medium text-ink-muted">
            Mathematics
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-[0.6875rem] text-ink-muted sm:inline">
            Saved
          </span>
          <span className="numbers rounded-full bg-inverse-surface px-3 py-1 text-[0.75rem] font-semibold text-inverse-ink">
            01:42:09
          </span>
        </div>
      </div>

      <div className="grid gap-0 sm:grid-cols-[minmax(0,1fr)_11rem]">
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="numbers text-[0.75rem] text-ink-muted">
              Question 14 of 60
            </p>
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[0.625rem] font-semibold tracking-[0.04em] text-ink-muted">
              SAMPLE
            </span>
          </div>
          <p className="mt-3 text-[0.9375rem] leading-[1.5] text-ink sm:text-base">
            Choose the option that best completes the sentence: The list of
            items to be bought ___ on the desk.
          </p>
          <div className="mt-4 space-y-2">
            {[
              { key: "A", text: "are", state: "idle" },
              { key: "B", text: "is", state: "selected" },
              { key: "C", text: "were", state: "idle" },
              { key: "D", text: "have been", state: "idle" },
            ].map((option) => (
              <div
                key={option.key}
                className={[
                  "flex items-center gap-3 rounded-[12px] border px-3.5 py-2.5 text-[0.875rem]",
                  option.state === "selected"
                    ? "border-primary bg-primary-tint text-ink"
                    : "border-border bg-surface text-ink",
                ].join(" ")}
              >
                <span className="numbers text-[0.75rem] font-semibold text-ink-muted">
                  {option.key}
                </span>
                {option.text}
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-2">
            <span className="rounded-full bg-surface-muted px-4 py-2 text-[0.75rem] font-medium text-ink">
              Previous
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-4 py-2 text-[0.75rem] font-medium text-ink">
              <Flag aria-hidden="true" className="size-3" />
              Flag
            </span>
            <span className="rounded-full bg-primary px-4 py-2 text-[0.75rem] font-medium text-white">
              Next
            </span>
          </div>
        </div>

        <div className="border-t border-black/[0.06] bg-surface-muted/50 p-5 sm:border-l sm:border-t-0">
          <p className="text-[0.75rem] font-semibold text-ink">Question map</p>
          <div className="mt-3 grid grid-cols-5 gap-1.5">
            {Array.from({ length: 20 }).map((_, index) => {
              const number = index + 1;
              const current = number === 14;
              const answered = number < 14 && number !== 7;
              const flagged = number === 7;
              return (
                <span
                  key={number}
                  className={[
                    "numbers relative flex aspect-square items-center justify-center rounded-[8px] border text-[0.6875rem] font-medium",
                    answered
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-surface text-ink",
                    current ? "outline outline-2 outline-offset-1 outline-primary" : "",
                  ].join(" ")}
                >
                  {number}
                  {flagged ? (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 top-0 size-1.5 rounded-full bg-amber"
                    />
                  ) : null}
                </span>
              );
            })}
          </div>
          <span className="mt-4 block rounded-full bg-inverse-surface px-3 py-2 text-center text-[0.75rem] font-medium text-inverse-ink">
            Submit exam
          </span>
        </div>
      </div>
    </div>
  );
}
