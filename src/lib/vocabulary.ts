import type { WordProgress, WordStatus } from "../types";

export const WORD_STATUS_LABELS: Record<WordStatus, string> = {
  new: "新词",
  unknown: "不认识",
  known: "认识",
  mastered: "已掌握",
};

export const WORD_STATUS_TONES: Record<
  WordStatus,
  "neutral" | "peach" | "sage" | "dark"
> = {
  new: "neutral",
  unknown: "peach",
  known: "sage",
  mastered: "dark",
};

export function createWordProgress(
  wordId: string,
  now = new Date(),
): WordProgress {
  const timestamp = now.toISOString();
  return {
    wordId,
    status: "new",
    seenCount: 1,
    firstSeenAt: timestamp,
    lastSeenAt: timestamp,
    intervalDays: 0,
    correctCount: 0,
    incorrectCount: 0,
  };
}

export function calculateReviewSchedule(
  status: Exclude<WordStatus, "new">,
  previousIntervalDays: number,
  now = new Date(),
): { intervalDays: number; nextReviewAt: string } {
  let intervalDays = 1;

  if (status === "unknown") {
    intervalDays = 0;
  } else if (status === "known") {
    intervalDays =
      previousIntervalDays > 0
        ? Math.min(Math.max(previousIntervalDays * 2, 1), 30)
        : 1;
  } else {
    intervalDays = Math.min(
      Math.max(previousIntervalDays * 2, 7),
      60,
    );
  }

  const next = new Date(now);
  if (status === "unknown") {
    next.setMinutes(next.getMinutes() + 10);
  } else {
    next.setDate(next.getDate() + intervalDays);
  }

  return { intervalDays, nextReviewAt: next.toISOString() };
}

export function isReviewDue(
  progress: WordProgress | undefined,
  now = new Date(),
): boolean {
  if (!progress?.nextReviewAt) return false;
  return new Date(progress.nextReviewAt).getTime() <= now.getTime();
}

export function formatReviewTime(
  isoDate: string | undefined,
  now = new Date(),
): string {
  if (!isoDate) return "尚未安排";

  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return "尚未安排";

  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return "现在可复习";

  const sameDay =
    target.getFullYear() === now.getFullYear() &&
    target.getMonth() === now.getMonth() &&
    target.getDate() === now.getDate();
  if (sameDay) {
    return `今天 ${String(target.getHours()).padStart(2, "0")}:${String(
      target.getMinutes(),
    ).padStart(2, "0")}`;
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow =
    target.getFullYear() === tomorrow.getFullYear() &&
    target.getMonth() === tomorrow.getMonth() &&
    target.getDate() === tomorrow.getDate();
  if (isTomorrow) {
    return `明天 ${String(target.getHours()).padStart(2, "0")}:${String(
      target.getMinutes(),
    ).padStart(2, "0")}`;
  }

  return `${target.getMonth() + 1} 月 ${target.getDate()} 日`;
}
