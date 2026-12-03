import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, CornerDownLeft, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { navigation } from "../../data/navigation";

export function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return navigation;
    return navigation.filter((item) =>
      [item.label, item.english, item.description]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [query]);

  if (!open) return null;

  const goTo = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-ink/25 px-4 pt-[12vh] backdrop-blur-[3px] animate-[fade-up_.2s_ease-out_both]"
      onMouseDown={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="搜索页面与功能"
        className="w-full max-w-[600px] overflow-hidden rounded-[24px] border border-white/50 bg-surface shadow-float"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search className="size-[18px] shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索页面与功能…"
            aria-label="搜索页面与功能"
            className="h-14 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-muted/80"
          />
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label="关闭搜索"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          <p className="px-3 pb-1 pt-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted">
            {query ? "搜索结果" : "快速前往"}
          </p>
          {results.length > 0 ? (
            <ul className="mt-1 space-y-1" role="listbox" aria-label="搜索结果">
              {results.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <button
                      type="button"
                      onClick={() => goTo(item.to)}
                      className="group flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors hover:bg-canvas focus-visible:bg-canvas"
                      role="option"
                      aria-selected="false"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-sage-soft text-sage-deep">
                        <Icon className="size-[17px]" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-2">
                          <span className="text-[13px] font-semibold text-ink">
                            {item.label}
                          </span>
                          <span className="text-[9px] font-medium uppercase tracking-[0.1em] text-muted">
                            {item.english}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-muted">
                          {item.description}
                        </span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-muted/50 transition-colors group-hover:text-ink" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-10 text-center">
              <p className="text-[13px] font-medium text-ink">没有找到相关页面</p>
              <p className="mt-1 text-[11px] text-muted">
                试试搜索“单词”“听力”“统计”。
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[10px] text-muted">
          <span className="flex items-center gap-1.5">
            <CornerDownLeft className="size-3" aria-hidden="true" />
            点击即可前往
          </span>
          <span>Esc 关闭</span>
        </div>
      </div>
    </div>
  );
}
