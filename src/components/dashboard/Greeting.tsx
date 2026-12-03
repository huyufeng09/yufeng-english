import type { CSSProperties } from "react";
import { CalendarDays, Quote, Sparkles } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { dailyQuotes } from "../../data/content";
import { formatChineseDate, getGreeting } from "../../lib/utils";
import { Badge } from "../ui/Badge";

export function Greeting() {
  const { state, todayProgress } = useApp();
  const now = new Date();
  const greeting = getGreeting(now);
  const done = todayProgress.completedTaskIds.length;
  const goal = state.profile.dailyGoal;
  const quote = dailyQuotes[now.getDay() % dailyQuotes.length];

  return (
    <section
      className="stagger-in flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between"
      style={{ "--delay": "0ms" } as CSSProperties}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone="sage" className="gap-1.5 pr-3">
            <Sparkles className="size-3" aria-hidden="true" />
            {done === 0
              ? "今天，从第一小步开始"
              : done >= goal
                ? "今日计划已完成"
                : "保持今天的节奏"}
          </Badge>
          <span className="flex items-center gap-1.5 text-[11px] text-muted">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {formatChineseDate(now)}
          </span>
        </div>

        <h1 className="mt-4 font-serif text-[34px] font-semibold leading-[1.18] tracking-[-0.035em] text-ink sm:text-[42px] xl:text-[46px]">
          {greeting}，{state.profile.name}
          <span className="text-sage">。</span>
        </h1>
        <p className="mt-2.5 max-w-[560px] text-[13px] leading-relaxed text-muted sm:text-[13.5px]">
          今天不必学到完美。完成一项计划，听清一句话，读懂一段文字，就已经在向前。
        </p>
      </div>

      <div className="hidden shrink-0 items-center gap-3.5 rounded-[18px] border border-line bg-surface/70 px-5 py-3.5 xl:flex">
        <span className="grid size-9 place-items-center rounded-full bg-peach-soft text-peach-deep">
          <Quote className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="font-serif text-[15px] italic text-ink">“{quote}”</p>
          <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
            本周学习主题 · 持续
          </p>
        </div>
      </div>
    </section>
  );
}
