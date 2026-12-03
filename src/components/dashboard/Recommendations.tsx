import type { CSSProperties } from "react";
import {
  ArrowUpRight,
  BookMarked,
  Clock3,
  Headphones,
} from "lucide-react";
import { Link } from "react-router-dom";
import { recommendedContent } from "../../data/content";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/Badge";

const contentStyles = {
  article: {
    icon: BookMarked,
    card: "bg-sage-soft/85 hover:bg-sage-soft",
    iconBox: "bg-sage text-white",
    line: "#83A995",
  },
  listening: {
    icon: Headphones,
    card: "bg-peach-soft/85 hover:bg-peach-soft",
    iconBox: "bg-peach text-ink",
    line: "#E9BDA6",
  },
} as const;

export function Recommendations({ className }: { className?: string }) {
  return (
    <section
      className={cn("stagger-in", className)}
      style={{ "--delay": "380ms" } as CSSProperties}
      aria-labelledby="recommendations-title"
    >
      <div className="mb-3 flex items-center justify-between gap-3 px-0.5">
        <div>
          <h2
            id="recommendations-title"
            className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
          >
            今日推荐
          </h2>
          <p className="mt-0.5 text-[10px] text-muted">
            为今天的阅读与精听准备一点材料
          </p>
        </div>
        <Badge tone="outline">示例材料</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {recommendedContent.map((item) => {
          const style = contentStyles[item.type];
          const Icon = style.icon;
          return (
            <Link
              key={item.id}
              to={item.route}
              className={cn(
                "group relative flex min-h-[196px] flex-col overflow-hidden rounded-card border border-line/60 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft",
                style.card,
              )}
            >
              <svg
                className="pointer-events-none absolute -bottom-5 -right-6 h-32 w-40 opacity-25"
                viewBox="0 0 180 140"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 92c40-18 58 4 92-14s48-24 80-10"
                  stroke={style.line}
                  strokeWidth="1"
                />
                <path
                  d="M18 112c34-14 56 4 86-12s42-20 70-8"
                  stroke={style.line}
                  strokeWidth="1"
                />
              </svg>

              <div className="relative z-10 flex items-center justify-between gap-3">
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-[11px]",
                    style.iconBox,
                  )}
                >
                  <Icon className="size-[17px]" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-white/55 px-2.5 py-1 font-mono text-[8.5px] text-ink/60">
                  {item.tag} · {item.level}
                </span>
              </div>

              <div className="relative z-10 mt-5">
                <h3 className="font-serif text-[21px] font-semibold leading-[1.25] tracking-[-0.025em] text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[10.5px] leading-[1.7] text-ink/55">
                  {item.description}
                </p>
              </div>

              <div className="relative z-10 mt-auto flex items-center justify-between pt-4 text-[10px] text-ink/55">
                <span className="flex items-center gap-1.5">
                  <Clock3 className="size-3" aria-hidden="true" />
                  {item.duration}
                </span>
                <span className="flex items-center gap-1 font-semibold text-ink/70 transition-colors group-hover:text-ink">
                  查看材料
                  <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
