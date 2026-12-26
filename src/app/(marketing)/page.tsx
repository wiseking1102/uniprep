import { Fragment, type CSSProperties } from "react";
import type { Metadata } from "next";
import { getImageProps } from "next/image";
import Link from "next/link";
import { BookOpen, ChevronRight, ClipboardCheck, ListChecks, NotebookPen } from "lucide-react";
import { Bookshelf } from "@/components/marketing/bookshelf";
import { HeroBooks } from "@/components/marketing/hero-books";
import { ScrollScene } from "@/components/marketing/scroll-scene";
import { StoryBook } from "@/components/marketing/story-book";
import { SampleQuestionMoment } from "@/components/marketing/sample-question";
import { ExamPreview } from "@/components/marketing/exam-preview";
import { ButtonLink } from "@/components/ui/button";
import { LANDING_SAMPLE } from "@/features/questions/sample";
import { INDEPENDENCE_NOTICE, PRODUCT_NAME, TAGLINE } from "@/config/brand";

export const metadata: Metadata = {
  title: `${PRODUCT_NAME}: UTME practice that shows you what to study next`,
};

const FEATURES = [
  { href: "/how-it-works", icon: ClipboardCheck, colour: "--cover-blue", title: "Full mocks", body: "Four subjects, one clock, the same layout as a CBT screen." },
  { href: "/subjects", icon: BookOpen, colour: "--cover-teal", title: "Topic practice", body: "Pick a subject and a topic, and get feedback after each answer." },
  { href: "/how-it-works", icon: ListChecks, colour: "--cover-wine", title: "Every option explained", body: "See why the right answer is right and the others are not." },
  { href: "/how-it-works", icon: NotebookPen, colour: "--cover-plum", title: "Revision list", body: "Your mistakes collect in one place with a next task." },
];

const HERO = { alt: "", sizes: "100vw", priority: true, quality: 75 };
const { props: wide } = getImageProps({ ...HERO, src: "/media/hero-desk-wide.jpg", width: 2400, height: 1348 });
const { props: tall } = getImageProps({ ...HERO, src: "/media/hero-desk-tall.jpg", width: 1348, height: 2400 });

export default function LandingPage() {
  return (
    <>
      <ScrollScene mode="pin">
        <section className="hero-screen">
          <picture className="hero-photo block">
            <source media="(orientation: landscape)" srcSet={wide.srcSet} sizes={wide.sizes} />
            {/* eslint-disable-next-line @next/next/no-img-element -- art-directed via getImageProps */}
            <img {...tall} fetchPriority="high" loading="eager" alt="A student at a white desk taking a sample StudyFlect exam on a computer" />
          </picture>
          <div aria-hidden="true" className="hero-fade" />
          <div className="hero-copy relative mx-auto flex max-w-7xl flex-col items-center px-4 pt-[4svh] text-center">
            <h1 className="hero-title font-extrabold tracking-[-0.045em] text-ink">
              {"Practise like it is exam day.".split(" ").map((word, index) => (
                <Fragment key={index}>
                  <span className="word" style={{ "--i": index } as CSSProperties}>{word}</span>{" "}
                </Fragment>
              ))}
            </h1>
            <p className="mt-4 max-w-xl text-[1.0625rem] leading-snug text-ink-muted">
              Computer-based UTME mocks, every option explained, and what to study next.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5">
              <ButtonLink href="/sign-up" size="lg">Start free</ButtonLink>
              <Link href="/how-it-works" className="inline-flex min-h-12 items-center font-semibold text-ink hover:underline">
                See how a mock runs
                <ChevronRight aria-hidden="true" className="ml-0.5 size-4" />
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="features" className="relative z-10 flex min-h-[calc(100svh-3.25rem)] items-center bg-brand-deep px-5 py-16">
          <div className="mx-auto w-full max-w-6xl">
            <h2 id="features" className="rise text-[clamp(2.5rem,8vw,5.5rem)] leading-[0.98] tracking-[-0.04em] text-white">
              Everything exam day asks of you.
            </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="rise">
                  <Link href={feature.href} className="lift flex h-full min-h-40 flex-col gap-3 rounded-[20px] border border-white/15 p-6 text-white" style={{ background: `var(${feature.colour})` }}>
                    <feature.icon aria-hidden="true" className="size-8 text-[var(--cover-amber)]" />
                    <span className="text-[1.25rem] font-bold leading-tight">{feature.title}</span>
                    <span className="text-[0.9375rem] leading-relaxed">{feature.body}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[0.8125rem] text-brand-mist">No NIN, no registration details, no promises about scores.</p>
          </div>
        </section>
      </ScrollScene>

      <StoryBook />

      <section className="overflow-x-clip bg-primary-tint px-5 pb-14">
        <div className="rise mx-auto max-w-6xl"><ExamPreview /></div>
      </section>

      <div className="bg-amber-tint">
        <SampleQuestionMoment question={LANDING_SAMPLE} />
      </div>

      <Bookshelf />

      <section aria-labelledby="honesty" className="bg-[var(--tint-teal)] px-5 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <p className="text-[0.9375rem] font-semibold text-primary">
              Our rules
            </p>
            <h2
              id="honesty"
              className="mt-2 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.5rem]"
            >
              What we will not do.
            </h2>
            <p className="measure mt-4 text-ink-muted">
              {TAGLINE} That promise only holds if we are clear about what this
              product is not.
            </p>
          </div>
          <ul className="space-y-4 self-center">
            {[
              "We will not sell predicted, leaked or expo questions.",
              "We will not promise a score, an admission or a rank.",
              "We will not ask for your NIN, biometrics or JAMB profile code.",
              "We will not copy another publisher's question bank. Every item is written for us, and sample items are labelled SAMPLE.",
            ].map((line) => (
              <li
                key={line}
                className="flex items-start gap-3 text-[1.0625rem] leading-relaxed text-ink"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="overflow-hidden bg-brand-deep">
        <ScrollScene tilt className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-16 text-center lg:grid-cols-2 lg:py-24">
          <HeroBooks />
          <div>
          <h2 className="text-[2rem] leading-[1.08] tracking-[-0.03em] text-white sm:text-[2.75rem]">
            Start with one question.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-brand-mist">
            The sample is free and needs no account. An account adds four
            subjects, the diagnostic, and a dashboard that tracks your topics.
          </p>
          <div className="mt-8">
            <ButtonLink href="/sign-up" size="lg" variant="accent">
              Create a free account
            </ButtonLink>
          </div>
          <p className="mx-auto mt-8 max-w-xl text-[0.8125rem] text-brand-mist">
            {INDEPENDENCE_NOTICE}
          </p>
          </div>
        </ScrollScene>
      </section>
    </>
  );
}
