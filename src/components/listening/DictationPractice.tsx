import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Headphones,
  Lightbulb,
  PencilLine,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  getSentenceAudioSrc,
  scoreDictation,
} from "../../lib/listening";
import { cn } from "../../lib/utils";
import type { ListeningTrack } from "../../types";
import { Badge } from "../ui/Badge";
import { buttonStyles } from "../ui/Button";

interface DictationResult {
  accuracy: number;
  correctWords: number;
  totalWords: number;
  isCorrect: boolean;
}

export function DictationPractice({
  track,
  completedItemIds,
  playingKey,
  onPlayClip,
}: {
  track: ListeningTrack;
  completedItemIds: string[];
  playingKey: string | null;
  onPlayClip: (src: string, key: string) => void;
}) {
  const { recordListeningAttempt, notify } = useApp();
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<DictationResult | null>(null);
  const [showHint, setShowHint] = useState(false);

  const item = track.dictation[index];
  const sentenceIndex = track.sentences.findIndex(
    (sentence) => sentence.id === item.sentenceId,
  );
  const sentence = track.sentences[sentenceIndex];
  const clipKey = `dictation-${item.id}`;
  const isPlaying = playingKey === clipKey;

  useEffect(() => {
    setInput("");
    setResult(null);
    setShowHint(false);
  }, [index, track.id]);

  const handleCheck = () => {
    if (!input.trim() || result) return;
    const nextResult = scoreDictation(input, item.answer);
    setResult(nextResult);
    recordListeningAttempt({
      trackId: track.id,
      mode: "dictation",
      score: nextResult.correctWords,
      total: nextResult.totalWords,
      correctItemIds: nextResult.isCorrect ? [item.id] : [],
    });
    notify(
      nextResult.isCorrect
        ? `听写正确率 ${nextResult.accuracy}%，这一句已掌握。`
        : `听写正确率 ${nextResult.accuracy}%，对照答案再听一遍。`,
    );
  };

  const handleRetry = () => {
    setInput("");
    setResult(null);
  };

  return (
    <section
      id="dictation-practice"
      className="surface-card scroll-mt-24 p-5 sm:p-6"
      aria-labelledby="dictation-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-[10px] bg-peach-soft text-peach-deep">
            <PencilLine className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="dictation-title"
              className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
            >
              听写练习
            </h2>
            <p className="text-[9.5px] text-muted">
              听一句，写一句，再对照答案
            </p>
          </div>
        </div>
        <Badge tone="outline">
          {index + 1} / {track.dictation.length}
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {track.dictation.map((entry, entryIndex) => {
          const completed = completedItemIds.includes(entry.id);
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setIndex(entryIndex)}
              className={cn(
                "flex h-7 items-center gap-1 rounded-full border px-2.5 text-[9px] font-medium transition-colors",
                entryIndex === index
                  ? "border-ink bg-ink text-white"
                  : completed
                    ? "border-sage/40 bg-sage-soft/60 text-sage-deep"
                    : "border-line bg-surface text-muted hover:text-ink",
              )}
              aria-pressed={entryIndex === index}
            >
              {completed ? (
                <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
              ) : null}
              第 {entryIndex + 1} 句
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-[14px] bg-canvas/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
            Dictation {String(index + 1).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onPlayClip(
                  getSentenceAudioSrc(track.id, sentenceIndex),
                  clipKey,
                )
              }
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full border px-3 text-[9.5px] font-semibold transition-colors",
                isPlaying
                  ? "border-sage bg-sage-soft text-sage-deep"
                  : "border-line bg-surface text-ink hover:border-line-strong",
              )}
            >
              {isPlaying ? (
                <Square className="size-2.5 fill-current" aria-hidden="true" />
              ) : (
                <Play className="size-2.5 fill-current" aria-hidden="true" />
              )}
              {isPlaying ? "停止" : "播放本句"}
            </button>
            <button
              type="button"
              onClick={() => setShowHint((value) => !value)}
              className={cn(
                "flex h-8 items-center gap-1 rounded-full px-2.5 text-[9px] transition-colors",
                showHint
                  ? "bg-peach-soft text-peach-deep"
                  : "text-muted hover:text-ink",
              )}
              aria-expanded={showHint}
            >
              <Lightbulb className="size-3" aria-hidden="true" />
              提示
            </button>
          </div>
        </div>

        {showHint ? (
          <p className="mt-2 rounded-[9px] bg-peach-soft/50 px-2.5 py-1.5 text-[9.5px] text-peach-deep">
            {item.hint}
          </p>
        ) : null}

        <label htmlFor={`dictation-input-${item.id}`} className="sr-only">
          输入你听到的英文句子
        </label>
        <textarea
          id={`dictation-input-${item.id}`}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={Boolean(result)}
          rows={3}
          placeholder="写下你听到的句子…"
          className="mt-3 w-full resize-none rounded-[11px] border border-line bg-surface px-3.5 py-3 font-serif text-[14px] leading-[1.7] text-ink outline-none transition-colors placeholder:font-sans placeholder:text-[11px] placeholder:text-muted/70 focus:border-sage disabled:opacity-70"
        />

        {result ? (
          <div
            className={cn(
              "mt-3 rounded-[11px] border px-3.5 py-3",
              result.isCorrect
                ? "border-sage/50 bg-sage-soft/55"
                : "border-peach/60 bg-peach-soft/45",
            )}
          >
            <div className="flex flex-wrap items-center gap-2">
              {result.isCorrect ? (
                <CheckCircle2
                  className="size-4 text-sage-deep"
                  aria-hidden="true"
                />
              ) : (
                <Headphones
                  className="size-4 text-peach-deep"
                  aria-hidden="true"
                />
              )}
              <span
                className={cn(
                  "text-[10.5px] font-semibold",
                  result.isCorrect ? "text-sage-deep" : "text-peach-deep",
                )}
              >
                正确率 {result.accuracy}%
              </span>
              <span className="text-[9px] text-muted">
                {result.correctWords} / {result.totalWords} 词匹配
              </span>
            </div>
            <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
              参考答案
            </p>
            <p className="mt-1 font-serif text-[13px] leading-[1.65] text-ink-soft">
              {item.answer}
            </p>
            <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
              {sentence?.translation}
            </p>
          </div>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {result ? (
            <>
              <button
                type="button"
                onClick={handleRetry}
                className={buttonStyles({
                  variant: "secondary",
                  size: "sm",
                  className: "h-8 text-[10px]",
                })}
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                重写本句
              </button>
              <button
                type="button"
                onClick={() =>
                  setIndex((current) =>
                    (current + 1) % track.dictation.length,
                  )
                }
                className={buttonStyles({
                  variant: "primary",
                  size: "sm",
                  className: "ml-auto h-8 text-[10px]",
                })}
              >
                {index === track.dictation.length - 1 ? "回到第一句" : "下一句"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleCheck}
              disabled={!input.trim()}
              className={buttonStyles({
                variant: "primary",
                size: "sm",
                className: "ml-auto h-8 text-[10px]",
              })}
            >
              检查听写
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
