import type { CSSProperties } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Loader2,
  Volume2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { dailyWord } from "../../data/content";
import { usePronunciation } from "../../hooks/usePronunciation";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/Badge";
import { buttonStyles } from "../ui/Button";

export function WordOfDayCard({ className }: { className?: string }) {
  const {
    state,
    isWordSaved,
    toggleSavedWord,
    isWordMastered,
    toggleMasteredWord,
    notify,
  } = useApp();
  const pronunciation = usePronunciation();
  const saved = isWordSaved(dailyWord.id);
  const mastered = isWordMastered(dailyWord.id);

  const handlePlay = async () => {
    if (pronunciation.playing || pronunciation.loading) {
      pronunciation.stop();
      return;
    }
    const result = await pronunciation.play(
      dailyWord,
      state.profile.pronunciation,
    );
    if (!result.ok) {
      notify(result.message ?? "发音暂不可用，请稍后再试。");
    }
  };

  const handleSave = () => {
    toggleSavedWord(dailyWord.id);
    notify(
      saved
        ? `已取消收藏 “${dailyWord.word}”`
        : `已将 “${dailyWord.word}” 收入收藏`,
    );
  };

  const handleMaster = () => {
    toggleMasteredWord(dailyWord.id);
    notify(
      mastered
        ? `已将 “${dailyWord.word}” 移出已掌握`
        : `已标记掌握 “${dailyWord.word}”`,
    );
  };

  return (
    <section
      className={cn(
        "stagger-in surface-card relative overflow-hidden p-5 sm:p-6",
        className,
      )}
      style={{ "--delay": "300ms" } as CSSProperties}
      aria-labelledby="daily-word-title"
    >
      <div
        className="pointer-events-none absolute -right-10 -top-12 font-serif text-[190px] italic leading-none text-ink/[0.025]"
        aria-hidden="true"
      >
        Aa
      </div>

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2
            id="daily-word-title"
            className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
          >
            每日一词
          </h2>
          <Badge tone="peach">示例词卡</Badge>
        </div>
        <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[9px] text-muted">
          {dailyWord.level} · {dailyWord.partOfSpeech}
        </span>
      </div>

      <div className="relative mt-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-serif text-[44px] font-semibold leading-none tracking-[-0.045em] text-ink sm:text-[54px]">
              {dailyWord.word}
            </h3>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-muted">
              <span>
                <span className="mr-1 font-semibold text-ink/45">UK</span>
                {dailyWord.phoneticUk}
              </span>
              <span>
                <span className="mr-1 font-semibold text-ink/45">US</span>
                {dailyWord.phoneticUs}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePlay}
            className={cn(
              "flex h-11 items-center gap-2 rounded-full border px-4 text-[11px] font-semibold transition-all",
              pronunciation.playing || pronunciation.loading
                ? "border-sage bg-sage-soft text-sage-deep"
                : "border-line bg-surface text-ink hover:border-line-strong hover:shadow-soft",
            )}
            aria-label={
              pronunciation.playing
                ? "停止播放单词发音"
                : "播放单词发音"
            }
          >
            {pronunciation.loading ? (
              <Loader2
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : pronunciation.playing ? (
              <span className="flex h-4 items-center gap-0.5" aria-hidden="true">
                {[0, 1, 2].map((index) => (
                  <span
                    key={index}
                    className="h-3 w-0.5 origin-center rounded-full bg-sage-deep"
                    style={{
                      animation: `sound-wave 0.8s ${index * 0.12}s ease-in-out infinite`,
                    }}
                  />
                ))}
              </span>
            ) : (
              <Volume2 className="size-4" aria-hidden="true" />
            )}
            {pronunciation.loading
              ? "加载发音…"
              : pronunciation.playing
                ? "停止播放"
                : "播放发音"}
          </button>
        </div>

        <div className="mt-5 grid gap-3 rounded-[16px] bg-canvas/75 p-4 sm:grid-cols-[1fr_0.9fr] sm:gap-6">
          <div>
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.17em] text-muted">
              English definition
            </p>
            <p className="mt-1.5 font-serif text-[15px] italic leading-[1.6] text-ink-soft">
              {dailyWord.englishDefinition}
            </p>
          </div>
          <div className="border-t border-line pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.17em] text-muted">
              中文释义
            </p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-body">
              {dailyWord.chineseDefinition}
            </p>
          </div>
        </div>

        <div className="mt-4 border-l-2 border-peach pl-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-peach-deep">
            例句
          </p>
          <p className="mt-1.5 font-serif text-[15.5px] italic leading-[1.65] text-ink-soft">
            “A fortunate stroke of{" "}
            <span className="bg-peach-soft/80 px-0.5 font-semibold not-italic text-ink">
              serendipity
            </span>{" "}
            brought the old friends together again.”
          </p>
          <p className="mt-1 text-[10.5px] text-muted">
            {dailyWord.exampleTranslation}
          </p>
        </div>
      </div>

      <div className="relative mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={handleSave}
          className={buttonStyles({
            variant: saved ? "soft" : "secondary",
            size: "sm",
            className: saved ? "bg-peach-soft text-peach-deep" : "",
          })}
          aria-pressed={saved}
        >
          <Bookmark
            className={cn("size-3.5", saved && "fill-current")}
            aria-hidden="true"
          />
          {saved ? "已收藏" : "收藏单词"}
        </button>
        <button
          type="button"
          onClick={handleMaster}
          className={buttonStyles({
            variant: mastered ? "sage" : "secondary",
            size: "sm",
          })}
          aria-pressed={mastered}
        >
          <Check className="size-3.5" aria-hidden="true" />
          {mastered ? "已掌握" : "标记已掌握"}
        </button>
        <Link
          to="/vocabulary"
          className="ml-auto flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-semibold text-ink/70 transition-colors hover:text-ink"
        >
          进入词汇页
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
