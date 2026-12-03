import { Menu, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { getPageMeta } from "../../data/navigation";

export function Topbar({
  onOpenSearch,
  onOpenMenu,
}: {
  onOpenSearch: () => void;
  onOpenMenu: () => void;
}) {
  const location = useLocation();
  const { state } = useApp();
  const meta = getPageMeta(location.pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-line/75 bg-canvas/88 backdrop-blur-xl">
      <div className="mx-auto flex h-[74px] w-full max-w-[1560px] items-center gap-3 px-4 sm:px-6 xl:px-9">
        <button
          type="button"
          onClick={onOpenMenu}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-line-strong lg:hidden"
          aria-label="打开导航菜单"
        >
          <Menu className="size-[18px]" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p className="hidden items-center gap-1.5 text-[8.5px] font-semibold uppercase tracking-[0.2em] text-muted sm:flex">
            YUFENG
            <span className="text-line-strong">/</span>
            {meta.english}
          </p>
          <p className="truncate text-[16px] font-semibold tracking-[-0.01em] text-ink sm:mt-0.5">
            {meta.label}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden h-10 w-[236px] items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-left text-[11.5px] text-muted transition-all hover:border-line-strong hover:shadow-soft md:flex xl:w-[280px]"
            aria-label="搜索页面与功能"
          >
            <Search className="size-[15px]" aria-hidden="true" />
            <span className="flex-1">搜索页面与功能…</span>
            <kbd className="rounded-md border border-line bg-canvas px-1.5 py-0.5 font-mono text-[8.5px] text-muted">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            className="grid size-10 place-items-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-ink md:hidden"
            aria-label="搜索页面与功能"
          >
            <Search className="size-[18px]" aria-hidden="true" />
          </button>

          <Link
            to="/profile"
            className="link-focus flex h-10 items-center gap-2 rounded-full border border-line bg-surface p-1 pr-1 transition-colors hover:border-line-strong sm:pr-2.5"
            aria-label="进入个人中心"
          >
            {state.profile.avatarUrl ? (
              <img
                src={state.profile.avatarUrl}
                alt=""
                className="size-8 rounded-full object-cover"
              />
            ) : (
              <span className="grid size-8 place-items-center rounded-full bg-peach-soft font-serif text-[14px] font-semibold text-ink">
                {state.profile.name.slice(-1)}
              </span>
            )}
            <span className="hidden text-[11px] font-medium text-body sm:block">
              {state.profile.name}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
