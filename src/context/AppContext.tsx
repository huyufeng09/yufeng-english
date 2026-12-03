import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2 } from "lucide-react";
import { learningTasks } from "../data/content";
import { vocabularyWords } from "../data/vocabulary";
import {
  daysBetween,
  getLastNDays,
  toDateKey,
} from "../lib/utils";
import {
  calculateReviewSchedule,
  createWordProgress,
  isReviewDue,
} from "../lib/vocabulary";
import type {
  DailyActivity,
  DashboardStats,
  DayProgress,
  ListeningAttempt,
  PersistedLearningState,
  ReadingRecord,
  TaskId,
  UserProfile,
  VocabularyStats,
  WordActivity,
  WordProgress,
  WordStatus,
} from "../types";

const STORAGE_KEY = "yufeng-english:learning:v1";

interface ToastState {
  id: number;
  message: string;
}

interface AppContextValue {
  state: PersistedLearningState;
  today: string;
  todayProgress: DayProgress;
  weeklyActivity: DailyActivity[];
  stats: DashboardStats;
  isTaskDone: (taskId: TaskId) => boolean;
  toggleTask: (taskId: TaskId) => void;
  isWordSaved: (wordId: string) => boolean;
  toggleSavedWord: (wordId: string) => void;
  isWordMastered: (wordId: string) => boolean;
  toggleMasteredWord: (wordId: string) => void;
  getWordProgress: (wordId: string) => WordProgress | undefined;
  recordWordSeen: (wordId: string) => void;
  markWordStatus: (
    wordId: string,
    status: Exclude<WordStatus, "new">,
  ) => void;
  todayWordActivity: WordActivity;
  dueWordIds: string[];
  wordStats: VocabularyStats;
  listeningAttempts: ListeningAttempt[];
  recordListeningAttempt: (
    attempt: Omit<ListeningAttempt, "id" | "createdAt">,
  ) => void;
  readingRecords: Record<string, ReadingRecord>;
  recordReadingResult: (
    articleId: string,
    score: number,
    total: number,
  ) => void;
  updateProfile: (changes: Partial<UserProfile>) => void;
  resetProgress: () => void;
  notify: (message: string) => void;
}

const defaultProfile: UserProfile = {
  name: "胡裕丰",
  dailyGoal: learningTasks.length,
  focusMinutes: 36,
  reminder: true,
  pronunciation: "us",
};

function createDefaultState(): PersistedLearningState {
  return {
    profile: defaultProfile,
    days: {},
    savedWords: [],
    masteredWords: [],
    studiedWords: [],
    wordProgress: {},
    wordActivity: {},
    listeningAttempts: [],
    readingRecords: {},
    streak: { lastDate: "", count: 0 },
    createdAt: new Date().toISOString(),
  };
}

function migrateWordState(
  state: PersistedLearningState,
): PersistedLearningState {
  const wordProgress = { ...state.wordProgress };
  const studiedWords = new Set(state.studiedWords);
  const seedDate = new Date(state.createdAt);
  const validSeed = Number.isNaN(seedDate.getTime())
    ? new Date()
    : seedDate;

  state.masteredWords.forEach((wordId) => {
    studiedWords.add(wordId);
    if (!wordProgress[wordId]) {
      wordProgress[wordId] = {
        ...createWordProgress(wordId, validSeed),
        status: "mastered",
        intervalDays: 7,
        nextReviewAt: new Date(
          Date.now() + 7 * 86_400_000,
        ).toISOString(),
      };
    }
  });

  Object.keys(wordProgress).forEach((wordId) => studiedWords.add(wordId));

  return {
    ...state,
    studiedWords: [...studiedWords],
    wordProgress,
  };
}

function loadState(): PersistedLearningState {
  const fallback = createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedLearningState>;
    const merged: PersistedLearningState = {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...parsed.profile },
      days: parsed.days ?? {},
      savedWords: Array.isArray(parsed.savedWords) ? parsed.savedWords : [],
      masteredWords: Array.isArray(parsed.masteredWords)
        ? parsed.masteredWords
        : [],
      studiedWords: Array.isArray(parsed.studiedWords)
        ? parsed.studiedWords
        : [],
      wordProgress:
        parsed.wordProgress && typeof parsed.wordProgress === "object"
          ? parsed.wordProgress
          : {},
      wordActivity:
        parsed.wordActivity && typeof parsed.wordActivity === "object"
          ? parsed.wordActivity
          : {},
      listeningAttempts: Array.isArray(parsed.listeningAttempts)
        ? parsed.listeningAttempts
        : [],
      readingRecords:
        parsed.readingRecords && typeof parsed.readingRecords === "object"
          ? parsed.readingRecords
          : {},
      streak: parsed.streak ?? fallback.streak,
      createdAt: parsed.createdAt ?? fallback.createdAt,
    };
    return migrateWordState(merged);
  } catch {
    return fallback;
  }
}

function addUnique(values: string[], value: string): string[] {
  return values.includes(value) ? values : [...values, value];
}

