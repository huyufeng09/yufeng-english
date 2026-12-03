import { useEffect } from "react";
import {
  Award,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Play,
  Repeat2,
  Shuffle,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { usePronunciation } from "../../hooks/usePronunciation";
import { cn } from "../../lib/utils";
import {
  formatReviewTime,
  WORD_STATUS_LABELS,
  WORD_STATUS_TONES,
} from "../../lib/vocabulary";
import type { DailyWord, WordProgress, WordStatus } from "../../types";
import { Badge } from "../ui/Badge";

const statusActions: Array<{
  status: Exclude<WordStatus, "new">;
  label: string;
  icon: typeof X;
  className: string;
}> = [
  {
    status: "unknown",
    label: "不认识",
    icon: X,
    className:
      "border-peach/80 bg-peach-soft/55 text-peach-deep hover:border-peach hover:bg-peach-soft",
  },
  {
    status: "known",
    label: "认识",
    icon: Check,
    className:
      "border-sage/50 bg-sage-soft/70 text-sage-deep hover:border-sage hover:bg-sage-soft",
  },
  {
    status: "mastered",
    label: "已掌握",
    icon: Award,
    className:
      "border-ink bg-ink text-white hover:bg-ink-soft",
  },
];

function highlightWord(example: string, word: string) {
  const parts = example.split(
    new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"),
  );
  return parts.map((part, index) =>
    part.toLowerCase() === word.toLowerCase() ? (
      <span
        key={`${part}-${index}`}
        className="bg-peach-soft/80 px-0.5 font-semibold not-italic text-ink"
      >
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function WordStudyCard({
  word,
  progress,
  index,
  total,
  now,
  saved,
  continuous,
  accent,
  onAccentChange,
  onToggleSaved,
  onMarkStatus,
  onPrev,
  onNext,
  onRandom,
  onToggleContinuous,
}: {
  word: DailyWord;
  progress?: WordProgress;
  index: number;
  total: number;
  now: Date;
  saved: boolean;
  continuous: boolean;
  accent: "uk" | "us";
  onAccentChange: (accent: "uk" | "us") => void;
  onToggleSaved: () => void;
  onMarkStatus: (status: Exclude<WordStatus, "new">) => void;
  onPrev: () => void;
  onNext: () => void;
  onRandom: () => void;
  onToggleContinuous: () => void;
}) {
  const { notify } = useApp();
  const pronunciation = usePronunciation();
  const status = progress?.status ?? "new";

  useEffect(() => {
    return () => pronunciation.stop();
  }, [word.id, pronunciation.stop]);

  const handlePlay = async () => {
    if (pronunciation.playing || pronunciation.loading) {
      pronunciation.stop();
      return;
    }
    const result = await pronunciation.play(word, accent);
    if (!result.ok) {
      notify(result.message ?? "发音暂不可用，请稍后再试。");
    }
  };

  const handleAccent = (nextAccent: "uk" | "us") => {
    pronunciation.stop();
    onAccentChange(nextAccent);
  };

  const handleMark = (nextStatus: Exclude<WordStatus, "new">) => {
    pronunciation.stop();
    onMarkStatus(nextStatus);
  };

  return (
    <section
      className="surface-card relative overflow-hidden p-5 sm:p-6 xl:p-7"
      aria-labelledby="word-study-title"
    >
      <div
        className="pointer-events-none absolute -right-12 -top-14 font-serif text-[210px] italic leading-none text-ink/[0.022]"
        aria-hidden="true"
      >
        Aa
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9px] tracking-[0.16em] text-muted">
            WORD {String(index + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
          <Badge tone="outline">{word.level}</Badge>
          <span className="text-[10px] italic text-muted">
            {word.partOfSpeech}
          </span>
          <Badge tone={WORD_STATUS_TONES[status]}>
            {WORD_STATUS_LABELS[status]}
          </Badge>
        </div>
        <button
          type="button"
          onClick={onToggleSaved}
          className={cn(
            "flex h-9 items-center gap-1.5 rounded-full border px-3 text-[10.5px] font-semibold transition-colors",
            saved
              ? "border-peach bg-peach-soft text-peach-deep"
              : "border-line bg-surface text-muted hover:border-line-strong hover:text-ink",
          )}
          aria-pressed={saved}
          aria-label={saved ? "取消收藏这个词" : "收藏这个词"}
        >
          <Bookmark
            className={cn("size-3.5", saved && "fill-current")}
            aria-hidden="true"
          />
          {saved ? "已收藏" : "收藏"}
        </button>
      </div>

      <div className="relative mt-5">
        <h2
          id="word-study-title"
          className="font-serif text-[clamp(42px,7vw,70px)] font-semibold leading-none tracking-[-0.05em] text-ink"
        >
          {word.word}
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div
            className="flex rounded-full border border-line bg-canvas p-1"
            role="group"
            aria-label="选择发音口音"
          >
            {(
              [
                { id: "uk" as const, label: "UK", phonetic: word.phoneticUk },
                { id: "us" as const, label: "US", phonetic: word.phoneticUs },
              ]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleAccent(item.id)}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[9.5px] transition-all",
                  accent === item.id
                    ? "bg-surface text-ink shadow-soft"
                    : "text-muted hover:text-ink",
                )}
                aria-pressed={accent === item.id}
              >
                <span className="font-semibold">{item.label}</span>
                <span className="text-[8.5px] sm:text-[9.5px]">
                  {item.phonetic}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handlePlay}
            className={cn(
              "flex h-10 items-center gap-2 rounded-full border px-3.5 text-[10.5px] font-semibold transition-all",
              pronunciation.playing || pronunciation.loading
                ? "border-sage bg-sage-soft text-sage-deep"
                : "border-line bg-surface text-ink hover:border-line-strong hover:shadow-soft",
            )}
            aria-label={
              pronunciation.playing ? "停止播放发音" : "播放单词发音"
            }
          >
            {pronunciation.loading ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : pronunciation.playing ? (
              <span className="flex h-3.5 items-center gap-0.5" aria-hidden="true">
                {[0, 1, 2].map((bar) => (
                  <span
                    key={bar}
                    className="h-3 w-0.5 rounded-full bg-sage-deep"
                    style={{
                      animation: `sound-wave 0.8s ${bar * 0.12}s ease-in-out infinite`,
                    }}
                  />
                ))}
              </span>
            ) : (
              <Volume2 className="size-3.5" aria-hidden="true" />
            )}
            {pronunciation.loading
              ? "加载发音…"
              : pronunciation.playing
                ? "停止"
                : "播放发音"}
          </button>

          <span className="text-[9px] text-muted/80">
            {pronunciation.source === "audio"
              ? "在线真人发音"
              : pronunciation.source === "speech"
                ? "浏览器语音"
                : "优先加载在线发音"}
          </span>
        </div>

        <div className="mt-5 grid gap-3 rounded-[16px] bg-canvas/75 p-4 sm:grid-cols-[1.1fr_0.9fr] sm:gap-6">
          <div>
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.17em] text-muted">
              English definition
            </p>
            <p className="mt-1.5 font-serif text-[15px] italic leading-[1.65] text-ink-soft">
              {word.englishDefinition}
            </p>
          </div>
          <div className="border-t border-line pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.17em] text-muted">
              中文释义
            </p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-body">
              {word.chineseDefinition}
            </p>
          </div>
        </div>

        <div className="mt-4 border-l-2 border-peach pl-4">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-peach-deep">
            Example
          </p>
          <p className="mt-1.5 font-serif text-[15.5px] italic leading-[1.7] text-ink-soft">
            “{highlightWord(word.example, word.word)}”
          </p>
          <p className="mt-1 text-[10.5px] text-muted">
            {word.exampleTranslation}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line/80 bg-surface px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
              学习状态
            </span>
            <Badge tone={WORD_STATUS_TONES[status]}>
              {WORD_STATUS_LABELS[status]}
            </Badge>
            <span className="text-[9px] text-muted">
              已复习{" "}
              {(progress?.correctCount ?? 0) +
                (progress?.incorrectCount ?? 0)}{" "}
              次
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-muted">下次复习</span>
            <span className="text-[10.5px] font-semibold text-ink">
              {formatReviewTime(progress?.nextReviewAt, now)}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {statusActions.map((action) => {
            const Icon = action.icon;
            const active = status === action.status;
            return (
              <button
                key={action.status}
                type="button"
                onClick={() => handleMark(action.status)}
                className={cn(
                  "flex h-11 items-center justify-center gap-1.5 rounded-[12px] border text-[11px] font-semibold transition-all hover:-translate-y-0.5",
                  action.className,
                  active && "ring-2 ring-ink/10 ring-offset-1",
                )}
                aria-pressed={active}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onPrev}
            className="flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-3 text-[10px] font-medium text-body transition-colors hover:border-line-strong hover:text-ink"
            aria-label="上一个单词"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
            上一个
          </button>
          <button
            type="button"
            onClick={onNext}
            className="flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-3 text-[10px] font-medium text-body transition-colors hover:border-line-strong hover:text-ink"
            aria-label="下一个单词"
          >
            下一个
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRandom}
            className="flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-[10px] font-medium text-body transition-colors hover:border-line-strong hover:text-ink"
          >
            <Shuffle className="size-3" aria-hidden="true" />
            随机
          </button>
          <button
            type="button"
            onClick={onToggleContinuous}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full border px-3 text-[10px] font-medium transition-colors",
              continuous
                ? "border-sage bg-sage-soft text-sage-deep"
                : "border-line bg-surface text-body hover:border-line-strong hover:text-ink",
            )}
            aria-pressed={continuous}
          >
            {continuous ? (
              <Square className="size-3 fill-current" aria-hidden="true" />
            ) : (
              <Play className="size-3 fill-current" aria-hidden="true" />
            )}
            {continuous ? "退出连续" : "连续学习"}
          </button>
        </div>
        <div className="flex items-center gap-2 text-[9px] text-muted">
          {continuous ? (
            <span className="flex items-center gap-1 text-sage-deep">
              <Repeat2 className="size-3" aria-hidden="true" />
              标记后自动进入下一个
            </span>
          ) : (
            <span>手动切换或随机学习</span>
          )}
          <span className="font-mono">
            {String(index + 1).padStart(2, "0")} / {total}
          </span>
        </div>
      </div>
    </section>
  );
}
