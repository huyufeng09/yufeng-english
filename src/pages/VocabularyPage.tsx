import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Award,
  BookOpenCheck,
  Clock3,
  Database,
  Layers3,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { vocabularyWords } from "../data/vocabulary";
import type {
  DailyWord,
  WordProgress,
  WordStatus,
} from "../types";
import { StatCard } from "../components/dashboard/StatCard";
import { Badge } from "../components/ui/Badge";
import { WordStudyCard } from "../components/vocabulary/WordStudyCard";
import {
  WordLibrary,
  type WordFilter,
} from "../components/vocabulary/WordLibrary";

const WORD_FILTERS: WordFilter[] = [
  "all",
  "saved",
  "unmastered",
  "due",
];

function parseWordFilter(value: string | null): WordFilter {
  return WORD_FILTERS.includes(value as WordFilter)
    ? (value as WordFilter)
    : "all";
}

function getWordsForFilter(
  filter: WordFilter,
  savedWords: string[],
  wordProgress: Record<string, WordProgress>,
  dueWordIds: string[],
): DailyWord[] {
  if (filter === "saved") {
    return vocabularyWords.filter((word) => savedWords.includes(word.id));
  }
  if (filter === "unmastered") {
    return vocabularyWords.filter(
      (word) => wordProgress[word.id]?.status !== "mastered",
    );
  }
  if (filter === "due") {
    const byId = new Map(vocabularyWords.map((word) => [word.id, word]));
    return dueWordIds
      .map((id) => byId.get(id))
      .filter((word): word is DailyWord => Boolean(word));
  }
  return vocabularyWords;
}

