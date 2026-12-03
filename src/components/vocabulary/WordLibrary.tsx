import { useEffect, useRef } from "react";
import {
  Bookmark,
  Clock3,
  Database,
  LibraryBig,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { cn } from "../../lib/utils";
import {
  formatReviewTime,
  WORD_STATUS_LABELS,
  WORD_STATUS_TONES,
} from "../../lib/vocabulary";
import type { DailyWord } from "../../types";
import { Badge } from "../ui/Badge";

export type WordFilter = "all" | "saved" | "unmastered" | "due";

const statusDot: Record<string, string> = {
  new: "bg-line-strong",
  unknown: "bg-peach-deep",
  known: "bg-sage",
  mastered: "bg-ink",
};

export function WordLibrary({
  words,
  currentWordId,
  filter,
  counts,
  now,
  onFilterChange,
  onSelectWord,
}: {
  words: DailyWord[];
  currentWordId: string;
  filter: WordFilter;
  counts: Record<WordFilter, number>;
  now: Date;
  onFilterChange: (filter: WordFilter) => void;
  onSelectWord: (wordId: string) => void;
}) {
  const { getWordProgress, isWordSaved } = useApp();
  const listRef = useRef<HTMLUListElement>(null);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const list = listRef.current;
    const row = rowRefs.current[currentWordId];
    if (!list || !row) return;

    const listRect = list.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    if (rowRect.top < listRect.top || rowRect.bottom > listRect.bottom) {
      list.scrollTo({
        top:
          list.scrollTop +
          rowRect.top -
          listRect.top -
          list.clientHeight / 2 +
          rowRect.height / 2,
        behavior: "smooth",
      });
    }
  }, [currentWordId]);

  const filters: Array<{ id: WordFilter; label: string }> = [
    { id: "all", label: "全部" },
    { id: "saved", label: "收藏" },
    { id: "unmastered", label: "未掌握" },
    { id: "due", label: "待复习" },
  ];

  const emptyMessages: Record<WordFilter, string> = {
    all: "词库中还没有单词。",
    saved: "还没有收藏。打开词卡后点击右上角书签。",
    unmastered: "所有单词都已掌握，做得很好。",
    due: "今天没有到期复习，可以继续学习新词。",
  };

  return (
    <aside
      className="surface-card flex h-full min-h-0 flex-col p-5 sm:p-6"
      aria-labelledby="word-library-title"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-[10px] bg-sage-soft text-sage-deep">
            <LibraryBig className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="word-library-title"
              className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
            >
              我的词库
            </h2>
            <p className="text-[9.5px] text-muted">
              点击单词即可切换到词卡
            </p>
          </div>
        </div>
        <Badge tone="outline">{counts.all} 词</Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-[14px] bg-canvas p-1.5">
        {filters.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onFilterChange(item.id)}
              className={cn(
                "flex h-8 items-center justify-between rounded-[10px] px-2.5 text-[10px] font-semibold transition-all",
                active
                  ? "bg-surface text-ink shadow-soft"
                  : "text-muted hover:text-ink",
              )}
              aria-pressed={active}
            >
              {item.label}
              <span
                className={cn(
                  "grid min-w-4 place-items-center rounded-full px-1 text-[8px]",
                  active
                    ? "bg-sage-soft text-sage-deep"
                    : "bg-line/70 text-muted",
                )}
              >
                {counts[item.id]}
              </span>
            </button>
          );
        })}
      </div>

      {words.length > 0 ? (
        <ul
          ref={listRef}
          className="no-scrollbar mt-3 max-h-[420px] min-h-0 space-y-0.5 overflow-y-auto pr-0.5"
          aria-label="单词列表"
        >
          {words.map((word) => {
            const progress = getWordProgress(word.id);
            const status = progress?.status ?? "new";
            const active = word.id === currentWordId;
            const saved = isWordSaved(word.id);
            return (
              <li key={word.id}>
                <button
                  ref={(element) => {
                    rowRefs.current[word.id] = element;
                  }}
                  type="button"
                  onClick={() => onSelectWord(word.id)}
                  className={cn(
                    "group flex w-full items-center gap-2.5 rounded-[11px] border px-2.5 py-2 text-left transition-colors",
                    active
                      ? "border-line bg-canvas"
                      : "border-transparent hover:bg-canvas/75",
                  )}
                  aria-current={active ? "true" : undefined}
                >
                  <span
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      statusDot[status],
                    )}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate font-serif text-[15px] font-semibold leading-tight text-ink">
                        {word.word}
                      </span>
                      {saved ? (
                        <Bookmark
                          className="size-2.5 shrink-0 fill-peach-deep/70 text-peach-deep"
                          aria-label="已收藏"
                        />
                      ) : null}
                    </span>
                    <span className="mt-0.5 block truncate text-[8.5px] text-muted">
                      {filter === "due" && progress
                        ? formatReviewTime(progress.nextReviewAt, now)
                        : word.phoneticUk}
                    </span>
                  </span>
                  <Badge
                    tone={WORD_STATUS_TONES[status]}
                    className="h-5 shrink-0 px-2 text-[8px]"
                  >
                    {WORD_STATUS_LABELS[status]}
                  </Badge>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex min-h-[190px] flex-1 flex-col items-center justify-center px-6 text-center">
          <span className="grid size-11 place-items-center rounded-full border border-dashed border-line-strong text-muted">
            <Bookmark className="size-4" aria-hidden="true" />
          </span>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            {emptyMessages[filter]}
          </p>
        </div>
      )}

      <div className="mt-auto border-t border-line pt-4">
        <div className="rounded-[13px] bg-sage-soft/65 p-3">
          <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.11em] text-sage-deep">
            <Clock3 className="size-3" aria-hidden="true" />
            间隔复习
          </p>
          <p className="mt-1.5 text-[9px] leading-[1.65] text-sage-deep/75">
            不认识：10 分钟后再次出现
            <br />
            认识：从 1 天起逐步延长
            <br />
            已掌握：从 7 天起逐步延长
          </p>
        </div>
        <p className="mt-2.5 flex items-center gap-1.5 px-1 text-[8.5px] text-muted">
          <Database className="size-3" aria-hidden="true" />
          收藏、状态与复习时间保存在本机
        </p>
      </div>
    </aside>
  );
}
