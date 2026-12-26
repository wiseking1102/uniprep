import type { CSSProperties } from "react";
import { MonitorCheck, NotebookPen, Timer } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { ScrollScene } from "./scroll-scene";

const pages = [
  { icon: MonitorCheck, title: "The real exam screen, rehearsed", body: "Question map, subject tabs, a server-timed clock and answers that survive a dropped connection. You meet the interface before exam day, not on it." },
  { icon: NotebookPen, title: "Every mistake becomes a task", body: "Each wrong option gets an explanation, the syllabus topic, and one revision task. Your mistakes collect in one list you can work through." },
  { icon: Timer, title: "Raw scores, honest review", body: "You see correct, wrong, unanswered and time used, with the number of questions in each paper. We do not invent a JAMB score." },
];

export function StoryBook() {
  return (
    <section aria-labelledby="what-you-get" className="bg-brand-night">
      <ScrollScene mode="pin" className="story">
        <div className="story-pin px-5">
          <div className="w-full max-w-3xl">
            <h2 id="what-you-get" className="mx-auto max-w-xl text-center text-[1.625rem] leading-[1.1] text-white sm:text-[2.25rem]">
              Everything you need between a wrong answer and the next one.
            </h2>
            <div className="scene mt-8 md:grid md:grid-cols-2">
              <div aria-hidden="true" className="hidden items-center justify-center rounded-l-[18px] rounded-r-[4px] bg-paper md:flex">
                <LogoMark className="h-40 w-auto" />
              </div>
              <ol className="story-book preserve relative mx-auto h-[min(25rem,56svh)] w-full max-w-sm md:max-w-none">
                {pages.map((page, index) => (
                  <li key={page.title} className="leaf" style={{ "--from": 0.16 + index * 0.4, zIndex: pages.length - index } as CSSProperties}>
                    <div className="flex flex-col justify-center gap-4 bg-paper p-7 shadow-[var(--shadow-overlay)] sm:p-9">
                      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-white">
                        <page.icon aria-hidden="true" className="size-7" />
                      </span>
                      <h3 className="text-[1.375rem] text-brand-deep sm:text-[1.625rem]">{page.title}</h3>
                      <p className="text-[0.9375rem] leading-relaxed text-ink-muted sm:text-[1.0625rem]">{page.body}</p>
                      <p className="numbers text-[0.8125rem] font-semibold text-primary">{index + 1} of {pages.length}</p>
                    </div>
                    <div aria-hidden="true" className="leaf-back bg-paper" />
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </ScrollScene>
    </section>
  );
}
