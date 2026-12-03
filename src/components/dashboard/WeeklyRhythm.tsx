import type { CSSProperties } from "react";
import { ArrowUpRight, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { cn } from "../../lib/utils";

export function WeeklyRhythm({ className }: { className?: string }) {
  const { weeklyActivity, stats } = useApp();
  const maxMinutes = Math.max(
    30,
    ...weeklyActivity.map((day) => day.minutes),
  );

  return (
    <section
      className={cn(
        "stagger-in surface-card flex flex-col p-5 sm:p-6",
        className,
      )}
      style={{ "--delay": "420ms" } as CSSProperties}
      aria-labelledby="weekly-rhythm-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-sage-deep" aria-hidden="true" />
            <h2
              id="weekly-rhythm-title"
              className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
            >
              学习节奏
            </h2>
          </div>
          <p className="mt-1 text-[10px] text-muted">最近 7 天的学习时长</p>
        </div>
        <Link
          to="/statistics"
          className="link-focus flex items-center gap-1 rounded-full text-[10px] font-semibold text-muted transition-colors hover:text-ink"
        >
          统计
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>
      </div>

      <div className="relative mt-5 flex h-[126px] items-end gap-2">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-line/60"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-6 border-t border-line/70"
          aria-hidden="true"
        />

        {weeklyActivity.map((day) => {
          const height =
            day.minutes === 0
              ? 3
              : Math.max(8, Math.round((day.minutes / maxMinutes) * 100));
          return (
            <div
              key={day.date}
              className="relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-2"
              aria-label={`${day.date}，学习 ${day.minutes} 分钟`}
            >
              <div className="flex h-[94px] w-full items-end justify-center">
                <div
                  className={cn(
                    "w-full max-w-[18px] rounded-t-[4px] transition-all duration-500",
                    day.minutes === 0
                      ? "bg-line"
                      : day.isToday
                        ? "bg-ink"
                        : "bg-sage/75",
                  )}
                  style={{ height: `${height}%` }}
                  title={`${day.date} · ${day.minutes} 分钟`}
                />
              </div>
              <span
                className={cn(
                  "text-[8.5px]",
                  day.isToday
                    ? "font-semibold text-ink"
                    : "text-muted/80",
                )}
              >
                {day.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
        <div>
          <p className="text-[9px] text-muted">本周学习</p>
          <p className="mt-0.5 text-[12px] font-semibold text-ink">
            {stats.weekMinutes} 分钟
            <span className="ml-1.5 font-normal text-muted">
              · {stats.weekCompleted} 项任务
            </span>
          </p>
        </div>
        <p className="max-w-[120px] text-right text-[9px] leading-[1.6] text-muted">
          {stats.weekMinutes === 0
            ? "完成第一项任务后，这里会出现你的节奏。"
            : "稳定比完美更重要。"}
        </p>
      </div>
    </section>
  );
}
