import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { getProfileContext, listTopicsWithMastery } from "@/features/auth/profile";
import {
  countCompletedAttempts,
  countOpenRevision,
  listRecentAttempts,
} from "@/features/attempts/history";
import { nextActions, rankWeakTopics } from "@/features/learning/recommendations";
import { SAMPLE_LABEL } from "@/config/brand";

export const metadata: Metadata = { title: "Dashboard" };

const modeLabel: Record<string, string> = {
  practice: "Practice",
  mock: "Mock",
  diagnostic: "Diagnostic",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  const profile = await getProfileContext();
  if (!profile) redirect("/sign-in");

  if (profile.subjects.length === 0) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-[2rem] leading-[1.08] tracking-[-0.03em]">
          Set up your practice
        </h1>
        <p className="measure mt-3 text-ink-muted">
          Choose your four subjects first. Practice, mocks and your revision
          list all use them.
        </p>
        <div className="mt-6">
          <ButtonLink href="/onboarding" size="lg">
            Choose subjects
          </ButtonLink>
        </div>
      </div>
    );
  }

  const [topics, attempts, counts, openRevision] = await Promise.all([
    listTopicsWithMastery(profile.userId),
    listRecentAttempts(profile.userId),
    countCompletedAttempts(profile.userId),
    countOpenRevision(profile.userId),
  ]);

  const weakTopics = rankWeakTopics(
    topics.map((topic) => ({
      topicId: topic.id,
      title: topic.title,
      subjectId: topic.subjectId,
      subjectName: topic.subjectName,
      correctCount: topic.correct,
      wrongCount: topic.wrong,
    })),
  );

  const actions = nextActions({
    subjectCount: profile.subjects.length,
    completedAttempts: counts.total,
    completedMocks: counts.mocks,
    openRevisionCount: openRevision,
    weakTopics,
    lastMockAt: counts.lastMockAt,
    now: new Date(),
  });

  const primary = actions[0];
  const weak = weakTopics.slice(0, 3);

  const ctaLabel =
    primary?.kind === "diagnostic"
      ? "Start the diagnostic"
      : primary?.kind === "review_mistakes"
        ? "Open the revision list"
        : primary?.kind === "take_mock"
          ? "Go to mocks"
          : "Start practice";

  return (
    <div className="space-y-12">
      <header>
        <p className="text-[0.9375rem] font-semibold text-primary">
          {profile.subjects.map((subject) => subject.name).join(" · ")}
        </p>
        <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.5rem]">
          Your next step
        </h1>
        {welcome ? (
          <div className="mt-5">
            <Notice tone="success" title="Subjects saved">
              Your practice and mocks now use these four subjects. The short
              diagnostic sets your first topic list.
            </Notice>
          </div>
        ) : null}
      </header>

      {primary ? (
        <section className="rounded-[18px] bg-brand-deep p-7 text-white sm:p-9">
          <p className="text-[0.9375rem] font-semibold text-[var(--cover-amber)]">
            Recommended now
          </p>
          <h2 className="mt-2 text-[1.75rem] leading-[1.12] tracking-[-0.03em] sm:text-[2.125rem]">
            {primary.title}
          </h2>
          <p className="measure mt-3 text-[1.0625rem] text-brand-mist">
            {primary.description}
          </p>
          <p className="mt-3 text-[0.8125rem] text-brand-mist">
            Why: {primary.reason}
          </p>
          <div className="mt-6">
            <ButtonLink href={primary.href} size="lg" variant="accent">
              {ctaLabel}
            </ButtonLink>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="weak-topics">
        <h2
          id="weak-topics"
          className="text-[1.5rem] tracking-[-0.025em]"
        >
          Topics that need work
        </h2>
        {weak.length === 0 ? (
          <p className="measure mt-3 text-ink-muted">
            No weak topics yet. Finish a diagnostic or a practice set and this
            list fills in.
          </p>
        ) : (
          <ul className="mt-4 overflow-hidden rounded-[18px] bg-surface shadow-[var(--shadow-soft)]">
            {weak.map((topic) => (
              <li
                key={topic.topicId}
                className="border-b border-black/[0.06] last:border-b-0"
              >
                <Link
                  href={`/practice?subject=${topic.subjectId}&topic=${topic.topicId}`}
                  className="flex min-h-16 items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-surface-muted"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[1.0625rem] font-medium text-ink">
                      {topic.title}
                    </span>
                    <span className="block text-[0.8125rem] text-ink-muted">
                      {topic.subjectName}
                    </span>
                  </span>
                  <span className="numbers shrink-0 text-[0.8125rem] text-ink-muted">
                    {topic.wrongCount} wrong / {topic.correctCount} correct
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-ink-muted"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="recent">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="recent" className="text-[1.5rem] tracking-[-0.025em]">
            Recent attempts
          </h2>
          <Link
            href="/mock"
            className="text-[0.9375rem] font-medium text-primary hover:underline"
          >
            All mocks
          </Link>
        </div>
        {attempts.length === 0 ? (
          <p className="measure mt-3 text-ink-muted">
            Nothing here yet. Your first finished attempt appears here with its
            raw counts.
          </p>
        ) : (
          <ul className="mt-4 overflow-hidden rounded-[18px] bg-surface shadow-[var(--shadow-soft)]">
            {attempts.map((attempt) => (
              <li
                key={attempt.id}
                className="border-b border-black/[0.06] last:border-b-0"
              >
                <Link
                  href={`/results/${attempt.id}`}
                  className="flex min-h-16 flex-wrap items-center justify-between gap-2 px-5 py-3.5 transition-colors hover:bg-surface-muted"
                >
                  <span className="text-[1.0625rem] font-medium text-ink">
                    {modeLabel[attempt.mode] ?? attempt.mode}
                    {attempt.correct !== null && attempt.total !== null ? (
                      <span className="numbers ml-2.5 text-[0.9375rem] font-normal text-ink-muted">
                        {attempt.correct} of {attempt.total} correct
                      </span>
                    ) : null}
                  </span>
                  <span className="text-[0.8125rem] text-ink-muted">
                    {attempt.submittedAt
                      ? new Date(attempt.submittedAt).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "In progress"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[0.8125rem] text-ink-muted">
          Counts above the line are marks out of the number of questions in that
          paper. Content in this build is {SAMPLE_LABEL}.
        </p>
      </section>
    </div>
  );
}
