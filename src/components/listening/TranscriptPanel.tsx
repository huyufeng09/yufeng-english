import {
  BookOpenText,
  Eye,
  EyeOff,
  Play,
  Square,
  Volume2,
} from "lucide-react";
import {
  getSentenceAudioSrc,
} from "../../lib/listening";
import { cn } from "../../lib/utils";
import type { ListeningTrack } from "../../types";
import { Badge } from "../ui/Badge";
import { buttonStyles } from "../ui/Button";

export type TranscriptMode = "hidden" | "en" | "zh" | "both";

const modes: Array<{ id: Exclude<TranscriptMode, "hidden">; label: string }> = [
  { id: "en", label: "英文" },
  { id: "zh", label: "中文" },
  { id: "both", label: "双语" },
];

export function TranscriptPanel({
  track,
  mode,
  onModeChange,
  onPlayClip,
  playingKey,
}: {
  track: ListeningTrack;
  mode: TranscriptMode;
  onModeChange: (mode: TranscriptMode) => void;
  onPlayClip: (src: string, key: string) => void;
  playingKey: string | null;
}) {
  const visible = mode !== "hidden";

  return (
    <section
      id="transcript-panel"
      className="surface-card scroll-mt-24 p-5 sm:p-6"
      aria-labelledby="transcript-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-[10px] bg-canvas text-ink">
            <BookOpenText className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="transcript-title"
              className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
            >
              听力原文与翻译
            </h2>
            <p className="text-[9.5px] text-muted">
              点击每句左侧按钮，可单独重播该句
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="peach">建议先盲听</Badge>
          {visible ? (
            <>
              <div
                className="flex rounded-full border border-line bg-canvas p-1"
                role="group"
                aria-label="原文显示语言"
              >
                {modes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onModeChange(item.id)}
                    className={cn(
                      "h-7 rounded-full px-2.5 text-[9.5px] font-medium transition-colors",
                      mode === item.id
                        ? "bg-surface text-ink shadow-soft"
                        : "text-muted hover:text-ink",
                    )}
                    aria-pressed={mode === item.id}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onModeChange("hidden")}
                className="grid size-8 place-items-center rounded-full border border-line text-muted transition-colors hover:text-ink"
                aria-label="收起听力原文"
              >
                <EyeOff className="size-3.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onModeChange("both")}
              className={buttonStyles({
                variant: "secondary",
                size: "sm",
                className: "h-8 px-3 text-[10px]",
              })}
              aria-expanded={visible}
            >
              <Eye className="size-3.5" aria-hidden="true" />
              查看原文与翻译
            </button>
          )}
        </div>
      </div>

      {visible ? (
        <ol className="mt-4 space-y-1">
          {track.sentences.map((sentence, index) => {
            const key = `transcript-${sentence.id}`;
            const isPlaying = playingKey === key;
            return (
              <li
                key={sentence.id}
                className={cn(
                  "flex items-start gap-3 rounded-[12px] px-2 py-2.5 transition-colors",
                  isPlaying ? "bg-peach-soft/55" : "hover:bg-canvas/70",
                )}
              >
                <span className="mt-0.5 w-5 shrink-0 font-mono text-[8.5px] text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onPlayClip(
                      getSentenceAudioSrc(track.id, index),
                      key,
                    )
                  }
                  className={cn(
                    "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border transition-colors",
                    isPlaying
                      ? "border-sage bg-sage text-white"
                      : "border-line bg-surface text-muted hover:border-sage hover:text-sage-deep",
                  )}
                  aria-label={
                    isPlaying
                      ? `停止第 ${index + 1} 句`
                      : `播放第 ${index + 1} 句`
                  }
                >
                  {isPlaying ? (
                    <Square className="size-2.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="ml-0.5 size-3 fill-current" aria-hidden="true" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  {mode === "en" || mode === "both" ? (
                    <p className="font-serif text-[14px] leading-[1.65] text-ink-soft">
                      {sentence.text}
                    </p>
                  ) : null}
                  {mode === "zh" || mode === "both" ? (
                    <p
                      className={cn(
                        "text-[10.5px] leading-[1.75] text-muted",
                        mode === "both" && "mt-1",
                      )}
                    >
                      {sentence.translation}
                    </p>
                  ) : null}
                </div>
                <Volume2
                  className="mt-1.5 size-3 shrink-0 text-line-strong"
                  aria-hidden="true"
                />
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="mt-4 flex flex-col items-center justify-center rounded-[14px] border border-dashed border-line-strong/75 bg-canvas/45 px-5 py-7 text-center">
          <span className="grid size-10 place-items-center rounded-full border border-dashed border-line-strong text-muted">
            <BookOpenText className="size-4" aria-hidden="true" />
          </span>
          <p className="mt-2.5 max-w-[420px] text-[10.5px] leading-relaxed text-muted">
            先完整听一遍，再打开原文和中文翻译。对照时也别忘了听句子里的重音和停顿。
          </p>
        </div>
      )}
    </section>
  );
}