function applyWordSeen(
  state: PersistedLearningState,
  wordId: string,
  now = new Date(),
): PersistedLearningState {
  const timestamp = now.toISOString();
  const date = toDateKey(now);
  const existing = state.wordProgress[wordId];
  const progress: WordProgress = existing
    ? {
        ...existing,
        seenCount: existing.seenCount + 1,
        lastSeenAt: timestamp,
      }
    : createWordProgress(wordId, now);
  const activity = state.wordActivity[date] ?? {
    studiedWordIds: [],
    reviewedWordIds: [],
  };

  return {
    ...state,
    studiedWords: addUnique(state.studiedWords, wordId),
    wordProgress: { ...state.wordProgress, [wordId]: progress },
    wordActivity: {
      ...state.wordActivity,
      [date]: {
        ...activity,
        studiedWordIds: addUnique(activity.studiedWordIds, wordId),
      },
    },
  };
}

function applyWordStatus(
  state: PersistedLearningState,
  wordId: string,
  status: Exclude<WordStatus, "new">,
  now = new Date(),
): PersistedLearningState {
  const timestamp = now.toISOString();
  const date = toDateKey(now);
  const existing =
    state.wordProgress[wordId] ?? createWordProgress(wordId, now);
  const schedule = calculateReviewSchedule(
    status,
    existing.intervalDays,
    now,
  );
  const updated: WordProgress = {
    ...existing,
    status,
    lastSeenAt: timestamp,
    lastReviewedAt: timestamp,
    nextReviewAt: schedule.nextReviewAt,
    intervalDays: schedule.intervalDays,
    correctCount:
      existing.correctCount + (status === "unknown" ? 0 : 1),
    incorrectCount:
      existing.incorrectCount + (status === "unknown" ? 1 : 0),
  };
  const activity = state.wordActivity[date] ?? {
    studiedWordIds: [],
    reviewedWordIds: [],
  };
  const masteredWords =
    status === "mastered"
      ? addUnique(state.masteredWords, wordId)
      : state.masteredWords.filter((id) => id !== wordId);

  return {
    ...state,
    studiedWords: addUnique(state.studiedWords, wordId),
    masteredWords,
    wordProgress: { ...state.wordProgress, [wordId]: updated },
    wordActivity: {
      ...state.wordActivity,
      [date]: {
        studiedWordIds: addUnique(activity.studiedWordIds, wordId),
        reviewedWordIds: addUnique(activity.reviewedWordIds, wordId),
      },
    },
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedLearningState>(loadState);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [clock, setClock] = useState(() => new Date());
  const toastTimer = useRef<number | null>(null);

  const today = toDateKey(clock);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The app remains usable if storage is unavailable.
    }
  }, [state]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const notify = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 2600);
  }, []);

  const todayProgress = useMemo<DayProgress>(
    () => state.days[today] ?? { completedTaskIds: [], minutes: 0 },
    [state.days, today],
  );

  const toggleTask = useCallback(
    (taskId: TaskId) => {
      const task = learningTasks.find((item) => item.id === taskId);
      if (!task) return;

      setState((current) => {
        const currentDay = current.days[today] ?? {
          completedTaskIds: [],
          minutes: 0,
        };
        const wasDone = currentDay.completedTaskIds.includes(taskId);
        const completedTaskIds = wasDone
          ? currentDay.completedTaskIds.filter((id) => id !== taskId)
          : [...currentDay.completedTaskIds, taskId];
        const minutes = Math.max(
          0,
          currentDay.minutes + (wasDone ? -task.minutes : task.minutes),
        );

        let streak = current.streak;
        if (!wasDone && current.streak.lastDate !== today) {
          const gap = current.streak.lastDate
            ? daysBetween(current.streak.lastDate, today)
            : null;
          streak = {
            lastDate: today,
            count: gap === 1 ? current.streak.count + 1 : 1,
          };
        }

        return {
          ...current,
          days: {
            ...current.days,
            [today]: { completedTaskIds, minutes },
          },
          streak,
        };
      });
    },
    [today],
  );

  const isTaskDone = useCallback(
    (taskId: TaskId) => todayProgress.completedTaskIds.includes(taskId),
    [todayProgress.completedTaskIds],
  );

  const toggleSavedWord = useCallback((wordId: string) => {
    setState((current) => {
      const exists = current.savedWords.includes(wordId);
      return {
        ...current,
        savedWords: exists
          ? current.savedWords.filter((id) => id !== wordId)
          : [...current.savedWords, wordId],
      };
    });
  }, []);

  const getWordProgress = useCallback(
    (wordId: string) => state.wordProgress[wordId],
    [state.wordProgress],
  );

  const recordWordSeen = useCallback((wordId: string) => {
    setState((current) => applyWordSeen(current, wordId));
  }, []);

  const markWordStatus = useCallback(
    (wordId: string, status: Exclude<WordStatus, "new">) => {
      setState((current) => applyWordStatus(current, wordId, status));
    },
    [],
  );

  const recordListeningAttempt = useCallback(
    (attempt: Omit<ListeningAttempt, "id" | "createdAt">) => {
      setState((current) => {
        const nextAttempt: ListeningAttempt = {
          ...attempt,
          id: `listening-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...current,
          listeningAttempts: [
            ...current.listeningAttempts,
            nextAttempt,
          ].slice(-300),
        };
      });
    },
    [],
  );

  const recordReadingResult = useCallback(
    (articleId: string, score: number, total: number) => {
      setState((current) => {
        const existing = current.readingRecords[articleId];
        const record: ReadingRecord = {
          articleId,
          attempts: (existing?.attempts ?? 0) + 1,
          bestScore: Math.max(existing?.bestScore ?? 0, score),
          lastScore: score,
          total,
          lastReadAt: new Date().toISOString(),
          completed: true,
        };
        return {
          ...current,
          readingRecords: {
            ...current.readingRecords,
            [articleId]: record,
          },
        };
      });
    },
    [],
  );

  const toggleMasteredWord = useCallback((wordId: string) => {
    setState((current) => {
      const isMastered =
        current.masteredWords.includes(wordId) ||
        current.wordProgress[wordId]?.status === "mastered";
      return applyWordStatus(
        current,
        wordId,
        isMastered ? "known" : "mastered",
      );
    });
  }, []);

  const updateProfile = useCallback((changes: Partial<UserProfile>) => {
    setState((current) => ({
      ...current,
      profile: { ...current.profile, ...changes },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((current) => ({
      ...createDefaultState(),
      profile: current.profile,
      createdAt: current.createdAt,
    }));
  }, []);

  const weeklyActivity = useMemo<DailyActivity[]>(() => {
    return getLastNDays(7).map((date) => {
      const key = toDateKey(date);
      const day = state.days[key];
      return {
        date: key,
        label: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][
          date.getDay()
        ],
        shortLabel: String(date.getDate()),
        minutes: day?.minutes ?? 0,
        completed: day?.completedTaskIds.length ?? 0,
        isToday: key === today,
      };
    });
  }, [state.days, today]);

  const stats = useMemo<DashboardStats>(() => {
    const activeStreak =
      state.streak.lastDate &&
      daysBetween(state.streak.lastDate, today) <= 1
        ? state.streak.count
        : 0;
    return {
      streak: activeStreak,
      masteredWords: state.masteredWords.length,
      todayMinutes: todayProgress.minutes,
      weekCompleted: weeklyActivity.reduce(
        (total, day) => total + day.completed,
        0,
      ),
      weekMinutes: weeklyActivity.reduce(
        (total, day) => total + day.minutes,
        0,
      ),
    };
  }, [
    state.masteredWords.length,
    state.streak,
    today,
    todayProgress.minutes,
    weeklyActivity,
  ]);

  const todayWordActivity = useMemo<WordActivity>(
    () =>
      state.wordActivity[today] ?? {
        studiedWordIds: [],
        reviewedWordIds: [],
      },
    [state.wordActivity, today],
  );

  const dueWordIds = useMemo(
    () =>
      vocabularyWords
        .filter((word) =>
          isReviewDue(state.wordProgress[word.id], clock),
        )
        .sort((a, b) => {
          const first = state.wordProgress[a.id]?.nextReviewAt ?? "";
          const second = state.wordProgress[b.id]?.nextReviewAt ?? "";
          return first.localeCompare(second);
        })
        .map((word) => word.id),
    [clock, state.wordProgress],
  );

  const wordStats = useMemo<VocabularyStats>(
    () => ({
      todayStudied: todayWordActivity.studiedWordIds.length,
      totalStudied: state.studiedWords.length,
      mastered: state.masteredWords.length,
      dueReview: dueWordIds.length,
      saved: state.savedWords.length,
      unknown: vocabularyWords.filter(
        (word) => state.wordProgress[word.id]?.status === "unknown",
      ).length,
    }),
    [
      dueWordIds.length,
      state.masteredWords.length,
      state.savedWords.length,
      state.studiedWords.length,
      state.wordProgress,
      todayWordActivity.studiedWordIds.length,
    ],
  );

  const value: AppContextValue = {
    state,
    today,
    todayProgress,
    weeklyActivity,
    stats,
    isTaskDone,
    toggleTask,
    isWordSaved: (wordId) => state.savedWords.includes(wordId),
    toggleSavedWord,
    isWordMastered: (wordId) => state.masteredWords.includes(wordId),
    toggleMasteredWord,
    getWordProgress,
    recordWordSeen,
    markWordStatus,
    todayWordActivity,
    dueWordIds,
    wordStats,
    listeningAttempts: state.listeningAttempts,
    recordListeningAttempt,
    readingRecords: state.readingRecords,
    recordReadingResult,
    updateProfile,
    resetProgress,
    notify,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4"
      >
        {toast ? (
          <div
            key={toast.id}
            className="flex items-center gap-2.5 rounded-full border border-white/10 bg-ink px-5 py-3 text-[13px] font-medium text-white shadow-float animate-[fade-up_.3s_ease-out_both]"
          >
            <CheckCircle2 className="size-4 text-sage" aria-hidden="true" />
            {toast.message}
          </div>
        ) : null}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return context;
}
