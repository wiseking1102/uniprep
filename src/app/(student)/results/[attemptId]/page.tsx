import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getProfileContext } from "@/features/auth/profile";
import { getAttempt } from "@/features/attempts/queries";
import { getAttemptResult } from "@/features/attempts/service";
import { loadBookmarkedQuestionIds } from "@/features/learning/revision";
import { BookmarkButton } from "@/components/student/bookmark-button";
import { ButtonLink } from "@/components/ui/button";
import { Notice, StateBlock } from "@/components/ui/notice";
import { formatClock } from "@/lib/exam/timer";

export const metadata: Metadata = { title: "Results" };

const modeLabel: Record<string, string> = {
  practice: "Practice",
  mock: "Mock",
  diagnostic: "Diagnostic",
};

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const profile = await getProfileContext();
  if (!profile) redirect("/sign-in");

  const attempt = await getAttempt(attemptId, profile.userId);
  if (!attempt) notFound();

  const result = await getAttemptResult(attemptId, profile.userId);
  if (!result) {
    if (attempt.status === "active" || attempt.status === "created") {
      redirect(`/mock/${attemptId}`);
    }
    return (
      <StateBlock title="Result not ready">
        This attempt has no stored result yet. Open the dashboard and try again.
      </StateBlock>
    );
  }

  const bookmarkedIds = new Set(
    await loadBookmarkedQuestionIds(profile.userId),
  );

  return (
    <div className="space-y-12">
      <header>
        <p className="text-[0.9375rem] font-semibold text-primary">
          {modeLabel[result.mode]}
        </p>
        <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.5rem]">
          Your result
        </h1>
        <p className="measure mt-3 text-ink-muted">
          Raw counts from your answers. The denominator is the number of
          questions in this paper. We do not calculate a JAMB score.
        </p>
      </header>

      <div
        role="img"
        aria-label={`${result.correct} correct out of ${result.total}`}
        className="score-ring mx-auto"
        style={{ "--share": result.total ? (result.correct / result.total) * 100 : 0 } as React.CSSProperties}
      >
        <span className="numbers">{result.correct}/{result.total}</span>
      </div>

      <section aria-labelledby="counts">
        <h2 id="counts" className="sr-only">
          Counts
        </h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-[18px] bg-surface p-5 shadow-[var(--shadow-soft)]">
            <dt className="flex items-center gap-2 text-[0.8125rem] font-medium text-ink-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-success" />
              Correct
            </dt>
            <dd className="numbers mt-2 text-[2rem] font-semibold leading-none tracking-[-0.03em] text-ink">
              {result.correct}
              <span className="text-[1.0625rem] font-normal text-ink-muted">
                {" "}
                / {result.total}
              </span>
            </dd>
          </div>
          <div className="rounded-[18px] bg-surface p-5 shadow-[var(--shadow-soft)]">
            <dt className="flex items-center gap-2 text-[0.8125rem] font-medium text-ink-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-error" />
              Wrong
            </dt>
            <dd className="numbers mt-2 text-[2rem] font-semibold leading-none tracking-[-0.03em] text-ink">
              {result.wrong}
              <span className="text-[1.0625rem] font-normal text-ink-muted">
                {" "}
                / {result.total}
              </span>
            </dd>
          </div>
          <div className="rounded-[18px] bg-surface p-5 shadow-[var(--shadow-soft)]">
            <dt className="flex items-center gap-2 text-[0.8125rem] font-medium text-ink-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-border-strong" />
              Unanswered
            </dt>
            <dd className="numbers mt-2 text-[2rem] font-semibold leading-none tracking-[-0.03em] text-ink">
              {result.unanswered}
              <span className="text-[1.0625rem] font-normal text-ink-muted">
                {" "}
                / {result.total}
              </span>
            </dd>
          </div>
          <div className="rounded-[18px] bg-surface p-5 shadow-[var(--shadow-soft)]">
            <dt className="flex items-center gap-2 text-[0.8125rem] font-medium text-ink-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
              Time used
            </dt>
            <dd className="numbers mt-2 text-[2rem] font-semibold leading-none tracking-[-0.03em] text-ink">
              {formatClock(result.durationSeconds)}
            </dd>
          </div>
        </dl>
      </section>

      {result.perSubject.length > 1 ? (
        <section aria-labelledby="by-subject">
          <h2 id="by-subject" className="text-[1.375rem]">
            By subject
          </h2>
          <table className="mt-4 w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Correct, wrong and unanswered counts for each subject
            </caption>
            <thead>
              <tr className="border-b border-border-strong">
                <th scope="col" className="py-2 pr-3 font-medium text-ink">
                  Subject
                </th>
                <th scope="col" className="numbers py-2 pr-3 font-medium text-ink">
                  Correct
                </th>
                <th scope="col" className="numbers py-2 pr-3 font-medium text-ink">
                  Wrong
                </th>
                <th scope="col" className="numbers py-2 font-medium text-ink">
                  Unanswered
                </th>
              </tr>
            </thead>
            <tbody>
              {result.perSubject.map((subject) => (
                <tr key={subject.subjectId} className="border-b border-border">
                  <th scope="row" className="py-2 pr-3 font-normal text-ink">
                    {subject.subjectName}
                    <span className="numbers text-ink-muted">
                      {" "}
                      ({subject.total} questions)
                    </span>
                  </th>
                  <td className="numbers py-2 pr-3">{subject.correct}</td>
                  <td className="numbers py-2 pr-3">{subject.wrong}</td>
                  <td className="numbers py-2">{subject.unanswered}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      <section aria-labelledby="review">
        <h2 id="review" className="text-[1.375rem]">
          Review every question
        </h2>
        <p className="measure mt-2 text-ink-muted">
          Each item shows your choice, the correct option, why each option is
          right or wrong, the topic, and one revision task.
        </p>

        <ol className="mt-6 space-y-5">
          {result.items.map((item, index) => (
            <li
              key={item.questionId}
              className="rounded-[22px] bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="numbers text-sm text-ink-muted">
                  Question {index + 1} · {item.subjectName}
                </p>
                <div className="flex items-center gap-3">
                  <p
                    className={[
                      "text-sm font-medium",
                      item.isCorrect
                        ? "text-success"
                        : item.selected === null
                          ? "text-amber-ink"
                          : "text-error",
                    ].join(" ")}
                  >
                    {item.isCorrect
                      ? "Correct"
                      : item.selected === null
                        ? "Unanswered"
                        : "Not correct"}
                  </p>
                  <BookmarkButton
                    questionId={item.questionId}
                    initiallyBookmarked={bookmarkedIds.has(item.questionId)}
                  />
                </div>
              </div>

              <p className="measure mt-3 text-[1.1875rem] leading-[1.55] tracking-[-0.014em] text-ink">
                {item.stem}
              </p>

              <ul className="measure mt-4 space-y-2">
                {item.options.map((option) => {
                  const isCorrect = option.label === item.correctOption;
                  const isChosen = option.label === item.selected;
                  return (
                    <li
                      key={option.label}
                      className={[
                        "rounded-[14px] border p-3.5",
                        isCorrect
                          ? "border-success bg-surface"
                          : isChosen
                            ? "border-error bg-surface"
                            : "border-border bg-surface-muted",
                      ].join(" ")}
                    >
                      <p className="text-sm font-medium text-ink">
                        {option.label}. {option.text}
                        {isCorrect ? (
                          <span className="ml-2 text-success">Correct option</span>
                        ) : null}
                        {isChosen && !isCorrect ? (
                          <span className="ml-2 text-error">Your choice</span>
                        ) : null}
                      </p>
                      {option.rationale ? (
                        <p className="measure mt-1 text-sm text-ink-muted">
                          {option.rationale}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>

              <div className="measure mt-3">
                <Notice tone="info" title="Why">
                  {item.explanation}
                </Notice>
              </div>
              <p className="measure mt-3 text-sm text-ink-muted">
                {item.topicTitle ? (
                  <>
                    Topic: <span className="text-ink">{item.topicTitle}</span>.{" "}
                  </>
                ) : null}
                Next revision task: {item.revisionTask}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <ButtonLink href="/revision" size="lg">
          Open revision list
        </ButtonLink>
        <ButtonLink href="/dashboard" variant="secondary" size="lg">
          Back to dashboard
        </ButtonLink>
        {result.mode === "practice" ? (
          <Link
            href="/practice"
            className="inline-flex min-h-12 items-center px-3 text-sm text-primary underline"
          >
            Practise another topic
          </Link>
        ) : null}
      </div>
    </div>
  );
}
