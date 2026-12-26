import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PRODUCT_NAME } from "@/config/brand";
import { SubjectExplorer } from "@/components/marketing/subject-explorer";
import subjectManifest from "../../../../content/utme-subjects.json";

export const metadata: Metadata = {
  title: "JAMB UTME subjects and syllabus guide",
  description:
    "Explore the UTME subject catalogue on StudyFlect and open the official JAMB IBASS e-syllabus. See how question coverage is being verified for each subject.",
  alternates: { canonical: "/subjects" },
};

export default function SubjectsPage() {
  const subjects = subjectManifest.subjects;

  return (
    <div>
      <section className="bg-primary-tint">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:py-24">
          <p className="text-[0.9375rem] font-semibold text-primary">
            UTME subject guide
          </p>
          <h1 className="mt-3 max-w-3xl text-[2.5rem] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[3.75rem]">
            Know what JAMB can test. Then practise it properly.
          </h1>
          <p className="measure mt-5 text-[1.125rem] leading-relaxed text-ink-muted">
            Start with the official syllabus, understand the objectives under
            each topic, and build your preparation around the four subjects
            required for your intended course.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/sign-up" size="lg">
              Start preparing
            </ButtonLink>
            <a
              href={subjectManifest.officialSyllabusIndex}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
            >
              Official JAMB syllabus
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
          <p className="mt-5 text-[0.8125rem] text-ink-muted">
            {PRODUCT_NAME} is an independent preparation platform, not a JAMB
            registration or approval channel.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.9375rem] font-semibold text-primary">
              Subject catalogue
            </p>
            <h2 className="mt-2 text-[2rem] font-semibold tracking-[-0.03em]">
              Explore the subjects
            </h2>
          </div>
          <p className="text-sm text-ink-muted">
            {subjects.length} subjects listed · English is compulsory
          </p>
        </div>

        <SubjectExplorer subjects={subjects} />

        <div className="mt-10 rounded-[20px] border border-border bg-surface-muted p-5 sm:p-7">
          <h2 className="text-[1.25rem] font-semibold tracking-[-0.02em]">
            About the 2019–2026 question archive
          </h2>
          <p className="measure mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
            We are verifying historical question sources, exam years, answer
            keys, syllabus mappings and reuse permissions before listing a
            paper as available. A subject appearing above does not mean every
            past-paper year is already in the question bank. We will show
            verified availability rather than pretend the archive is complete.
          </p>
          <a
            href={subjectManifest.officialSyllabusIndex}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Open JAMB IBASS e-Syllabus
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
