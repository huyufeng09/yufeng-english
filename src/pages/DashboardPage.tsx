import { BookMarked, CheckCircle2, Clock3, Flame } from "lucide-react";
import { Greeting } from "../components/dashboard/Greeting";
import { StatCard } from "../components/dashboard/StatCard";
import { TodayPlan } from "../components/dashboard/TodayPlan";
import { FocusCard } from "../components/dashboard/FocusCard";
import { WordOfDayCard } from "../components/dashboard/WordOfDayCard";
import { QuickEntries } from "../components/dashboard/QuickEntries";
import { Recommendations } from "../components/dashboard/Recommendations";
import { WeeklyRhythm } from "../components/dashboard/WeeklyRhythm";
import { useApp } from "../context/AppContext";

export function DashboardPage() {
  const { stats } = useApp();

  return (
    <div className="space-y-5 sm:space-y-6">
      <Greeting />

      <section
        aria-label="学习数据概览"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <StatCard
          icon={Flame}
          label="连续学习"
          value={stats.streak}
          unit="天"
          hint={
            stats.streak === 0
              ? "今天开始，就是第 1 天"
              : "保持你的学习节奏"
          }
          tone="peach"
          delay={60}
        />
        <StatCard
          icon={BookMarked}
          label="已掌握词汇"
          value={stats.masteredWords}
          unit="词"
          hint="标记掌握后自动累计"
          tone="sage"
          delay={100}
        />
        <StatCard
          icon={Clock3}
          label="今日专注"
          value={stats.todayMinutes}
          unit="分钟"
          hint="按已完成计划估算"
          tone="sand"
          delay={140}
        />
        <StatCard
          icon={CheckCircle2}
          label="本周完成"
          value={stats.weekCompleted}
          unit="项"
          hint="最近 7 天的计划任务"
          tone="mist"
          delay={180}
        />
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5">
        <TodayPlan className="xl:col-span-7" />
        <FocusCard className="xl:col-span-5" />
        <WordOfDayCard className="xl:col-span-7" />
        <QuickEntries className="xl:col-span-5" />
        <Recommendations className="xl:col-span-8" />
        <WeeklyRhythm className="xl:col-span-4" />
      </div>
    </div>
  );
}
