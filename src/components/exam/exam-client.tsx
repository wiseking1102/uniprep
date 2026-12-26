"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Flag } from "lucide-react";
import { ExamCalculator } from "@/components/exam/exam-calculator";
import type { OptionKey, Paper } from "@/lib/exam/types";
import {
  allQueuedAnswers,
  backoffMs,
  deleteQueuedAnswer,
  putQueuedAnswer,
  type QueuedAnswer,
} from "@/lib/exam/offline-queue";
import {
  clockOffsetMs,
  dueWarning,
  formatClock,
  remainingSeconds,
  serverNowMs,
  warningText,
} from "@/lib/exam/timer";
import { Tabs } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/notice";
import { QuestionMap } from "@/components/exam/question-map";
import { SAMPLE_LABEL } from "@/config/brand";

type PracticeFeedback = {
  correctOption: OptionKey;
  explanation: string;
  revisionTask: string;
  options: { label: OptionKey; text: string; rationale: string }[];
};

type SaveState = "saved" | "saving" | "offline";

let seqCounter = 0;

export function ExamClient({
  paper,
  shortcuts,
}: {
  paper: Paper;
  shortcuts: boolean;
}) {
  const router = useRouter();
  const questions = paper.questions;
  const isPractice = paper.mode === "practice";

  const [answers, setAnswers] = useState<Record<string, OptionKey | null>>(
    () => ({ ...paper.responses }),
  );
  const [flagged, setFlagged] = useState<Set<string>>(
    () => new Set(paper.flagged),
  );
  const [feedback, setFeedback] = useState<Record<string, PracticeFeedback>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [remaining, setRemaining] = useState(() =>
    isPractice
      ? 0
      : remainingSeconds(
          new Date(paper.expiresAt),
          Date.parse(paper.serverNow),
        ),
  );
  const [announcement, setAnnouncement] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const queueRef = useRef<QueuedAnswer[]>([]);
  const flushingRef = useRef(false);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryCountRef = useRef(0);
  const expiredRef = useRef(false);
  const submitRef = useRef<() => void>(() => {});
  const dialogOpenRef = useRef(false);
  const flushRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    dialogOpenRef.current = dialogOpen;
  }, [dialogOpen]);

  const current = questions[currentIndex];
  const answer = current ? (answers[current.questionId] ?? null) : null;
  const currentFeedback = current ? feedback[current.questionId] : undefined;
  const answeredCount = Object.values(answers).filter(Boolean).length;
  const unansweredCount = questions.length - answeredCount;

  const subjects = useMemo(() => {
    const seen = new Map<string, { id: string; label: string }>();
    for (const question of questions) {
      if (!seen.has(question.subjectId)) {
        seen.set(question.subjectId, {
          id: question.subjectId,
          label: question.subjectName,
        });
      }
    }
    return [...seen.values()];
  }, [questions]);

  const activeSubjectId = current?.subjectId ?? subjects[0]?.id ?? "";

  const updateSaveState = useCallback(() => {
    if (queueRef.current.length === 0) {
      setSaveState("saved");
    } else {
      setSaveState("saving");
    }
  }, []);

  const flush = useCallback(async () => {
    if (flushingRef.current) {
      await new Promise<void>((resolve) => {
        const waitForFlush = () => {
          if (!flushingRef.current) resolve();
          else setTimeout(waitForFlush, 20);
        };
        waitForFlush();
      });
      return flushRef.current();
    }
    if (queueRef.current.length === 0) {
      updateSaveState();
      return;
    }
    flushingRef.current = true;
    setSaveState("saving");

    const ordered = queueRef.current
      .slice()
      .sort((a, b) => a.createdAt - b.createdAt);

    let failedNetwork = false;

    for (const item of ordered) {
      try {
        const response = await fetch(
          `/api/attempts/${item.attemptId}/answer`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              questionId: item.questionId,
              option: item.option,
              clientSeq: item.clientSeq,
            }),
          },
        );

        if (response.ok) {
          const data = (await response.json()) as {
            feedback?: PracticeFeedback;
          };
          if (data.feedback) {
            setFeedback((prev) => ({
              ...prev,
              [item.questionId]: data.feedback as PracticeFeedback,
            }));
          }
          queueRef.current = queueRef.current.filter(
            (queued) => queued.id !== item.id,
          );
          await deleteQueuedAnswer(item.id).catch(() => undefined);
          continue;
        }

        if (response.status === 409) {
          // The paper is closed, so these writes can never be accepted. Clear
          // them, otherwise they block the final submit forever.
          const closed = queueRef.current;
          queueRef.current = [];
          await Promise.all(closed.map((queued) => deleteQueuedAnswer(queued.id).catch(() => undefined)));
          expiredRef.current = true;
          setSubmitError("This paper is closed. Submitting your saved answers now.");
          submitRef.current();
          break;
        }

        if (response.status === 400 || response.status === 401) {
          // Permanent rejection: drop it so it cannot block the queue.
          queueRef.current = queueRef.current.filter(
            (queued) => queued.id !== item.id,
          );
          await deleteQueuedAnswer(item.id).catch(() => undefined);
          continue;
        }

        failedNetwork = true;
        break;
      } catch {
        failedNetwork = true;
        break;
      }
    }

    flushingRef.current = false;

    if (queueRef.current.length === 0) {
      retryCountRef.current = 0;
      setSaveState("saved");
      return;
    }

    setSaveState(failedNetwork ? "offline" : "saving");

    if (!expiredRef.current) {
      const delay = backoffMs(retryCountRef.current);
      retryCountRef.current += 1;
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      retryTimerRef.current = setTimeout(() => {
        void flushRef.current();
      }, delay);
    }
  }, [updateSaveState]);

  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  const selectOption = useCallback(
    (option: OptionKey) => {
      if (!current || expiredRef.current) return;
      if (isPractice && feedback[current.questionId]) return;
      const questionId = current.questionId;
      setAnswers((prev) => ({ ...prev, [questionId]: option }));

      seqCounter += 1;
      const clientSeq = Date.now() * 10 + (seqCounter % 10);
      const item: QueuedAnswer = {
        id: `${questionId}-${clientSeq}`,
        attemptId: paper.attemptId,
        questionId,
        option,
        clientSeq,
        createdAt: Date.now(),
      };
      queueRef.current = [...queueRef.current, item];
      setSaveState("saving");
      putQueuedAnswer(item).catch(() => undefined);
      void flush();
    },
    [current, feedback, flush, isPractice, paper.attemptId],
  );

  const toggleFlag = useCallback(async () => {
    if (!current) return;
    const next = !flagged.has(current.questionId);
    setFlagged((prev) => {
      const copy = new Set(prev);
      if (next) copy.add(current.questionId);
      else copy.delete(current.questionId);
      return copy;
    });
    try {
      await fetch(`/api/attempts/${paper.attemptId}/flag`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: current.questionId, flagged: next }),
      });
    } catch {
      // The map state still updates locally. The flag is a study aid only.
    }
  }, [current, flagged, paper.attemptId]);

  const goToIndex = useCallback(
    (index: number) => {
      if (index < 0 || index >= questions.length) return;
      setCurrentIndex(index);
      setMapOpen(false);
      setAnnouncement(
        `Question ${questions[index].position} of ${questions.length}`,
      );
    },
    [questions],
  );

  const goToPosition = useCallback(
    (position: number) => {
      const index = questions.findIndex((q) => q.position === position);
      if (index >= 0) goToIndex(index);
    },
    [goToIndex, questions],
  );

  const submit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await flush();
      if (queueRef.current.length > 0) {
        setSubmitError(
          "Some answers have not reached the server yet. Reconnect and wait until your answers are saved before submitting.",
        );
        setSubmitting(false);
        return;
      }
      const response = await fetch(`/api/attempts/${paper.attemptId}/submit`, {
        method: "POST",
      });
      const data = (await response.json()) as {
        resultUrl?: string;
        error?: string;
      };
      if (!response.ok || !data.resultUrl) {
        setSubmitError(
          data.error ??
            "The paper did not submit. Your answers are kept. Try again.",
        );
        setSubmitting(false);
        return;
      }
      router.push(data.resultUrl);
    } catch {
      setSubmitError(
        "No connection. Your answers are kept on this device. Try again when you are back online.",
      );
      setSubmitting(false);
    }
  }, [flush, paper.attemptId, router, submitting]);

  useEffect(() => {
    submitRef.current = () => {
      setDialogOpen(false);
      void submit();
    };
  }, [submit]);

  // Restore queued answers and retry them.
  useEffect(() => {
    let cancelled = false;
    allQueuedAnswers()
      .then((items) => {
        if (cancelled) return;
        const mine = items.filter(
          (item) => item.attemptId === paper.attemptId,
        );
        if (mine.length > 0) {
          queueRef.current = [...queueRef.current, ...mine];
          for (const item of mine) {
            setAnswers((prev) =>
              prev[item.questionId] === item.option
                ? prev
                : { ...prev, [item.questionId]: item.option },
            );
          }
          setSaveState("saving");
          void flush();
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [flush, paper.attemptId]);

  // Server clock, corrected for local offset. The server still enforces expiry.
  useEffect(() => {
    if (isPractice) return;
    const offset = clockOffsetMs(
      new Date(paper.serverNow),
      new Date(),
    );
    const expiresMs = Date.parse(paper.expiresAt);
    const tick = () => {
      const nowMs = serverNowMs(new Date(), offset);
      const left = remainingSeconds(new Date(expiresMs), nowMs);
      setRemaining((previous) => {
        const warning = dueWarning(left, previous);
        if (warning) setAnnouncement(warningText(warning));
        return left;
      });
      if (left === 0 && !expiredRef.current) {
        expiredRef.current = true;
        void submitRef.current();
      }
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isPractice, paper.expiresAt, paper.serverNow]);

  // Reconnect handling.
  useEffect(() => {
    const onOnline = () => {
      retryCountRef.current = 0;
      void flush();
    };
    const onOffline = () => {
      if (queueRef.current.length > 0) setSaveState("offline");
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
  }, [flush]);

  // Keyboard shortcuts. Disabled while typing in a field.
  useEffect(() => {
    if (!shortcuts) return;
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.toLowerCase();
      const open = dialogOpenRef.current;

      // R cancels an accidental S and closes the submit dialog.
      if (key === "r") {
        event.preventDefault();
        if (open) setDialogOpen(false);
        return;
      }

      if (open) {
        if (key === "y") {
          event.preventDefault();
          submitRef.current();
        }
        return;
      }

      if (key === "a" || key === "b" || key === "c" || key === "d") {
        event.preventDefault();
        selectOption(key.toUpperCase() as OptionKey);
      } else if (key === "n") {
        event.preventDefault();
        goToPosition(current ? current.position + 1 : 1);
      } else if (key === "p") {
        event.preventDefault();
        goToPosition(current ? current.position - 1 : 1);
      } else if (key === "s") {
        event.preventDefault();
        setDialogOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [current, goToPosition, selectOption, shortcuts]);

  const saveLabel =
    saveState === "saved"
      ? "Saved"
      : saveState === "saving"
        ? "Saving"
        : "Offline (answers kept on this device)";

  return (
    <div className="flex min-h-dvh flex-col bg-page md:h-dvh md:overflow-hidden">
      <div className="sticky top-0 z-30 border-b border-[#064477] bg-[#07834b] shadow-md">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="min-w-0 flex-1">
            <Tabs
              label="Subjects"
              items={subjects.map((subject) => ({
                id: subject.id,
                label: subject.label,
              }))}
              activeId={activeSubjectId}
              onChange={(id) => {
                const index = questions.findIndex(
                  (question) => question.subjectId === id,
                );
                if (index >= 0) goToIndex(index);
              }}
            />
          </div>
          <div className="flex items-center gap-3 pb-1">
            <ExamCalculator />
            <p aria-live="off" className="text-[0.8125rem] font-medium text-white/90">
              <span className="sr-only">Save status: </span>
              {saveLabel}
            </p>
            {isPractice ? (
              <p className="rounded-md bg-[#0b5da8] px-3 py-1 text-[0.8125rem] font-semibold text-white">
                Practice mode
              </p>
            ) : (
              <p className="numbers rounded-md border border-white/30 bg-[#063b70] px-3.5 py-1 text-[0.9375rem] font-bold text-white">
                <span className="sr-only">Time left: </span>
                {formatClock(remaining)}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-5 bg-[#eaf0f5] px-4 py-5 pb-28 md:overflow-hidden md:pb-5">
        <main className="min-w-0 flex-1 md:overflow-y-auto md:pr-2">
          {current ? (
            <article className="rounded-lg border border-[#c8d5e2] bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="numbers text-sm text-ink-muted">
                  Question {current.position} of {questions.length}
                </p>
                <p className="flex items-center gap-2 text-sm text-ink-muted">
                  {current.subjectName}
                  {current.isSample ? (
                    <span className="rounded-[8px] border border-border px-2 py-0.5 text-[0.8125rem]">
                      {SAMPLE_LABEL}
                    </span>
                  ) : null}
                </p>
              </div>

              {current.passage ? (
                <div className="mt-4 max-h-64 overflow-y-auto rounded-[8px] border border-border bg-surface p-4">
                  {current.passage.title ? (
                    <h3 className="text-sm font-semibold text-ink">
                      {current.passage.title}
                    </h3>
                  ) : null}
                  <p className="measure mt-1 whitespace-pre-line text-sm text-ink-muted">
                    {current.passage.body}
                  </p>
                </div>
              ) : null}

              <h1 className="measure mt-4 text-[1.25rem] font-[450] leading-[1.55] tracking-[-0.014em] text-ink sm:text-[1.3125rem]">
                {current.stem}
              </h1>

              <fieldset className="measure mt-5">
                <legend className="sr-only">Answer options</legend>
                <div className="space-y-2">
                  {current.options.map((option) => {
                    const selected = answer === option.label;
                    const locked = isPractice && Boolean(currentFeedback);
                    const showRight =
                      locked && currentFeedback?.correctOption === option.label;
                    const showWrong =
                      locked && selected && !showRight;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => selectOption(option.label)}
                        className={[
                          "flex min-h-14 w-full items-start gap-3 rounded-[14px] border px-4 py-3.5 text-left text-[1.0625rem] transition-colors duration-200",
                          selected
                            ? "border-primary bg-primary-tint text-ink"
                            : "border-border bg-surface text-ink hover:border-border-strong",
                          showRight ? "border-success" : "",
                          showWrong ? "border-error" : "",
                        ].join(" ")}
                      >
                        <span className="numbers font-medium text-ink-muted">
                          {option.label}
                        </span>
                        <span className="flex-1">{option.text}</span>
                        {showRight ? (
                          <span className="shrink-0 text-sm font-medium text-success">
                            Correct
                          </span>
                        ) : null}
                        {showWrong ? (
                          <span className="shrink-0 text-sm font-medium text-error">
                            Your choice
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {isPractice && currentFeedback ? (
                <div className="measure mt-5 space-y-3">
                  <Notice
                    tone={currentFeedback.correctOption === answer ? "success" : "error"}
                    title={
                      currentFeedback.correctOption === answer
                        ? "Correct"
                        : `Not correct. The answer is ${currentFeedback.correctOption}.`
                    }
                  >
                    {currentFeedback.explanation}
                  </Notice>
                  <ul className="space-y-2">
                    {currentFeedback.options.map((option) => (
                      <li
                        key={option.label}
                        className="rounded-[8px] border border-border bg-surface p-3"
                      >
                        <p className="text-sm font-medium text-ink">
                          {option.label}. {option.text}
                        </p>
                        {option.rationale ? (
                          <p className="measure mt-1 text-sm text-ink-muted">
                            {option.rationale}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <Notice tone="info" title="Next revision task">
                    {currentFeedback.revisionTask}
                  </Notice>
                </div>
              ) : null}

              <div className="measure mt-6 flex flex-wrap items-center gap-3 max-md:[&>button:not([aria-pressed])]:hidden">
                <Button
                  variant="secondary"
                  onClick={() => goToIndex(currentIndex - 1)}
                  disabled={currentIndex === 0}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => void toggleFlag()}
                  aria-pressed={flagged.has(current.questionId)}
                >
                  <Flag aria-hidden="true" className="size-4" />
                  {flagged.has(current.questionId) ? "Unflag" : "Flag"}
                </Button>
                <Button
                  onClick={() => goToIndex(currentIndex + 1)}
                  disabled={currentIndex === questions.length - 1}
                >
                  Next
                </Button>
              </div>
            </article>
          ) : (
            <Notice tone="error" title="No questions in this attempt">
              Go back to the dashboard and start a new attempt.
            </Notice>
          )}
        </main>

        <aside className="hidden w-72 shrink-0 rounded-lg border border-[#c8d5e2] bg-white p-5 shadow-sm md:block md:overflow-y-auto">
          <h2 className="text-[0.9375rem] font-semibold text-ink">Question map</h2>
          <div className="mt-3">
            <QuestionMap
              questions={questions.map((question) => ({
                questionId: question.questionId,
                position: question.position,
                subjectCode: question.subjectCode,
              }))}
              answers={answers}
              flagged={flagged}
              currentPosition={current?.position ?? 0}
              onJump={goToPosition}
            />
          </div>
          <div className="mt-6">
            <Button block onClick={() => setDialogOpen(true)}>
              Submit exam
            </Button>
          </div>
          {shortcuts ? (
            <p className="mt-4 text-[0.8125rem] leading-relaxed text-ink-muted">
              Keys: A to D select, N next, P previous, S submit, Y confirm, R
              cancel submit.
            </p>
          ) : null}
        </aside>
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#c8d5e2] bg-white md:hidden">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button
            variant="secondary"
            onClick={() => goToIndex(currentIndex - 1)}
            disabled={currentIndex === 0}
            className="min-h-12 flex-1 px-3"
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            onClick={() => setMapOpen(true)}
            className="min-h-12 flex-1 px-3"
            aria-haspopup="dialog"
          >
            {answeredCount}/{questions.length} map
          </Button>
          <Button
            onClick={() => goToIndex(currentIndex + 1)}
            disabled={currentIndex === questions.length - 1}
            className="min-h-12 flex-1 px-3"
          >
            Next
          </Button>
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        title="Submit this exam?"
        confirmLabel="Submit exam"
        onConfirm={() => void submit()}
        onClose={() => setDialogOpen(false)}
        busy={submitting}
      >
        <p>
          {unansweredCount === 0
            ? "Every question has an answer."
            : `${unansweredCount} question${unansweredCount === 1 ? "" : "s"} left without an answer.`}
        </p>
        <p className="mt-2">
          You cannot change answers after you submit. This paper has{" "}
          {questions.length} questions.
        </p>
        {submitError ? (
          <p role="alert" className="mt-3 text-sm text-error">
            {submitError}
          </p>
        ) : null}
      </Dialog>

      {mapOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Question map"
          className="fixed inset-0 z-40 flex items-end bg-ink/40 md:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) setMapOpen(false);
          }}
        >
          <div className="max-h-[80dvh] w-full overflow-y-auto rounded-t-lg border-t border-[#c8d5e2] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">Question map</h2>
              <Button variant="secondary" onClick={() => setMapOpen(false)}>
                Close
              </Button>
            </div>
            <div className="mt-3">
              <QuestionMap
                questions={questions.map((question) => ({
                  questionId: question.questionId,
                  position: question.position,
                  subjectCode: question.subjectCode,
                }))}
                answers={answers}
                flagged={flagged}
                currentPosition={current?.position ?? 0}
                onJump={goToPosition}
              />
              <Button block className="mt-4 min-h-12" onClick={() => { setMapOpen(false); setDialogOpen(true); }}>
                Submit exam
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {isPractice ? (
        <p className="sr-only">
          Practice mode. Feedback shows after each answer. The timer is not
          shown.
        </p>
      ) : null}
    </div>
  );
}
