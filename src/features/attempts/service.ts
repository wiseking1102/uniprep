import "server-only";

import { createAdminSupabase } from "@/lib/supabase/server";
import { scoreAttempt, buildAttemptResult } from "@/lib/exam/scoring";
import { loadItemDetails } from "@/features/attempts/queries";
import type { AttemptMode, AttemptResult, OptionKey } from "@/lib/exam/types";
import type { StartAttemptInput } from "@/lib/validation/schemas";

type QuestionRow = {
  id: string;
  subject_id: string;
  current_version_id: string;
};

type TemplateRow = {
  id: string;
  code: string;
  name: string;
  duration_seconds: number;
  question_count: number;
  config: { sections?: { subject_code: string; count: number }[]; per_subject?: number };
  is_sample: boolean;
};

function shuffle<T>(input: T[]): T[] {
  const copy = input.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function getActiveTemplate(preferredId?: string, kind: "mock" | "diagnostic" = "mock"): Promise<TemplateRow | null> {
  const admin = createAdminSupabase();
  if (preferredId) {
    const { data } = await admin
      .from("exam_templates")
      .select("id, code, name, duration_seconds, question_count, config, is_sample")
      .eq("id", preferredId)
      .eq("is_active", true)
      .maybeSingle();
    return (data as TemplateRow | null) ?? null;
  }
  const { data } = await admin
    .from("exam_templates")
    .select("id, code, name, duration_seconds, question_count, config, is_sample")
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(10);
  const templates = (data ?? []) as TemplateRow[];
  return (
    templates.find((template) =>
      kind === "diagnostic" ? template.config?.per_subject : template.config?.sections?.length,
    ) ?? null
  );
}

export type StartAttemptResult =
  | { ok: true; attemptId: string }
  | { ok: false; error: string };

export async function startAttempt(
  userId: string,
  input: StartAttemptInput,
): Promise<StartAttemptResult> {
  const admin = createAdminSupabase();
  const mode: AttemptMode = input.mode;

  let selected: QuestionRow[] = [];
  let durationSeconds = 0;
  let templateId: string | null = null;
  const subjectId: string | null = input.subjectId ?? null;
  let topicId: string | null = input.topicId ?? null;
  let configSnapshot: Record<string, unknown> = {};

  if (mode === "mock") {
    const template = await getActiveTemplate(input.templateId);
    if (!template) {
      return {
        ok: false,
        error: "No active mock template exists. Ask an administrator to seed one.",
      };
    }
    templateId = template.id;
    durationSeconds = template.duration_seconds;
    configSnapshot = {
      templateCode: template.code,
      isSample: template.is_sample,
      sections: template.config?.sections ?? [],
    };

    const { data: subjectData } = await admin
      .from("subject_catalogue")
      .select("id, code")
      .eq("is_active", true);
    const subjects = (subjectData ?? []) as { id: string; code: string }[];
    const idByCode = new Map(subjects.map((subject) => [subject.code, subject.id]));

    // Use the candidate's own four subjects, with the template's section sizes.
    const sections = template.config?.sections ?? [];
    const { data: chosen } = await admin
      .from("user_subjects")
      .select("subject_id")
      .eq("user_id", userId);
    const own = ((chosen ?? []) as { subject_id: string }[]).map((row) => row.subject_id);
    const english = idByCode.get("ENG");
    own.sort((a, b) => Number(b === english) - Number(a === english));
    const plan = sections.map((section, index) => ({
      sid: own.length === sections.length ? own[index] : idByCode.get(section.subject_code),
      count: section.count,
    }));

    for (const section of plan) {
      const sid = section.sid;
      if (!sid) continue;
      const { data } = await admin
        .from("questions")
        .select("id, subject_id, current_version_id")
        .eq("subject_id", sid)
        .eq("status", "published")
        .not("current_version_id", "is", null)
        .limit(200);
      const pool = shuffle((data ?? []) as QuestionRow[]);
      selected.push(...pool.slice(0, section.count));
    }
  } else if (mode === "diagnostic") {
    const template = await getActiveTemplate(input.templateId, "diagnostic");
    const perSubject = template?.config?.per_subject ?? 2;
    templateId = template?.id ?? null;
    durationSeconds = template?.duration_seconds ?? 480;
    configSnapshot = { templateCode: template?.code ?? "diagnostic", perSubject };

    const { data: chosen } = await admin
      .from("user_subjects")
      .select("subject_id")
      .eq("user_id", userId);
    const subjectIds = ((chosen ?? []) as { subject_id: string }[]).map(
      (row) => row.subject_id,
    );

    for (const sid of subjectIds) {
      const { data } = await admin
        .from("questions")
        .select("id, subject_id, current_version_id")
        .eq("subject_id", sid)
        .eq("status", "published")
        .not("current_version_id", "is", null)
        .limit(200);
      const pool = shuffle((data ?? []) as QuestionRow[]);
      selected.push(...pool.slice(0, perSubject));
    }
  } else {
    let query = admin
      .from("questions")
      .select("id, subject_id, current_version_id")
      .eq("status", "published")
      .not("current_version_id", "is", null);

    if (input.subjectId) {
      query = query.eq("subject_id", input.subjectId);
    } else {
      const { data: chosen } = await admin
        .from("user_subjects")
        .select("subject_id")
        .eq("user_id", userId);
      const ids = ((chosen ?? []) as { subject_id: string }[]).map(
        (row) => row.subject_id,
      );
      if (ids.length === 0) {
        return {
          ok: false,
          error: "Choose your subjects first, then start practice.",
        };
      }
      query = query.in("subject_id", ids);
    }

    if (input.topicId) {
      const { data: links } = await admin
        .from("question_topics")
        .select("question_id")
        .eq("topic_id", input.topicId);
      const questionIds = ((links ?? []) as { question_id: string }[]).map(
        (row) => row.question_id,
      );
      if (questionIds.length === 0) {
        return {
          ok: false,
          error: "This topic has no published questions yet. Pick another topic.",
        };
      }
      query = query.in("id", questionIds);
    }

    const { data } = await query.limit(200);
    const pool = shuffle((data ?? []) as QuestionRow[]);
    const requested = input.count ?? 10;
    selected = pool.slice(0, requested);
    // Practice shows no timer, so it must not expire in the middle of a set.
    durationSeconds = 24 * 60 * 60;
    topicId = input.topicId ?? null;
    configSnapshot = { count: selected.length, topicId };
  }

  if (selected.length === 0) {
    return {
      ok: false,
      error:
        "No published questions match that choice yet. Try another subject or topic.",
    };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + durationSeconds * 1000);

  const { data: attemptData, error: attemptError } = await admin
    .from("attempts")
    .insert({
      user_id: userId,
      mode,
      status: "active",
      template_id: templateId,
      subject_id: subjectId,
      topic_id: topicId,
      question_count: selected.length,
      duration_seconds: durationSeconds,
      config_snapshot: configSnapshot,
      started_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
    })
    .select("id")
    .single();

  if (attemptError || !attemptData) {
    return { ok: false, error: "We could not start the attempt. Try again." };
  }
  const attemptId = (attemptData as { id: string }).id;

  const { error: itemsError } = await admin.from("attempt_items").insert(
    selected.map((question, index) => ({
      attempt_id: attemptId,
      question_id: question.id,
      version_id: question.current_version_id,
      subject_id: question.subject_id,
      position: index + 1,
    })),
  );

  if (itemsError) {
    await admin.from("attempts").delete().eq("id", attemptId);
    return { ok: false, error: "We could not load the questions. Try again." };
  }

  await admin.from("attempt_events").insert({
    attempt_id: attemptId,
    user_id: userId,
    event_type: "started",
    payload: { mode, questionCount: selected.length },
  });

  return { ok: true, attemptId };
}

export type SubmitResult =
  | { ok: true; result: AttemptResult }
  | { ok: false; error: string };

/**
 * Idempotent submit. Scores on the server from the answer key, stores results,
 * opens revision items for mistakes, and updates topic mastery.
 */
export async function submitAttempt(
  attemptId: string,
  userId: string,
  reason: "submitted" | "expired" = "submitted",
): Promise<SubmitResult> {
  const admin = createAdminSupabase();

  const { data: attemptData } = await admin
    .from("attempts")
    .select("*")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  const attempt = attemptData as {
    id: string;
    mode: AttemptMode;
    status: string;
    question_count: number;
    duration_seconds: number;
    started_at: string | null;
    expires_at: string | null;
  } | null;

  if (!attempt) return { ok: false, error: "Attempt not found." };

  if (attempt.status === "submitted" || attempt.status === "expired") {
    const existing = await getAttemptResult(attemptId, userId);
    if (existing) return { ok: true, result: existing };
    return { ok: false, error: "Result not available." };
  }

  // Claim the submit so two requests cannot score twice.
  const { data: claimed } = await admin
    .from("attempts")
    .update({ status: "submitting" })
    .eq("id", attemptId)
    .eq("user_id", userId)
    .in("status", ["active", "created"])
    .select("id");

  if (!claimed || (claimed as unknown[]).length === 0) {
    const current = await getAttemptResult(attemptId, userId);
    if (current) return { ok: true, result: current };
    return { ok: false, error: "This attempt was already submitted." };
  }

  const { items: details } = await loadItemDetails(attemptId);

  // Never score a partial paper. Missing keys or malformed content must not
  // silently shrink the denominator and inflate a candidate's result.
  if (details.length !== attempt.question_count) {
    await admin.from("attempts").update({ status: "active" })
      .eq("id", attemptId).eq("user_id", userId).eq("status", "submitting");
    return {
      ok: false,
      error: "This paper is missing verified answer data. No score was recorded. Please contact support.",
    };
  }

  const { data: responseData, error: responseError } = await admin
    .from("attempt_responses")
    .select("question_id, selected_option")
    .eq("attempt_id", attemptId);
  if (responseError) {
    await admin.from("attempts").update({ status: "active" })
      .eq("id", attemptId).eq("user_id", userId).eq("status", "submitting");
    return { ok: false, error: "We could not verify your saved answers. Please try submitting again." };
  }
  const responses = (responseData ?? []) as {
    question_id: string;
    selected_option: OptionKey | null;
  }[];

  const summary = scoreAttempt(
    details.map((detail) => ({
      questionId: detail.questionId,
      subjectId: detail.subjectId,
      subjectName: detail.subjectName,
      topicId: detail.topicId,
      correctOption: detail.correctOption,
    })),
    responses.map((response) => ({
      questionId: response.question_id,
      selected: response.selected_option,
    })),
  );

  const now = new Date();
  const startedAt = attempt.started_at ? new Date(attempt.started_at) : now;
  const expiresAt = attempt.expires_at ? new Date(attempt.expires_at) : now;
  const endAt = reason === "expired" && expiresAt < now ? expiresAt : now;
  const duration = Math.max(
    0,
    Math.round((endAt.getTime() - startedAt.getTime()) / 1000),
  );

  const { error: resultWriteError } = await admin.from("attempt_results").upsert({
    attempt_id: attemptId,
    user_id: userId,
    correct: summary.correct,
    wrong: summary.wrong,
    unanswered: summary.unanswered,
    total: summary.total,
    duration_seconds: duration,
    per_subject: summary.perSubject,
    computed_at: now.toISOString(),
  });
  if (resultWriteError) {
    await admin.from("attempts").update({ status: "active" })
      .eq("id", attemptId).eq("user_id", userId).eq("status", "submitting");
    return { ok: false, error: "We could not save your result. Your attempt is still available to submit again." };
  }

  // Mark each response correct or wrong.
  const detailById = new Map(details.map((detail) => [detail.questionId, detail]));
  for (const outcome of summary.outcomes) {
    if (outcome.selected === null) continue;
    await admin
      .from("attempt_responses")
      .update({ is_correct: outcome.isCorrect })
      .eq("attempt_id", attemptId)
      .eq("question_id", outcome.questionId);
  }

  // Open revision items for every mistake, and update topic mastery.
  const masteryKeys = new Map<
    string,
    { correct: number; wrong: number; topicId: string }
  >();

  for (const outcome of summary.outcomes) {
    const detail = detailById.get(outcome.questionId);
    if (!detail) continue;
    if (!outcome.isCorrect) {
      await admin.from("revision_items").upsert(
        {
          user_id: userId,
          question_id: outcome.questionId,
          topic_id: detail.topicId,
          source_attempt_id: attemptId,
          status: "open",
        },
        { onConflict: "user_id,question_id", ignoreDuplicates: true },
      );
    }
    if (detail.topicId) {
      const bucket = masteryKeys.get(detail.topicId) ?? {
        correct: 0,
        wrong: 0,
        topicId: detail.topicId,
      };
      if (outcome.isCorrect) bucket.correct += 1;
      else bucket.wrong += 1;
      masteryKeys.set(detail.topicId, bucket);
    }
  }

  if (masteryKeys.size > 0) {
    const topicIds = [...masteryKeys.keys()];
    const { data: existingData } = await admin
      .from("topic_mastery")
      .select("topic_id, correct_count, wrong_count")
      .eq("user_id", userId)
      .in("topic_id", topicIds);
    const existing = (existingData ?? []) as {
      topic_id: string;
      correct_count: number;
      wrong_count: number;
    }[];
    const existingByTopic = new Map(existing.map((row) => [row.topic_id, row]));

    const rows = [...masteryKeys.values()].map((bucket) => {
      const current = existingByTopic.get(bucket.topicId);
      return {
        user_id: userId,
        topic_id: bucket.topicId,
        correct_count: (current?.correct_count ?? 0) + bucket.correct,
        wrong_count: (current?.wrong_count ?? 0) + bucket.wrong,
        last_seen_at: now.toISOString(),
      };
    });
    await admin.from("topic_mastery").upsert(rows, { onConflict: "user_id,topic_id" });
  }

  const finalStatus = reason === "expired" ? "expired" : "submitted";
  const { error: finaliseError } = await admin
    .from("attempts")
    .update({ status: finalStatus, submitted_at: now.toISOString() })
    .eq("id", attemptId)
    .eq("user_id", userId);
  if (finaliseError) {
    // A persisted result makes retry safe: the next request returns that result.
    return { ok: false, error: "Your score was saved, but the attempt status could not be finalised. Please retry or contact support." };
  }

  await admin.from("attempt_events").insert({
    attempt_id: attemptId,
    user_id: userId,
    event_type: finalStatus === "expired" ? "expired" : "submitted",
    payload: {
      correct: summary.correct,
      wrong: summary.wrong,
      unanswered: summary.unanswered,
      total: summary.total,
    },
  });

  const result = buildAttemptResult(
    attemptId,
    attempt.mode,
    duration,
    summary,
    new Map(
      details.map((detail) => [
        detail.questionId,
        {
          questionId: detail.questionId,
          subjectId: detail.subjectId,
          subjectName: detail.subjectName,
          topicId: detail.topicId,
          topicTitle: detail.topicTitle,
          stem: detail.stem,
          explanation: detail.explanation,
          revisionTask: detail.revisionTask,
          options: detail.options,
        },
      ]),
    ),
  );

  return { ok: true, result };
}

export async function getAttemptResult(
  attemptId: string,
  userId: string,
): Promise<AttemptResult | null> {
  const admin = createAdminSupabase();

  const { data: attemptData } = await admin
    .from("attempts")
    .select("id, user_id, mode, status, duration_seconds")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!attemptData) return null;
  const attempt = attemptData as {
    id: string;
    mode: AttemptMode;
    status: string;
    duration_seconds: number;
  };

  const { data: resultData } = await admin
    .from("attempt_results")
    .select("*")
    .eq("attempt_id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!resultData) return null;
  const stored = resultData as {
    correct: number;
    wrong: number;
    unanswered: number;
    total: number;
    duration_seconds: number;
    per_subject: AttemptResult["perSubject"];
  };

  const { items: details } = await loadItemDetails(attemptId);
  const { data: responseData } = await admin
    .from("attempt_responses")
    .select("question_id, selected_option")
    .eq("attempt_id", attemptId);
  const responses = (responseData ?? []) as {
    question_id: string;
    selected_option: OptionKey | null;
  }[];
  const selectedByQuestion = new Map(
    responses.map((response) => [response.question_id, response.selected_option]),
  );

  return {
    attemptId,
    mode: attempt.mode,
    correct: stored.correct,
    wrong: stored.wrong,
    unanswered: stored.unanswered,
    total: stored.total,
    durationSeconds: stored.duration_seconds,
    perSubject: stored.per_subject,
    items: details.map((detail) => {
      const selected = selectedByQuestion.get(detail.questionId) ?? null;
      return {
        questionId: detail.questionId,
        subjectId: detail.subjectId,
        subjectName: detail.subjectName,
        topicId: detail.topicId,
        topicTitle: detail.topicTitle,
        selected,
        correctOption: detail.correctOption,
        isCorrect: selected !== null && selected === detail.correctOption,
        stem: detail.stem,
        explanation: detail.explanation,
        revisionTask: detail.revisionTask,
        options: detail.options,
      };
    }),
  };
}
