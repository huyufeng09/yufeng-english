import { useEffect } from "react";
import { ChevronRight, Database, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { navigation, navigationGroups } from "../../data/navigation";
import { cn } from "../../lib/utils";
import { Logo } from "../ui/Logo";
import { ProgressBar } from "../ui/ProgressBar";

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { state, todayProgress } = useApp();
  const goal = state.profile.dailyGoal;
  const done = todayProgress.completedTaskIds.length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-[86px] shrink-0 items-center px-6">
        <Link
          to="/"
          onClick={onNavigate}
          className="link-focus rounded-lg"
          aria-label="雨风英语首页"
        >
          <Logo />
        </Link>
      </div>

      <nav className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3.5 pb-4">
        {navigationGroups.map((group) => {
          const items = navigation.filter((item) => item.group === group.id);
          return (
            <div key={group.id} className="mb-5 last:mb-0">
              <p className="mb-1.5 px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted/85">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === "/"}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          cn(
                            "group flex h-11 items-center gap-3 rounded-[13px] px-3 text-[13px] font-medium transition-all duration-200",
                            isActive
                              ? "bg-ink text-white shadow-[0_8px_18px_rgba(23,45,53,0.12)]"
                              : "text-body/80 hover:bg-canvas hover:text-ink",
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={cn(
                                "size-[17px] shrink-0 transition-colors",
                                isActive
                                  ? "text-peach"
                                  : "text-muted group-hover:text-ink",
                              )}
                              aria-hidden="true"
                            />
                            <span className="flex-1">{item.label}</span>
                            {isActive ? (
                              <span
                                className="size-1.5 rounded-full bg-peach"
                                aria-hidden="true"
                              />
                            ) : null}
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 px-4 pb-5">
        <div className="rounded-[18px] border border-line bg-canvas p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
              今日节奏
            </span>
            <Link
              to="/"
              onClick={onNavigate}
              className="link-focus flex items-center gap-0.5 rounded text-[10px] font-semibold text-ink/70 hover:text-ink"
            >
              查看
              <ChevronRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-2 flex items-baseline gap-1 text-ink">
            <span className="font-serif text-[25px] font-semibold leading-none">
              {done}
            </span>
            <span className="text-[10px] text-muted">/ {goal} 项完成</span>
          </p>
          <ProgressBar
            value={done}
            max={goal}
            label="今日学习计划完成进度"
            className="mt-3 h-1 bg-line"
            barClassName="bg-sage"
          />
          <p className="mt-3 text-[10px] leading-relaxed text-muted">
            {done === 0
              ? "完成第一项，今天就开始向前。"
              : done >= goal
                ? "今日计划完成，明天继续。"
                : "保持这个节奏，慢慢来。"}
          </p>
        </div>
        <p className="mt-3 flex items-center gap-1.5 px-2 text-[9px] text-muted/80">
          <Database className="size-3" aria-hidden="true" />
          学习记录仅保存在此设备
        </p>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-line bg-surface lg:block">
      <SidebarContent />
    </aside>
  );
}

export function MobileSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[75] lg:hidden",
        open ? "visible" : "invisible",
      )}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label="关闭导航菜单"
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-ink/30 backdrop-blur-[2px] transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        tabIndex={open ? 0 : -1}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="移动端导航"
        className={cn(
          "absolute inset-y-0 left-0 w-[86%] max-w-[320px] border-r border-line bg-surface shadow-float transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-4 z-10 grid size-9 place-items-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-ink"
          aria-label="关闭导航菜单"
          tabIndex={open ? 0 : -1}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
        <SidebarContent onNavigate={onClose} />
      </aside>
    </div>
  );
}
