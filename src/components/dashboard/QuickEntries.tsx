import type { CSSProperties } from "react";
import { ArrowUpRight, LayoutGrid, Lightbulb } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { learningTasks } from "../../data/content";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/Badge";

const tintClasses = {
  sage: "bg-sage-soft text-sage-deep",
  peach: "bg-peach-soft text-peach-deep",
  sand: "bg-[#f1eee6] text-[#88775a]",
  mist: "bg-[#edf1f2] text-ink-soft",
};

export function QuickEntries({ className }: { className?: string }) {
  const { isTaskDone } = useApp();
  const nextTask = learningTasks.find((task) => !isTaskDone(task.id));
  const tips = [
    "先听一遍，再看原文。耳朵需要一点耐心。",
    "一次只学一个词，把它放进自己的句子里。",
    "读完一段再查词，理解比逐字翻译更重要。",
  ];
  const tip = tips[new Date().getDate() % tips.length];

  return (
    <section
      className={cn(
        "stagger-in surface-card flex flex-col p-5 sm:p-6",
        className,
      )}
      style={{ "--delay": "340ms" } as CSSProperties}
      aria-labelledby="quick-entry-title"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-[10px] bg-canvas text-ink">
            <LayoutGrid className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="quick-entry-title"
              className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
            >
              继续学习
            </h2>
            <p className="text-[10px] text-muted">四个模块，随时开始</p>
          </div>
        </div>
        <Badge tone="outline">4 个模块</Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {learningTasks.map((task) => {
          const Icon = task.icon;
          return (
            <Link
              key={task.id}
              to={task.route}
              className="group flex min-h-[108px] flex-col justify-between rounded-[15px] border border-line bg-canvas/55 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface hover:shadow-soft"
              aria-label={`打开${task.title}模块`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-[10px]",
                    tintClasses[task.tint],
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <ArrowUpRight className="size-3.5 text-muted/35 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[12px] font-semibold text-ink">
                  {task.title}
                </p>
                <p className="mt-0.5 text-[9px] text-muted">
                  约 {task.minutes} 分钟
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-auto space-y-2.5 pt-4">
        <div className="flex items-start gap-2.5 rounded-[13px] bg-sage-soft/65 px-3.5 py-3">
          <Lightbulb
            className="mt-0.5 size-3.5 shrink-0 text-sage-deep"
            aria-hidden="true"
          />
          <p className="text-[10px] leading-[1.7] text-sage-deep/85">
            <span className="mr-1 font-semibold">今日提示</span>
            {tip}
          </p>
        </div>
        <Link
          to={nextTask?.route ?? "/statistics"}
          className="group flex items-center gap-3 rounded-[13px] border border-dashed border-line-strong/80 bg-canvas/55 px-3.5 py-3 transition-colors hover:border-sage hover:bg-sage-soft/50"
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-white">
            <ArrowUpRight
              className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[8px] font-semibold uppercase tracking-[0.14em] text-muted">
              建议下一步
            </span>
            <span className="mt-0.5 block truncate text-[11px] font-semibold text-ink">
              {nextTask ? nextTask.title : "查看今日学习总结"}
            </span>
          </span>
          <span className="shrink-0 text-[9px] text-muted">
            {nextTask ? `${nextTask.minutes} 分钟` : "统计"}
          </span>
        </Link>
      </div>
    </section>
  );
}
