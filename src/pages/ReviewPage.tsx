import { useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  Bookmark,
  Brain,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Target,
  Volume2,
  X,
} from "lucide-react";
import { StatCard } from "../components/dashboard/StatCard";
import { Badge } from "../components/ui/Badge";
import { buttonStyles } from "../components/ui/Button";
import { useApp } from "../context/AppContext";
import { vocabularyWords, getWordById } from "../data/vocabulary";
import { usePronunciation } from "../hooks/usePronunciation";
import {
  formatReviewTime,
  WORD_STATUS_LABELS,
  WORD_STATUS_TONES,
} from "../lib/vocabulary";
import { cn } from "../lib/utils";
import type { WordStatus } from "../types";

type QueueMode = "priority" | "due" | "unknown";

function addUniqueWordIds(target: string[], ids: string[]) {
  ids.forEach((id) => {
    if (!target.includes(id)) target.push(id);
  });
}

export function ReviewPage() {
  const {
    state,
    dueWordIds,
    getWordProgress,
    markWordStatus,
    isWordSaved,
    toggleSavedWord,
    notify,
  } = useApp();
  const [queueMode, setQueueMode] = useState<QueueMode>("priority");
  const [selectedWordId, setSelectedWordId] = useState(
    dueWordIds[0] ?? vocabularyWords[0].id,
  );
  const pronunciation = usePronunciation();

  const byStatus = useMemo(() => {
    const ids: Record<WordStatus, string[]> = {
      new: [],
      unknown: [],
      known: [],
      mastered: [],
    };
    vocabularyWords.forEach((word) => {
      const status = state.wordProgress[word.id]?.status ?? "new";
      ids[status].push(word.id);
    });
    return ids;
  }, [state.wordProgress]);

  const unknownWords = useMemo(
    () =>
      byStatus.unknown
        .map((id) => getWordById(id))
        .filter((word) => Boolean(word)),
    [byStatus.unknown],
  );

  const priorityIds = useMemo(() => {
    const ids: string[] = [];
    addUniqueWordIds(ids, dueWordIds);
    addUniqueWordIds(ids, byStatus.unknown);
    addUniqueWordIds(ids, byStatus.known);
    addUniqueWordIds(ids, byStatus.new);
    addUniqueWordIds(ids, byStatus.mastered);
    return ids;
  }, [byStatus, dueWordIds]);

  const activeIds =
    queueMode === "due"
      ? dueWordIds
      : queueMode === "unknown"
        ? byStatus.unknown
        : priorityIds;
  const navigationIds = activeIds.length > 0 ? activeIds : priorityIds;

  const selectedWord =
    getWordById(selectedWordId) ??
    getWordById(navigationIds[0] ?? priorityIds[0]) ??
    vocabularyWords[0];
  const selectedIndex = Math.max(
    0,
    navigationIds.indexOf(selectedWord.id),
  );
  const progress = getWordProgress(selectedWord.id);
  const saved = isWordSaved(selectedWord.id);
  const studiedCount = Object.keys(state.wordProgress).length;
  const masteryRate =
    studiedCount > 0
      ? Math.round((byStatus.mastered.length / studiedCount) * 100)
      : 0;

  const stageBuckets = useMemo(() => {
    const scheduled = Object.values(state.wordProgress).filter(
      (item) => item.status !== "new",
    );
    return [
      {
        label: "10 分钟",
        count: scheduled.filter(
          (item) => item.status === "unknown" || item.intervalDays === 0,
        ).length,
      },
      {
        label: "1-2 天",
        count: scheduled.filter(
          (item) => item.intervalDays >= 1 && item.intervalDays <= 2,
        ).length,
      },
      {
        label: "3-7 天",
        count: scheduled.filter(
          (item) => item.intervalDays >= 3 && item.intervalDays <= 7,
        ).length,
      },
      {
        label: "8-30 天",
        count: scheduled.filter(
          (item) => item.intervalDays >= 8 && item.intervalDays <= 30,
        ).length,
      },
      {
        label: "30 天+",
        count: scheduled.filter((item) => item.intervalDays > 30).length,
      },
    ];
  }, [state.wordProgress]);

  const selectMode = (mode: QueueMode) => {
    setQueueMode(mode);
    const nextIds =
      mode === "due"
        ? dueWordIds
        : mode === "unknown"
          ? byStatus.unknown
          : priorityIds;
    if (nextIds.length > 0) setSelectedWordId(nextIds[0]);
  };

  const reviewNow = () => {
    const mode =
      dueWordIds.length > 0
        ? "due"
        : byStatus.unknown.length > 0
          ? "unknown"
          : "priority";
    selectMode(mode);
    window.setTimeout(() => {
      document
        .getElementById("review-card")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const goToId = (id: string | undefined) => {
    if (!id) return;
    pronunciation.stop();
    setSelectedWordId(id);
  };

  const goRelative = (offset: number) => {
    if (navigationIds.length === 0) return;
    const nextIndex =
      (selectedIndex + offset + navigationIds.length) %
      navigationIds.length;
    goToId(navigationIds[nextIndex]);
  };

  const mark = (status: Exclude<WordStatus, "new">) => {
    markWordStatus(selectedWord.id, status);
    pronunciation.stop();
    notify(
      status === "unknown"
        ? `“${selectedWord.word}” 回到 10 分钟后复习。`
        : status === "known"
          ? `“${selectedWord.word}” 已安排下一次复习。`
          : `“${selectedWord.word}” 已标记为掌握。`,
    );
    const nextId = navigationIds[selectedIndex + 1] ?? navigationIds[0];
    if (nextId && nextId !== selectedWord.id) {
      window.setTimeout(() => setSelectedWordId(nextId), 450);
    }
  };

  const playWord = async () => {
    if (pronunciation.playing || pronunciation.loading) {
      pronunciation.stop();
      return;
    }
    const result = await pronunciation.play(
      selectedWord,
      state.profile.pronunciation,
    );
    if (!result.ok) {
      notify(result.message ?? "发音暂不可用。");
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Yufeng / Review</p>
          <h1 className="mt-2.5 font-serif text-[34px] font-semibold tracking-[-0.035em] text-ink sm:text-[40px]">
            智能复习
          </h1>
          <p className="mt-2 max-w-[650px] text-[12.5px] leading-relaxed text-muted">
            按遗忘曲线安排复习，优先处理到期单词和错词。所有数据都来自你的本地学习记录。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sage">第四阶段 · 已开放</Badge>
          <Badge tone="outline">基础间隔复习</Badge>
        </div>
      </header>

      <section
        className={cn(
          "relative overflow-hidden rounded-panel p-5 shadow-card sm:p-6",
          dueWordIds.length > 0
            ? "bg-ink text-white"
            : "border border-line bg-surface",
        )}
        aria-label="到期复习提醒"
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-[13px]",
                dueWordIds.length > 0
                  ? "bg-peach/15 text-peach"
                  : "bg-sage-soft text-sage-deep",
              )}
            >
              <CalendarClock className="size-[18px]" aria-hidden="true" />
            </span>
            <div>
              <p
                className={cn(
                  "text-[9px] font-semibold uppercase tracking-[0.16em]",
                  dueWordIds.length > 0 ? "text-peach" : "text-muted",
                )}
              >
                Due reminder
              </p>
              <h2
                className={cn(
                  "mt-1 font-serif text-[21px] font-medium tracking-[-0.02em]",
                  dueWordIds.length > 0 ? "text-white" : "text-ink",
                )}
              >
                {dueWordIds.length > 0
                  ? `${dueWordIds.length} 个单词已到复习时间`
                  : "今天没有到期单词"}
              </h2>
              <p
                className={cn(
                  "mt-1 text-[10px] leading-relaxed",
                  dueWordIds.length > 0 ? "text-white/45" : "text-muted",
                )}
              >
                {dueWordIds.length > 0
                  ? "先复习到期内容，再继续学习新词，记忆会更稳。"
                  : unknownWords.length > 0
                    ? `还有 ${unknownWords.length} 个错词可以主动巩固。`
                    : "按计划复习即可，不需要额外加量。"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={reviewNow}
            className={buttonStyles({
              variant: dueWordIds.length > 0 ? "soft" : "primary",
              size: "sm",
              className:
                dueWordIds.length > 0
                  ? "bg-peach text-ink hover:bg-[#f1c9b5]"
                  : "",
            })}
          >
            {dueWordIds.length > 0
              ? "开始复习"
              : byStatus.unknown.length > 0
                ? "巩固错词"
                : "继续复习"}
          </button>
        </div>
      </section>

      <section
        aria-label="复习数据概览"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <StatCard
          icon={CalendarClock}
          label="待复习"
          value={dueWordIds.length}
          unit="词"
          hint="已到下次复习时间"
          tone="peach"
          delay={0}
        />
        <StatCard
          icon={AlertCircle}
          label="错词"
          value={byStatus.unknown.length}
          unit="词"
          hint="标记为不认识的单词"
          tone="sand"
          delay={60}
        />
        <StatCard
          icon={Award}
          label="已掌握"
          value={byStatus.mastered.length}
          unit="词"
          hint="复习间隔已延长"
          tone="sage"
          delay={120}
        />
        <StatCard
          icon={Target}
          label="掌握度"
          value={masteryRate}
          unit="%"
          hint="已掌握 / 已学习词汇"
          tone="mist"
          delay={180}
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-12 xl:gap-5">
        <section
          id="review-card"
          className="surface-card scroll-mt-24 p-5 sm:p-6 xl:col-span-8"
          aria-labelledby="review-word-title"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[9px] tracking-[0.14em] text-muted">
                REVIEW {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                {String(navigationIds.length).padStart(2, "0")}
              </span>
              <Badge tone="outline">{selectedWord.level}</Badge>
              <span className="text-[10px] italic text-muted">
                {selectedWord.partOfSpeech}
              </span>
              <Badge
                tone={WORD_STATUS_TONES[progress?.status ?? "new"]}
              >
                {WORD_STATUS_LABELS[progress?.status ?? "new"]}
              </Badge>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleSavedWord(selectedWord.id);
                notify(
                  saved
                    ? `已取消收藏 “${selectedWord.word}”`
                    : `已收藏 “${selectedWord.word}”`,
                );
              }}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full border px-3 text-[9.5px] font-semibold transition-colors",
                saved
                  ? "border-peach bg-peach-soft text-peach-deep"
                  : "border-line text-muted hover:text-ink",
              )}
              aria-pressed={saved}
            >
              <Bookmark
                className={cn("size-3.5", saved && "fill-current")}
                aria-hidden="true"
              />
              {saved ? "已收藏" : "收藏"}
            </button>
          </div>

          <div className="mt-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="review-word-title"
                  className="font-serif text-[clamp(38px,5vw,58px)] font-semibold leading-none tracking-[-0.05em] text-ink"
                >
                  {selectedWord.word}
                </h2>
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-muted">
                  <span>UK {selectedWord.phoneticUk}</span>
                  <span>US {selectedWord.phoneticUs}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={playWord}
                className={cn(
                  "flex h-10 items-center gap-2 rounded-full border px-3.5 text-[10px] font-semibold transition-colors",
                  pronunciation.playing
                    ? "border-sage bg-sage-soft text-sage-deep"
                    : "border-line text-ink hover:border-line-strong",
                )}
                aria-label={
                  pronunciation.playing ? "停止发音" : "播放单词发音"
                }
              >
                {pronunciation.loading ? (
                  <Loader2
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Volume2 className="size-3.5" aria-hidden="true" />
                )}
                {pronunciation.loading
                  ? "加载中"
                  : pronunciation.playing
                    ? "停止"
                    : "发音"}
              </button>
            </div>

            <div className="mt-5 grid gap-3 rounded-[15px] bg-canvas/75 p-4 sm:grid-cols-2">
              <div>
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                  English definition
                </p>
                <p className="mt-1.5 font-serif text-[14.5px] italic leading-[1.65] text-ink-soft">
                  {selectedWord.englishDefinition}
                </p>
              </div>
              <div className="border-t border-line pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                  中文释义
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-body">
                  {selectedWord.chineseDefinition}
                </p>
              </div>
            </div>

            <div className="mt-4 border-l-2 border-peach pl-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-peach-deep">
                Example
              </p>
              <p className="mt-1.5 font-serif text-[14.5px] italic leading-[1.7] text-ink-soft">
                {selectedWord.example}
              </p>
              <p className="mt-1 text-[10px] text-muted">
                {selectedWord.exampleTranslation}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[11px] bg-canvas/70 px-3 py-2.5">
              <span className="text-[9px] text-muted">
                复习次数{" "}
                <strong className="font-semibold text-ink">
                  {(progress?.correctCount ?? 0) +
                    (progress?.incorrectCount ?? 0)}
                </strong>
              </span>
              <span className="text-[9px] text-muted">
                下次复习{" "}
                <strong className="font-semibold text-ink">
                  {formatReviewTime(progress?.nextReviewAt)}
                </strong>
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                {
                  status: "unknown" as const,
                  label: "不认识",
                  icon: X,
                  className:
                    "border-peach/80 bg-peach-soft/55 text-peach-deep hover:bg-peach-soft",
                },
                {
                  status: "known" as const,
                  label: "认识",
                  icon: Check,
                  className:
                    "border-sage/50 bg-sage-soft/70 text-sage-deep hover:bg-sage-soft",
                },
                {
                  status: "mastered" as const,
                  label: "已掌握",
                  icon: Award,
                  className:
                    "border-ink bg-ink text-white hover:bg-ink-soft",
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.status}
                    type="button"
                    onClick={() => mark(action.status)}
                    className={cn(
                      "flex h-10 items-center justify-center gap-1.5 rounded-[11px] border text-[10.5px] font-semibold transition-all hover:-translate-y-0.5",
                      action.className,
                      progress?.status === action.status &&
                        "ring-2 ring-ink/10 ring-offset-1",
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                    {action.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => goRelative(-1)}
              className="flex h-8 items-center gap-1 rounded-full border border-line px-3 text-[10px] text-body transition-colors hover:border-line-strong hover:text-ink"
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
              上一个
            </button>
            <span className="text-[9px] text-muted">
              队列按到期 → 错词 → 待巩固排序
            </span>
            <button
              type="button"
              onClick={() => goRelative(1)}
              className="flex h-8 items-center gap-1 rounded-full border border-line px-3 text-[10px] text-body transition-colors hover:border-line-strong hover:text-ink"
            >
              下一个
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>

        <div className="space-y-4 xl:col-span-4">
          <section
            className="surface-card p-5 sm:p-6"
            aria-labelledby="forgetting-curve-title"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="forgetting-curve-title"
                  className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
                >
                  遗忘曲线
                </h2>
                <p className="mt-0.5 text-[9.5px] text-muted">
                  复习间隔会随掌握程度逐步延长
                </p>
              </div>
              <Brain className="size-4 text-sage-deep" aria-hidden="true" />
            </div>
            <svg
              viewBox="0 0 320 120"
              className="mt-4 w-full"
              role="img"
              aria-label="记忆保持率随时间下降并在复习后回升的示意曲线"
            >
              <path
                d="M8 18H312M8 58H312M8 98H312"
                stroke="#E7E4DB"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <path
                d="M8 18C38 34 58 64 88 78C120 92 150 98 178 100C218 103 254 104 312 105"
                fill="none"
                stroke="#E9BDA6"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M88 78C100 56 122 48 142 46C168 44 192 52 214 56C248 62 278 66 312 68"
                fill="none"
                stroke="#83A995"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="4 4"
              />
              {[8, 88, 142, 214, 312].map((x, index) => (
                <circle
                  key={x}
                  cx={x}
                  cy={[18, 78, 46, 56, 68][index]}
                  r="3"
                  fill={index === 0 ? "#E9BDA6" : "#83A995"}
                  stroke="#FFFDFC"
                  strokeWidth="1.5"
                />
              ))}
              <text x="8" y="116" fontSize="7" fill="#929795">
                学习
              </text>
              <text x="78" y="116" fontSize="7" fill="#929795">
                10 分钟
              </text>
              <text x="134" y="116" fontSize="7" fill="#929795">
                1 天
              </text>
              <text x="206" y="116" fontSize="7" fill="#929795">
                7 天
              </text>
              <text x="290" y="116" fontSize="7" fill="#929795">
                30 天+
              </text>
            </svg>
            <div className="mt-3 grid grid-cols-5 gap-1">
              {stageBuckets.map((stage) => (
                <div key={stage.label} className="text-center">
                  <p className="font-serif text-[16px] font-semibold text-ink">
                    {stage.count}
                  </p>
                  <p className="mt-0.5 text-[7.5px] text-muted">
                    {stage.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section
            className="surface-card flex flex-col p-5 sm:p-6"
            aria-labelledby="review-queue-title"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="review-queue-title"
                  className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
                >
                  复习队列
                </h2>
                <p className="mt-0.5 text-[9.5px] text-muted">
                  点击单词即可切换复习卡
                </p>
              </div>
              <Badge tone="outline">{priorityIds.length} 词</Badge>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-[12px] bg-canvas p-1.5">
              {[
                { id: "priority" as const, label: "优先", count: priorityIds.length },
                { id: "due" as const, label: "到期", count: dueWordIds.length },
                { id: "unknown" as const, label: "错词", count: byStatus.unknown.length },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectMode(item.id)}
                  className={cn(
                    "flex h-7 items-center justify-center gap-1 rounded-[8px] text-[9px] font-semibold transition-colors",
                    queueMode === item.id
                      ? "bg-surface text-ink shadow-soft"
                      : "text-muted hover:text-ink",
                  )}
                  aria-pressed={queueMode === item.id}
                >
                  {item.label}
                  <span className="text-[8px] opacity-60">{item.count}</span>
                </button>
              ))}
            </div>

            <ul className="no-scrollbar mt-2 max-h-[290px] space-y-0.5 overflow-y-auto">
              {navigationIds.length > 0 ? (
                navigationIds.map((id) => {
                  const word = getWordById(id);
                  if (!word) return null;
                  const itemProgress = getWordProgress(id);
                  const status = itemProgress?.status ?? "new";
                  const active = id === selectedWord.id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => goToId(id)}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-[10px] border px-2.5 py-2 text-left transition-colors",
                          active
                            ? "border-line bg-canvas"
                            : "border-transparent hover:bg-canvas/70",
                        )}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-serif text-[14px] font-semibold text-ink">
                            {word.word}
                          </span>
                          <span className="mt-0.5 block truncate text-[8.5px] text-muted">
                            {formatReviewTime(itemProgress?.nextReviewAt)}
                          </span>
                        </span>
                        <Badge
                          tone={WORD_STATUS_TONES[status]}
                          className="h-5 px-2 text-[8px]"
                        >
                          {WORD_STATUS_LABELS[status]}
                        </Badge>
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="px-3 py-8 text-center text-[10px] text-muted">
                  这个队列暂时没有单词。
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>

      <p className="px-1 text-[9.5px] leading-relaxed text-muted">
        复习间隔：不认识 10 分钟后再次出现；认识从 1 天起逐步延长；已掌握从 7 天起逐步延长。到期提醒和掌握度均根据本机真实数据计算。
      </p>
    </div>
  );
}