export function VocabularyPage() {
  const {
    state,
    wordStats,
    dueWordIds,
    getWordProgress,
    recordWordSeen,
    markWordStatus,
    isWordSaved,
    toggleSavedWord,
    updateProfile,
    notify,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const filter = parseWordFilter(searchParams.get("filter"));
  const initialWords = getWordsForFilter(
    filter,
    state.savedWords,
    state.wordProgress,
    dueWordIds,
  );
  const [currentWordId, setCurrentWordId] = useState(
    initialWords[0]?.id ?? vocabularyWords[0].id,
  );
  const [continuous, setContinuous] = useState(false);
  const [sessionMarked, setSessionMarked] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const advanceTimer = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    };
  }, []);

  const currentWord =
    vocabularyWords.find((word) => word.id === currentWordId) ??
    vocabularyWords[0];
  const currentIndex = Math.max(
    0,
    vocabularyWords.findIndex((word) => word.id === currentWord.id),
  );
  const currentProgress = getWordProgress(currentWord.id);
  const saved = isWordSaved(currentWord.id);

  const wordsForFilter = useCallback(
    (nextFilter: WordFilter) =>
      getWordsForFilter(
        nextFilter,
        state.savedWords,
        state.wordProgress,
        dueWordIds,
      ),
    [dueWordIds, state.savedWords, state.wordProgress],
  );

  const filteredWords = useMemo(
    () => wordsForFilter(filter),
    [filter, wordsForFilter],
  );

  const counts = useMemo<Record<WordFilter, number>>(
    () => ({
      all: vocabularyWords.length,
      saved: getWordsForFilter(
        "saved",
        state.savedWords,
        state.wordProgress,
        dueWordIds,
      ).length,
      unmastered: getWordsForFilter(
        "unmastered",
        state.savedWords,
        state.wordProgress,
        dueWordIds,
      ).length,
      due: dueWordIds.length,
    }),
    [dueWordIds, state.savedWords, state.wordProgress],
  );

  useEffect(() => {
    recordWordSeen(currentWord.id);
  }, [currentWord.id, recordWordSeen]);

  const goToWord = (wordId: string) => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    setCurrentWordId(wordId);
  };

  const handleFilter = (nextFilter: WordFilter) => {
    setSearchParams(
      nextFilter === "all" ? {} : { filter: nextFilter },
      { replace: true },
    );
    const nextWords = wordsForFilter(nextFilter);
    if (nextWords.length > 0) {
      const currentIsVisible = nextWords.some(
        (word) => word.id === currentWord.id,
      );
      if (!currentIsVisible) goToWord(nextWords[0].id);
    }
  };

  const clearFilter = () => {
    if (filter !== "all") setSearchParams({}, { replace: true });
  };

  const handlePrev = () => {
    clearFilter();
    const index =
      (currentIndex - 1 + vocabularyWords.length) % vocabularyWords.length;
    goToWord(vocabularyWords[index].id);
  };

  const handleNext = () => {
    clearFilter();
    const index = (currentIndex + 1) % vocabularyWords.length;
    goToWord(vocabularyWords[index].id);
  };

  const handleRandom = () => {
    if (vocabularyWords.length <= 1) return;
    clearFilter();
    setContinuous(false);
    let index = currentIndex;
    while (index === currentIndex) {
      index = Math.floor(Math.random() * vocabularyWords.length);
    }
    goToWord(vocabularyWords[index].id);
  };

  const handleContinuous = () => {
    const nextValue = !continuous;
    setContinuous(nextValue);
    if (nextValue) {
      setSessionMarked(0);
      clearFilter();
      notify("连续学习已开启：标记单词后自动进入下一个。");
    }
  };

  const handleMarkStatus = (status: Exclude<WordStatus, "new">) => {
    const previousWords = filteredWords;
    markWordStatus(currentWord.id, status);
    setSessionMarked((count) => count + 1);

    const remaining = previousWords.filter(
      (word) => word.id !== currentWord.id,
    );

    let message =
      status === "unknown"
        ? `“${currentWord.word}” 已标记为不认识，10 分钟后进入复习。`
        : status === "known"
          ? `“${currentWord.word}” 已标记为认识，已安排下次复习。`
          : `“${currentWord.word}” 已掌握，复习间隔会逐步延长。`;

    if (filter === "due" && remaining.length === 0) {
      message = `“${currentWord.word}” 已完成复习，今天没有其他到期单词。`;
    }
    notify(message);

    let nextWordId: string | undefined;
    if (filter === "due" && remaining.length > 0) {
      nextWordId = remaining[0].id;
    } else if (filter === "unmastered" && remaining.length > 0) {
      nextWordId = remaining[0].id;
    } else if (continuous) {
      const nextIndex = (currentIndex + 1) % vocabularyWords.length;
      nextWordId = vocabularyWords[nextIndex].id;
    }

    if (nextWordId) {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(() => {
        setCurrentWordId(nextWordId!);
      }, 480);
    } else if (continuous) {
      setContinuous(false);
    }
  };

  const handleSave = () => {
    toggleSavedWord(currentWord.id);
    notify(
      saved
        ? `已取消收藏 “${currentWord.word}”`
        : `已收藏 “${currentWord.word}”`,
    );
  };

  const handleAccent = (accent: "uk" | "us") => {
    updateProfile({ pronunciation: accent });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Yufeng / Vocabulary</p>
          <h1 className="mt-2.5 font-serif text-[34px] font-semibold tracking-[-0.035em] text-ink sm:text-[40px]">
            每日单词
          </h1>
          <p className="mt-2 max-w-[650px] text-[12.5px] leading-relaxed text-muted">
            一次只学一个词。听清发音，读懂例句，再决定它是否已经留在你的记忆里。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sage">第二阶段 · 已开放</Badge>
          {continuous ? (
            <Badge tone="peach">连续学习中 · 已标记 {sessionMarked}</Badge>
          ) : null}
          <Badge tone="outline" className="gap-1.5">
            <Database className="size-3" aria-hidden="true" />
            本地保存
          </Badge>
        </div>
      </header>

      <section
        aria-label="单词学习数据"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <StatCard
          icon={BookOpenCheck}
          label="今日学习"
          value={wordStats.todayStudied}
          unit="词"
          hint="今天打开并学习的不同单词"
          tone="sage"
          delay={0}
        />
        <StatCard
          icon={Layers3}
          label="累计学习"
          value={wordStats.totalStudied}
          unit="词"
          hint={`当前内置 ${vocabularyWords.length} 个示例词`}
          tone="mist"
          delay={60}
        />
        <StatCard
          icon={Award}
          label="已掌握"
          value={wordStats.mastered}
          unit="词"
          hint="通过反复复习巩固的词"
          tone="peach"
          delay={120}
        />
        <StatCard
          icon={Clock3}
          label="待复习"
          value={wordStats.dueReview}
          unit="词"
          hint="按间隔重复到期后出现"
          tone="sand"
          delay={180}
        />
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5">
        <div className="min-w-0 xl:col-span-8">
          <WordStudyCard
            word={currentWord}
            progress={currentProgress}
            index={currentIndex}
            total={vocabularyWords.length}
            now={now}
            saved={saved}
            continuous={continuous}
            accent={state.profile.pronunciation}
            onAccentChange={handleAccent}
            onToggleSaved={handleSave}
            onMarkStatus={handleMarkStatus}
            onPrev={handlePrev}
            onNext={handleNext}
            onRandom={handleRandom}
            onToggleContinuous={handleContinuous}
          />
        </div>
        <div className="xl:col-span-4">
          <WordLibrary
            words={filteredWords}
            currentWordId={currentWord.id}
            filter={filter}
            counts={counts}
            now={now}
            onFilterChange={handleFilter}
            onSelectWord={goToWord}
          />
        </div>
      </div>

      <p className="px-1 text-[9.5px] leading-relaxed text-muted">
        发音优先从公开词典获取真实音频；网络不可用时自动降级为浏览器语音。
        当前词库为内置示例内容，你的收藏、状态、学习数量与复习时间都会保存在本机浏览器。
      </p>
    </div>
  );
}
