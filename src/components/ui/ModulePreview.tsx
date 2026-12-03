import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  Clock3,
  LayoutDashboard,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "./Badge";
import { buttonStyles } from "./Button";
import { ProgressBar } from "./ProgressBar";
import { cn } from "../../lib/utils";

type Accent = "sage" | "peach" | "sand";

const accentStyles: Record<
  Accent,
  { icon: string; glow: string; badge: "sage" | "peach" | "outline" }
> = {
  sage: {
    icon: "bg-sage-soft text-sage-deep",
    glow: "bg-sage/20",
    badge: "sage",
  },
  peach: {
    icon: "bg-peach-soft text-peach-deep",
    glow: "bg-peach/20",
    badge: "peach",
  },
  sand: {
    icon: "bg-[#f1eee6] text-[#88775a]",
    glow: "bg-[#c8bda9]/20",
    badge: "outline",
  },
};

export function ModulePreview({
  title,
  english,
  description,
  phase,
  icon: Icon,
  features,
  accent = "sage",
  secondaryAction,
}: {
  title: string;
  english: string;
  description: string;
  phase: string;
  icon: LucideIcon;
  features: string[];
  accent?: Accent;
  secondaryAction?: { label: string; to: string };
}) {
  const styles = accentStyles[accent];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Yufeng / {english}</p>
          <h1 className="mt-2.5 font-serif text-[34px] font-semibold tracking-[-0.035em] text-ink sm:text-[40px]">
            {title}
          </h1>
          <p className="mt-2 max-w-[620px] text-[12.5px] leading-relaxed text-muted">
            {description}
          </p>
        </div>
        <Badge tone={styles.badge} className="h-7 w-fit px-3">
          {phase} · 规划中
        </Badge>
      </header>

      <section className="overflow-hidden rounded-panel border border-line bg-surface shadow-card">
        <div className="grid lg:grid-cols-[1.06fr_0.94fr]">
          <div className="relative overflow-hidden bg-ink p-7 text-white sm:p-9">
            <div
              className={cn(
                "pointer-events-none absolute -right-24 -top-24 size-72 rounded-full blur-[1px]",
                styles.glow,
              )}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-6 top-10 size-44 rounded-full border border-white/[0.06]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-2 top-24 size-28 rounded-full border border-white/[0.08]"
              aria-hidden="true"
            />

            <div className="relative z-10 flex min-h-[330px] flex-col">
              <span
                className={cn(
                  "grid size-12 place-items-center rounded-[15px]",
                  styles.icon,
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-8 text-[9px] font-semibold uppercase tracking-[0.2em] text-sage">
                Module preview
              </p>
              <h2 className="mt-3 max-w-[390px] font-serif text-[29px] font-medium leading-[1.24] tracking-[-0.03em] text-white sm:text-[33px]">
                这个模块，正在被认真打磨。
              </h2>
              <p className="mt-3 max-w-[390px] text-[11.5px] leading-[1.85] text-white/48">
                学习中心、每日单词、听力、阅读、智能复习与学习统计均已完成。个人中心将在后续迭代中补齐。
              </p>

              <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-8">
                <Link
                  to="/"
                  className={buttonStyles({
                    variant: "soft",
                    size: "sm",
                    className: "bg-white text-ink hover:bg-white/90",
                  })}
                >
                  <LayoutDashboard className="size-3.5" aria-hidden="true" />
                  返回学习中心
                </Link>
                <Link
                  to={secondaryAction?.to ?? "/"}
                  state={
                    secondaryAction
                      ? undefined
                      : { scrollTo: "today-plan" }
                  }
                  className={buttonStyles({
                    variant: "ghost",
                    size: "sm",
                    className:
                      "border border-white/12 text-white/70 hover:bg-white/8 hover:text-white",
                  })}
                >
                  <CalendarCheck2 className="size-3.5" aria-hidden="true" />
                  {secondaryAction?.label ?? "查看今日计划"}
                </Link>
              </div>
            </div>
          </div>

          <div className="flex flex-col p-7 sm:p-9">
            <p className="eyebrow">Planned features</p>
            <h2 className="mt-2 text-[17px] font-semibold text-ink">
              将会包含这些能力
            </h2>
            <ul className="mt-5 space-y-0">
              {features.map((feature, index) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 border-b border-line/80 py-3 last:border-b-0"
                >
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-canvas text-[8.5px] font-semibold text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-[12px] leading-relaxed text-body">
                    {feature}
                  </span>
                  <Check
                    className="mt-1 size-3.5 shrink-0 text-sage-deep/55"
                    aria-hidden="true"
                  />
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-7">
              <div className="rounded-[15px] bg-canvas p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold text-ink">
                    <Clock3 className="size-3.5 text-sage-deep" aria-hidden="true" />
                    整体开发进度
                  </span>
                  <span className="font-mono text-[9px] text-muted">4 / 5</span>
                </div>
                <ProgressBar
                  value={4}
                  max={5}
                  label="整体开发进度"
                  className="mt-3 h-1 bg-line"
                />
                <p className="mt-2.5 text-[9.5px] text-muted">
                  第四阶段进行中 · 当前页面为功能预览
                </p>
              </div>
              <Link
                to="/"
                className="mt-4 flex items-center justify-between rounded-[13px] border border-line px-4 py-3 text-[11px] font-semibold text-ink transition-colors hover:border-line-strong hover:bg-canvas"
              >
                回到今天的学习
                <ArrowRight className="size-3.5 text-muted" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <p className="px-1 text-[10px] leading-relaxed text-muted">
        说明：该页为阶段性功能预览，不展示虚构的学习记录。你的实际进度会在对应模块开放后保存在本机。
      </p>
    </div>
  );
}
