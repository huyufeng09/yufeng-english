import type {
  ListeningAttempt,
  ListeningTrack,
} from "../types";

export function getTrackAudioSrc(trackId: string): string {
  return `audio/${trackId}.wav`;
}

export function getSentenceAudioSrc(
  trackId: string,
  sentenceIndex: number,
): string {
  return `audio/${trackId}-s${sentenceIndex + 1}.wav`;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const rounded = Math.floor(seconds);
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`;
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[—–]/g, " ")
    .replace(/[^\p{L}\p{N}'\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function scoreDictation(
  input: string,
  answer: string,
): {
  accuracy: number;
  correctWords: number;
  totalWords: number;
  isCorrect: boolean;
} {
  const inputWords = normalizeText(input).split(" ").filter(Boolean);
  const answerWords = normalizeText(answer).split(" ").filter(Boolean);

  if (answerWords.length === 0) {
    return { accuracy: 0, correctWords: 0, totalWords: 0, isCorrect: false };
  }

  const table = Array.from({ length: inputWords.length + 1 }, () =>
    Array<number>(answerWords.length + 1).fill(0),
  );

  for (let row = 1; row <= inputWords.length; row += 1) {
    for (let column = 1; column <= answerWords.length; column += 1) {
      table[row][column] =
        inputWords[row - 1] === answerWords[column - 1]
          ? table[row - 1][column - 1] + 1
          : Math.max(table[row - 1][column], table[row][column - 1]);
    }
  }

  const correctWords = table[inputWords.length][answerWords.length];
  const accuracy = Math.round((correctWords / answerWords.length) * 100);
  return {
    accuracy,
    correctWords,
    totalWords: answerWords.length,
    isCorrect: accuracy >= 90,
  };
}

export interface TrackListeningStats {
  practiceCount: number;
  comprehensionAttempts: number;
  dictationAttempts: number;
  comprehensionAccuracy: number | null;
  dictationAccuracy: number | null;
  overallAccuracy: number | null;
  correctItemIds: string[];
  totalItems: number;
  progress: number;
  completed: boolean;
}

function averageAccuracy(attempts: ListeningAttempt[]): number | null {
  if (attempts.length === 0) return null;
  const total = attempts.reduce((sum, attempt) => {
    if (attempt.total <= 0) return sum;
    return sum + attempt.score / attempt.total;
  }, 0);
  return Math.round((total / attempts.length) * 100);
}

export function getTrackListeningStats(
  track: ListeningTrack,
  allAttempts: ListeningAttempt[],
): TrackListeningStats {
  const attempts = allAttempts.filter(
    (attempt) => attempt.trackId === track.id,
  );
  const comprehension = attempts.filter(
    (attempt) => attempt.mode === "comprehension",
  );
  const dictation = attempts.filter(
    (attempt) => attempt.mode === "dictation",
  );
  const correctItemIds = [
    ...new Set(attempts.flatMap((attempt) => attempt.correctItemIds)),
  ];
  const totalItems = track.questions.length + track.dictation.length;

  return {
    practiceCount: attempts.length,
    comprehensionAttempts: comprehension.length,
    dictationAttempts: dictation.length,
    comprehensionAccuracy: averageAccuracy(comprehension),
    dictationAccuracy: averageAccuracy(dictation),
    overallAccuracy: averageAccuracy(attempts),
    correctItemIds,
    totalItems,
    progress:
      totalItems > 0
        ? Math.round((correctItemIds.length / totalItems) * 100)
        : 0,
    completed: totalItems > 0 && correctItemIds.length >= totalItems,
  };
}
