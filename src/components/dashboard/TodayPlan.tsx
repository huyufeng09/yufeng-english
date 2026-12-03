import type { CSSProperties } from "react";
import { ArrowUpRight, Check, Clock3, Database } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { learningTasks } from "../../data/content";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/Badge";
import { ProgressBar } from "../ui/ProgressBar";
import type { LearningTask } from "../../types";

const tintClasses = {
  sage: "bg-sage-soft text-sage-deep",
  peach: "bg-peach-soft text-peach-deep",
  sand: "bg-[#f1eee6] text-[#88775a]",
  mist: "bg-[#edf1f2] text-ink-soft",
};

function TaskRow({ task }: { task: LearningTask }) {
  const { isTaskDone, toggleTask, notify } = useApp();
  const done = isTaskDone(task.id);
  const Icon = task.icon;

  const handleChange = () => {
    const wasDone = done;
    const completedBefore = learningTasks.filter((item) =>
      isTaskDone(item.id),
    ).length;
    toggleTask(task.id);
    if (!wasDone && completedBefore + 1 === learningTasks.length) {
      notify("今日计划全部完成。风雨兼程，明天见。");
    } else {
      notify(wasDone ? `已取消「${task.title}」` : `已完成「${task.title}」`);
    }
  };

  return (
    <li
      className={cn(
        "group flex items-center gap-2 border-b border-line/70 px-2 py-2 transition-colors last:border-b-0 hover:bg-canvas",
        done && "opacity-60",
      )}
    >
      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={done}
          onChange={handleChange}
          className="peer sr-only"
          aria-label={`${done ? "取消完成" : "标记完成"}：${task.title}`}
        />
        <span
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-full border transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-sage peer-focus-visible:ring-offset-2",
            done
              ? "border-sage bg-sage text-white"
              : "border-line-strong bg-surface text-transparent group-hover:border-sage",
          )}
          aria-hidden="true"
        >
          <Check className="size-2.5" strokeWidth={3} />
        </span>
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-[11px]",
            tintClasses[task.tint],
          )}
          aria-hidden="true"
        >
          <Icon className="size-4" />
        </span>
        <span className="min-w-0">
          <span
            className={cn(
              "block text-[12.5px] font-semibold text-ink transition-all",
              done && "line-through decoration-ink/25",
            )}
          >
            {task.title}
          </span>
          <span className="mt-0.5 block truncate text-[10px] text-muted">
            {task.description}
          </span>
        </span>
      </label>
      <span className="hidden items-center gap-1 text-[9.5px] text-muted sm:flex">
        <Clock3 className="size-3" aria-hidden="true" />
        {task.minutes} 分钟
      </span>
      <Link
        to={task.route}
        className="link-focus grid size-8 shrink-0 place-items-center rounded-full text-muted transition-all hover:bg-ink hover:text-white"
        aria-label={`前往${task.title}`}
      >
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </Link>
    </li>
  );
}

export function TodayPlan({ className }: { className?: string }) {
  const { state, todayProgress } = useApp();
  const done = todayProgress.completedTaskIds.length;
  const total = learningTasks.length;
  const totalMinutes = learningTasks.reduce(
    (sum, task) => sum + task.minutes,
    0,
  );
  const percent = Math.round((done / total) * 100);

  return (
    <section
      id="today-plan"
      className={cn(
        "stagger-in surface-card scroll-mt-24 p-4 sm:p-6",
        className,
      )}
      style={{ "--delay": "180ms" } as CSSProperties}
      aria-labelledby="today-plan-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="today-plan-title"
              className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
            >
              今日学习计划
            </h2>
            <Badge tone="outline">约 {totalMinutes} 分钟</Badge>
          </div>
          <p className="mt-1 text-[11px] text-muted">
            按自己的节奏完成，不必一次做完。
          </p>
        </div>
        <div className="text-right">
          <p className="font-serif text-[20px] font-semibold leading-none text-ink">
            {done}
            <span className="ml-1 text-[11px] font-normal text-muted">
              / {total}
            </span>
          </p>
          <p className="mt-1 text-[9px] text-muted">今日目标</p>
        </div>
      </div>

      <ProgressBar
        value={done}
        max={total}
        label="今日学习计划进度"
        className="mt-4 h-1.5 bg-canvas"
        barClassName={done === total ? "bg-sage" : "bg-peach"}
      />
      <p className="mt-2 text-right text-[9.5px] text-muted">
        已完成 {percent}%
      </p>

      <ul className="mt-2">
        {learningTasks.map((task) => (
          <TaskRow key={task.id} task={task} />
        ))}
      </ul>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-[12px] bg-canvas px-3 py-2.5">
        <p className="flex items-center gap-1.5 text-[9.5px] text-muted">
          <Database className="size-3" aria-hidden="true" />
          勾选即保存到本机，刷新后不会丢失
        </p>
        <span className="text-[9.5px] font-medium text-sage-deep">
          每日目标 {state.profile.dailyGoal} 项
        </span>
      </div>
    </section>
  );
}
