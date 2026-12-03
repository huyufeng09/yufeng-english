import type { CSSProperties } from "react";
import { ArrowRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { learningTasks } from "../../data/content";
import { cn } from "../../lib/utils";
import { buttonStyles } from "../ui/Button";
import { RingProgress } from "../ui/RingProgress";

export function FocusCard({ className }: { className?: string }) {
  const { todayProgress } = useApp();
  const done = todayProgress.completedTaskIds.length;
  const total = learningTasks.length;
  const nextTask = learningTasks.find(
    (task) => !todayProgress.completedTaskIds.includes(task.id),
  );
  const allDone = done === total;
  const target = allDone
    ? { route: "/statistics", label: "查看今日总结" }
    : {
        route: nextTask?.route ?? "/vocabulary",
        label: done === 0 ? "开始今日学习" : "继续下一项",
      };

  return (
    <section
      className={cn(
        "stagger-in relative flex flex-col overflow-hidden rounded-panel bg-ink p-6 text-white shadow-card sm:p-7",
        className,
      )}
      style={{ "--delay": "240ms" } as CSSProperties}
      aria-labelledby="focus-title"
    >
      <div
        className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full border border-white/[0.045]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-6 -top-10 size-40 rounded-full border border-white/[0.055]"
        aria-hidden="true"
      />
      <svg
        className="pointer-events-none absolute bottom-0 right-0 h-[70%] w-[60%] opacity-[0.09]"
        viewBox="0 0 240 200"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 60c52-20 78 6 118-14s62-30 102-8"
          stroke="#E9BDA6"
          strokeWidth="1"
        />
        <path
          d="M28 92c46-18 76 4 112-14s56-22 92-4"
          stroke="#83A995"
          strokeWidth="1"
        />
        <path
          d="M46 124c40-16 68 2 100-12s50-18 82-2"
          stroke="#E9BDA6"
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-3">
        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-sage">
          Today&apos;s Focus
        </p>
        <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[9px] text-white/55">
          本地记录
        </span>
      </div>

      <div className="relative z-10 mt-8 flex flex-1 flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-[240px]">
          <h2
            id="focus-title"
            className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.03em] text-white sm:text-[30px]"
          >
            {allDone ? (
              <>
                今天做得很好，
                <br />
                <span className="text-peach">留一点时间回顾。</span>
              </>
            ) : (
              <>
                今天，从
                <br />
                <span className="text-peach">十分钟</span>开始。
              </>
            )}
          </h2>
          <p className="mt-3 text-[11.5px] leading-[1.8] text-white/48">
            {allDone
              ? "完成不是终点。回看今天学到的词和句子，会记得更久。"
              : "不需要等状态完美。先打开一项，语言会在行动里慢慢回来。"}
          </p>
        </div>

        <RingProgress
          value={done}
          max={total}
          size={112}
          strokeWidth={5}
          progressClassName="stroke-peach"
          trackClassName="stroke-white/10"
          label="今日计划完成度"
        >
          <span className="text-center">
            <span className="block font-serif text-[28px] font-semibold leading-none text-white">
              {done}
              <span className="text-[13px] font-normal text-white/38">
                /{total}
              </span>
            </span>
            <span className="mt-1.5 block text-[8px] uppercase tracking-[0.12em] text-white/38">
              已完成
            </span>
          </span>
        </RingProgress>
      </div>

      <div className="relative z-10 mt-7 border-t border-white/10 pt-5">
        <Link
          to={target.route}
          className={buttonStyles({
            variant: "soft",
            className:
              "w-full bg-peach text-ink hover:bg-[#f1c9b5] sm:w-auto sm:min-w-[156px]",
          })}
        >
          {target.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[9.5px] text-white/36">
          <span className="flex items-center gap-1.5">
            <Clock3 className="size-3" aria-hidden="true" />
            预计 {learningTasks.reduce((sum, task) => sum + task.minutes, 0)} 分钟
          </span>
          <span className="font-serif italic text-white/42">
            A little, but every day.
          </span>
        </div>
      </div>
    </section>
  );
}
