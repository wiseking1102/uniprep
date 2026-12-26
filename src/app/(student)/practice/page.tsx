import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getProfileContext, listTopicsWithMastery } from "@/features/auth/profile";
import { StartAttempt } from "@/components/student/start-attempt";
import { Notice } from "@/components/ui/notice";
import { SAMPLE_LABEL } from "@/config/brand";

export const metadata: Metadata = { title: "Practice" };

const COUNTS = [5, 10, 20] as const;

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{
    subject?: string;
    topic?: string;
    mode?: string;
    count?: string;
  }>;
}) {
  const profile = await getProfileContext();
  if (!profile) redirect("/sign-in");
  if (profile.subjects.length === 0) redirect("/onboarding");

  const params = await searchParams;
  const topics = await listTopicsWithMastery(profile.userId);
  const activeSubject = profile.subjects.find(
    (subject) => subject.id === params.subject,
  );
  const requestedCount = Number(params.count);
  const count = COUNTS.includes(requestedCount as (typeof COUNTS)[number])
    ? requestedCount
    : 10;

  const diagnostics = params.mode === "diagnostic";

  function countHref(value: number) {
    const query = new URLSearchParams();
    if (params.subject) query.set("subject", params.subject);
    if (params.topic) query.set("topic", params.topic);
    query.set("count", String(value));
    return `/practice?${query.toString()}`;
  }

  return (
    <div className="space-y-12">
      <header className="page-band" style={{ "--band": "var(--cover-teal)" } as React.CSSProperties}>
        <p className="text-[0.9375rem] font-semibold text-primary">Practice</p>
        <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.5rem]">
          Practise by topic
        </h1>
        <p className="measure mt-3 text-ink-muted">
          Pick a subject, then a topic. Feedback shows after each answer, so a
          mistake never waits until the end. You can choose 5, 10 or 20
          questions.
        </p>
      </header>

      {diagnostics ? (
        <Notice tone="info" title="Short diagnostic">
          Two questions from each of your four subjects. It sets your first
          topic list. You can retake it whenever you like.
          <div className="mt-4">
            <StartAttempt mode="diagnostic" label="Start the diagnostic" />
          </div>
        </Notice>
      ) : null}

      <section aria-labelledby="subjects">
        <h2 id="subjects" className="text-[1.5rem] tracking-[-0.025em]">
          Your subjects
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {profile.subjects.map((subject) => {
            const selected = activeSubject?.id === subject.id;
            return (
              <li key={subject.id}>
                <Link
                  href={`/practice?subject=${subject.id}&count=${count}`}
                  aria-current={selected ? "true" : undefined}
                  className={[
                    "flex min-h-16 items-center justify-between rounded-[18px] px-5 py-3 text-[1.0625rem] font-medium transition-colors",
                    selected
                      ? "bg-primary text-white shadow-[var(--shadow-soft)]"
                      : "bg-surface text-ink shadow-[var(--shadow-soft)] hover:bg-surface-muted",
                  ].join(" ")}
                >
                  {subject.name}
                  <span
                    className={[
                      "text-[0.8125rem] font-normal",
                      selected ? "text-white/85" : "text-ink-muted",
                    ].join(" ")}
                  >
                    {topics.filter((topic) => topic.subjectId === subject.id).length}{" "}
                    topics
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className="text-[0.9375rem] font-medium text-ink">
            Questions per set
          </span>
          <div
            role="group"
            aria-label="Questions per set"
            className="inline-flex rounded-full bg-surface p-1 shadow-[var(--shadow-soft)]"
          >
            {COUNTS.map((value) => (
              <Link
                key={value}
                href={countHref(value)}
                aria-current={value === count ? "true" : undefined}
                className={[
                  "numbers inline-flex min-h-9 items-center rounded-full px-4 text-sm font-medium transition-colors",
                  value === count
                    ? "bg-primary text-white"
                    : "text-ink-muted hover:text-ink",
                ].join(" ")}
              >
                {value}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <StartAttempt
            mode="practice"
            subjectId={activeSubject?.id}
            count={count}
            label={
              activeSubject
                ? `Practise ${activeSubject.name}`
                : "Practise a mixed set"
            }
            size="lg"
          />
        </div>
      </section>

      {activeSubject ? (
        <section aria-labelledby="topics">
          <h2 id="topics" className="text-[1.5rem] tracking-[-0.025em]">
            {activeSubject.name} topics
          </h2>
          <ul className="mt-4 overflow-hidden rounded-[18px] bg-surface shadow-[var(--shadow-soft)]">
            {topics
              .filter((topic) => topic.subjectId === activeSubject.id)
              .map((topic) => {
                const selected = params.topic === topic.id;
                return (
                  <li
                    key={topic.id}
                    className={[
                      "flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-4 last:border-b-0",
                      selected ? "bg-primary-tint" : "",
                    ].join(" ")}
                  >
                    <div className="min-w-0">
                      <p className="text-[1.0625rem] font-medium text-ink">
                        {topic.title}
                      </p>
                      <p className="numbers text-[0.8125rem] text-ink-muted">
                        {topic.correct} correct / {topic.wrong} wrong so far
                      </p>
                    </div>
                    <StartAttempt
                      mode="practice"
                      subjectId={activeSubject.id}
                      topicId={topic.id}
                      count={count}
                      label="Practise this topic"
                      variant={selected ? "primary" : "secondary"}
                    />
                  </li>
                );
              })}
          </ul>
          {topics.filter((topic) => topic.subjectId === activeSubject.id).length ===
          0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              No topics are mapped to this subject yet.
            </p>
          ) : null}
          <Link
            href="#subjects"
            className="mt-4 inline-flex min-h-11 items-center gap-1 text-[0.9375rem] font-medium text-primary hover:underline"
          >
            Choose another subject
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        </section>
      ) : null}

      <p className="text-[0.8125rem] text-ink-muted">
        Every item in this build is {SAMPLE_LABEL} content written for StudyFlect.
      </p>
    </div>
  );
}
