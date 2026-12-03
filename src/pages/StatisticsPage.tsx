import { useMemo, useState } from "react";
import {
  BarChart3,
  BookMarked,
  BookOpenText,
  CalendarDays,
  Clock3,
  Flame,
  Headphones,
} from "lucide-react";
import { StatCard } from "../components/dashboard/StatCard";
import { Badge } from "../components/ui/Badge";
import { ProgressBar } from "../components/ui/ProgressBar";
import { useApp } from "../context/AppContext";
import { listeningTracks } from "../data/listening";
import { readingArticles } from "../data/reading";
import { vocabularyWords } from "../data/vocabulary";
import {
  getTrackListeningStats,
} from "../lib/listening";
import { getLastNDays, toDateKey, cn } from "../lib/utils";

type TrendMetric = "minutes" | "words" | "listening";

const metricConfig: Record<
  TrendMetric,
  { label: string; unit: string; color: string }
> = {
  minutes: { label: "学习时长", unit: "分钟", color: "#83A995" },
  words: { label: "单词学习", unit: "词", color: "#172D35" },
  listening: { label: "听力练习", unit: "次", color: "#C88969" },
};

function TrendChart({
  values,
  labels,
  color,
  unit,
}: {
  values: number[];
  labels: string[];
  color: string;
  unit: string;
}) {
  const width = 640;
  const height = 210;
  const left = 30;
  const right = 12;
  const top = 18;
  const bottom = 34;
  const max = Math.max(4, ...values);
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const points = values.map((value, index) => ({
    x: left + (chartWidth * index) / Math.max(1, values.length - 1),
    y: top + chartHeight - (value / max) * chartHeight,
    value,
  }));
  const line = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`)
    .join(" ");
  const area = `${line} L${points[points.length - 1].x} ${
    top + chartHeight
  } L${points[0].x} ${top + chartHeight} Z`;
  const allZero = values.every((value) => value === 0);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      role="img"
      aria-label={`近 14 天${unit}趋势图`}
    >
      <defs>
        <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.16" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((ratio) => {
        const y = top + chartHeight * ratio;
        return (
          <g key={ratio}>
            <line
              x1={left}
              y1={y}
              x2={width - right}
              y2={y}
              stroke="#E7E4DB"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <text x="2" y={y + 3} fontSize="7" fill="#929795">
              {Math.round(max * (1 - ratio))}
            </text>
          </g>
        );
      })}
      <path d={area} fill="url(#trend-fill)" />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((point, index) => (
        <g key={`${point.x}-${index}`}>
          <circle
            cx={point.x}
            cy={point.y}
            r="2.8"
            fill="#FFFDFC"
            stroke={color}
            strokeWidth="1.7"
          >
            <title>
              {labels[index]}：{point.value} {unit}
            </title>
          </circle>
          {index % 2 === 0 || index === values.length - 1 ? (
            <text
              x={point.x}
              y={height - 10}
              textAnchor="middle"
              fontSize="7"
              fill="#929795"
            >
              {labels[index]}
            </text>
          ) : null}
        </g>
      ))}
      {allZero ? (
        <text
          x={width / 2}
          y={top + chartHeight / 2}
          textAnchor="middle"
          fontSize="10"
          fill="#929795"
        >
          完成学习后，这里会出现真实趋势
        </text>
      ) : null}
    </svg>
  );
}

export function StatisticsPage() {
  const { state, stats } = useApp();
  const [metric, setMetric] = useState<TrendMetric>("minutes");

  const days = useMemo(() => getLastNDays(14), []);
  const dayKeys = useMemo(() => days.map((day) => toDateKey(day)), [days]);

  const listeningByDate = useMemo(() => {
    const map = new Map<string, number>();
    state.listeningAttempts.forEach((attempt) => {
      const key = toDateKey(new Date(attempt.createdAt));
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return map;
  }, [state.listeningAttempts]);

  const readingByDate = useMemo(() => {
    const map = new Map<string, number>();
    Object.values(state.readingRecords).forEach((record) => {
      const key = toDateKey(new Date(record.lastReadAt));
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return map;
  }, [state.readingRecords]);

  const studyDays = useMemo(() => {
    const active = new Set<string>();
    Object.entries(state.days).forEach(([date, day]) => {
      if (day.minutes > 0 || day.completedTaskIds.length > 0) active.add(date);
    });
    Object.entries(state.wordActivity).forEach(([date, activity]) => {
      if (activity.studiedWordIds.length > 0) active.add(date);
    });
    state.listeningAttempts.forEach((attempt) => {
      active.add(toDateKey(new Date(attempt.createdAt)));
    });
    Object.values(state.readingRecords).forEach((record) => {
      active.add(toDateKey(new Date(record.lastReadAt)));
    });
    return active.size;
  }, [
    state.days,
    state.listeningAttempts,
    state.readingRecords,
    state.wordActivity,
  ]);

  const studyMinutes = useMemo(
    () =>
      Object.values(state.days).reduce(
        (sum, day) => sum + day.minutes,
        0,
      ),
    [state.days],
  );

  const listeningAttempts = state.listeningAttempts.length;
  const listeningAccuracy = useMemo(() => {
    if (state.listeningAttempts.length === 0) return null;
    const total = state.listeningAttempts.reduce((sum, attempt) => {
      if (attempt.total <= 0) return sum;
      return sum + attempt.score / attempt.total;
    }, 0);
    return Math.round(
      (total / state.listeningAttempts.length) * 100,
    );
  }, [state.listeningAttempts]);

  const completedListening = useMemo(
    () =>
      listeningTracks.filter(
        (track) =>
          getTrackListeningStats(track, state.listeningAttempts).completed,
      ).length,
    [state.listeningAttempts],
  );

  const readingValues = Object.values(state.readingRecords);
  const readingAccuracy =
    readingValues.length > 0
      ? Math.round(
          (readingValues.reduce(
            (sum, record) =>
              sum + (record.total > 0 ? record.bestScore / record.total : 0),
            0,
          ) /
            readingValues.length) *
            100,
        )
      : null;
  const readingAttempts = readingValues.reduce(
    (sum, record) => sum + record.attempts,
    0,
  );

  const values = useMemo(() => {
    return dayKeys.map((key) => {
      if (metric === "minutes") return state.days[key]?.minutes ?? 0;
      if (metric === "words") {
        return state.wordActivity[key]?.studiedWordIds.length ?? 0;
      }
      return listeningByDate.get(key) ?? 0;
    });
  }, [
    dayKeys,
    listeningByDate,
    metric,
    state.days,
    state.wordActivity,
  ]);
  const chartLabels = days.map(
    (day) => `${day.getMonth() + 1}/${day.getDate()}`,
  );
  const periodTotal = values.reduce((sum, value) => sum + value, 0);

  const statusCounts = useMemo(() => {
    const counts = { new: 0, unknown: 0, known: 0, mastered: 0 };
    vocabularyWords.forEach((word) => {
      const status = state.wordProgress[word.id]?.status ?? "new";
      counts[status] += 1;
    });
    return counts;
  }, [state.wordProgress]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Yufeng / Statistics</p>
          <h1 className="mt-2.5 font-serif text-[34px] font-semibold tracking-[-0.035em] text-ink sm:text-[40px]">
            学习统计
          </h1>
          <p className="mt-2 max-w-[650px] text-[12.5px] leading-relaxed text-muted">
            用真实记录看见自己的学习节奏。没有虚构数据，所有数字都来自本机计划、词汇、听力和阅读记录。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sage">真实本地数据</Badge>
          <Badge tone="outline">近 14 天趋势</Badge>
        </div>
      </header>

      <section
        aria-label="学习统计概览"
        className="grid grid-cols-2 gap-3 xl:grid-cols-3"
      >
        <StatCard
          icon={CalendarDays}
          label="学习天数"
          value={studyDays}
          unit="天"
          hint="有真实学习记录的天数"
          tone="sage"
          delay={0}
        />
        <StatCard
          icon={Flame}
          label="连续学习"
          value={stats.streak}
          unit="天"
          hint="当前连续学习记录"
          tone="peach"
          delay={40}
        />
        <StatCard
          icon={BookMarked}
          label="累计词汇"
          value={state.studiedWords.length}
          unit="词"
          hint={`已掌握 ${state.masteredWords.length} 词`}
          tone="mist"
          delay={80}
        />
        <StatCard
          icon={Clock3}
          label="学习时长"
          value={studyMinutes}
          unit="分钟"
          hint="按已完成学习计划估算"
          tone="sand"
          delay={120}
        />
        <StatCard
          icon={Headphones}
          label="听力练习"
          value={listeningAttempts}
          unit="次"
          hint={
            listeningAccuracy === null
              ? "尚无听力记录"
              : `平均正确率 ${listeningAccuracy}%`
          }
          tone="peach"
          delay={160}
        />
        <StatCard
          icon={BookOpenText}
          label="阅读平均分"
          value={readingAccuracy ?? 0}
          unit="%"
          hint={
            readingAccuracy === null
              ? "尚无阅读成绩"
              : `已完成 ${readingValues.length} 篇`
          }
          tone="sage"
          delay={200}
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-12 xl:gap-5">
        <section
          className="surface-card p-5 sm:p-6 xl:col-span-8"
          aria-labelledby="trend-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="size-4 text-sage-deep" aria-hidden="true" />
                <h2
                  id="trend-title"
                  className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
                >
                  学习趋势
                </h2>
              </div>
              <p className="mt-1 text-[9.5px] text-muted">
                近 14 天 · 共 {periodTotal}{" "}
                {metricConfig[metric].unit}
              </p>
            </div>
            <div
              className="flex rounded-full border border-line bg-canvas p-1"
              role="group"
              aria-label="趋势指标"
            >
              {(Object.keys(metricConfig) as TrendMetric[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMetric(id)}
                  className={cn(
                    "h-7 rounded-full px-2.5 text-[9px] font-medium transition-colors",
                    metric === id
                      ? "bg-surface text-ink shadow-soft"
                      : "text-muted hover:text-ink",
                  )}
                  aria-pressed={metric === id}
                >
                  {metricConfig[id].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <TrendChart
              values={values}
              labels={chartLabels}
              color={metricConfig[metric].color}
              unit={metricConfig[metric].unit}
            />
          </div>
        </section>

        <section
          className="surface-card p-5 sm:p-6 xl:col-span-4"
          aria-labelledby="calendar-title"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="calendar-title"
                className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
              >
                学习日历
              </h2>
              <p className="mt-0.5 text-[9.5px] text-muted">
                最近 14 天真实活动
              </p>
            </div>
            <Badge tone="outline">{studyDays} 天有记录</Badge>
          </div>

          <div
            className="mx-auto mt-5 grid max-w-[320px] grid-cols-7 gap-1.5"
            style={{ gridTemplateColumns: "repeat(7, minmax(0, 1fr))" }}
          >
            {dayKeys.map((key, index) => {
              const day = state.days[key];
              const words =
                state.wordActivity[key]?.studiedWordIds.length ?? 0;
              const listens = listeningByDate.get(key) ?? 0;
              const reads = readingByDate.get(key) ?? 0;
              const activeSignals = [
                (day?.minutes ?? 0) > 0,
                words > 0,
                listens > 0,
                reads > 0,
              ].filter(Boolean).length;
              const level = Math.min(4, activeSignals);
              const tone = [
                "bg-canvas",
                "bg-sage/20",
                "bg-sage/40",
                "bg-sage/65",
                "bg-sage",
              ][level];
              const date = days[index];
              return (
                <div
                  key={key}
                  className={cn(
                    "aspect-square rounded-[7px] border border-line/60 transition-colors",
                    tone,
                  )}
                  style={{ aspectRatio: "1 / 1" }}
                  title={`${date.getMonth() + 1} 月 ${date.getDate()} 日 · ${
                    day?.minutes ?? 0
                  } 分钟 · ${words} 词 · ${listens} 次听力 · ${reads} 篇阅读`}
                  aria-label={`${date.getMonth() + 1} 月 ${date.getDate()} 日，${
                    day?.minutes ?? 0
                  } 分钟，${words} 个单词，${listens} 次听力，${reads} 篇阅读`}
                />
              );
            })}
          </div>
          <div className="mx-auto mt-3 flex max-w-[320px] items-center justify-between text-[8px] text-muted">
            <span>活动少</span>
            <div className="flex gap-1">
              {["bg-canvas", "bg-sage/20", "bg-sage/40", "bg-sage/65", "bg-sage"].map(
                (tone) => (
                  <span
                    key={tone}
                    className={cn("size-2 rounded-[2px] border border-line/60", tone)}
                  />
                ),
              )}
            </div>
            <span>活动多</span>
          </div>
          <div className="mt-5 space-y-2 border-t border-line pt-4 text-[9.5px]">
            <p className="flex justify-between text-muted">
              <span>今日学习</span>
              <strong className="text-ink">
                {state.days[toDateKey(new Date())]?.minutes ?? 0} 分钟
              </strong>
            </p>
            <p className="flex justify-between text-muted">
              <span>今日单词</span>
              <strong className="text-ink">
                {state.wordActivity[toDateKey(new Date())]?.studiedWordIds
                  .length ?? 0}{" "}
                词
              </strong>
            </p>
            <p className="flex justify-between text-muted">
              <span>今日练习</span>
              <strong className="text-ink">
                {(listeningByDate.get(toDateKey(new Date())) ?? 0) +
                  (readingByDate.get(toDateKey(new Date())) ?? 0)}{" "}
                次
              </strong>
            </p>
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-ink">词汇掌握度</h2>
            <Badge tone="sage">{state.studiedWords.length} / {vocabularyWords.length}</Badge>
          </div>
          <div className="mt-4 space-y-3">
            {[
              { label: "已掌握", value: statusCounts.mastered, color: "bg-ink" },
              { label: "认识", value: statusCounts.known, color: "bg-sage" },
              { label: "不认识", value: statusCounts.unknown, color: "bg-peach" },
              { label: "新词", value: statusCounts.new, color: "bg-line-strong" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-[9px] text-muted">
                  <span>{item.label}</span>
                  <span className="font-semibold text-ink">{item.value}</span>
                </div>
                <ProgressBar
                  value={item.value}
                  max={vocabularyWords.length}
                  label={item.label}
                  className="mt-1 h-1 bg-canvas"
                  barClassName={item.color}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-ink">听力成绩</h2>
            <Badge tone="peach">
              {completedListening}/{listeningTracks.length} 篇完成
            </Badge>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <p className="font-serif text-[34px] font-semibold leading-none text-ink">
              {listeningAccuracy === null ? "—" : `${listeningAccuracy}%`}
            </p>
            <p className="text-[9px] text-muted">
              平均正确率 · {listeningAttempts} 次练习
            </p>
          </div>
          <div className="mt-4 space-y-2">
            {listeningTracks.map((track) => {
              const trackStats = getTrackListeningStats(
                track,
                state.listeningAttempts,
              );
              return (
                <div
                  key={track.id}
                  className="flex items-center justify-between gap-2 border-t border-line/70 pt-2 text-[9px]"
                >
                  <span className="min-w-0 truncate text-muted">
                    {track.title}
                  </span>
                  <span className="shrink-0 font-semibold text-ink">
                    {trackStats.comprehensionAccuracy === null
                      ? "未练习"
                      : `${trackStats.comprehensionAccuracy}%`}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-ink">阅读成绩</h2>
            <Badge tone="sage">
              {readingValues.length}/{readingArticles.length} 篇已读
            </Badge>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <p className="font-serif text-[34px] font-semibold leading-none text-ink">
              {readingAccuracy === null ? "—" : `${readingAccuracy}%`}
            </p>
            <p className="text-[9px] text-muted">
              平均最好成绩 · {readingAttempts} 次测试
            </p>
          </div>
          <div className="mt-4 space-y-2">
            {readingArticles.map((article) => {
              const record = state.readingRecords[article.id];
              return (
                <div
                  key={article.id}
                  className="flex items-center justify-between gap-2 border-t border-line/70 pt-2 text-[9px]"
                >
                  <span className="min-w-0 truncate text-muted">
                    {article.title}
                  </span>
                  <span className="shrink-0 font-semibold text-ink">
                    {record
                      ? `${record.bestScore}/${record.total}`
                      : "未测试"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <p className="px-1 text-[9.5px] leading-relaxed text-muted">
        学习时长按已完成学习计划估算；学习天数、词汇、听力、阅读和趋势均来自本机真实记录，不使用预置或虚构数据。
      </p>
    </div>
  );
}
