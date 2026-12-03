import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

type Tone = "sage" | "peach" | "sand" | "mist";

const tones: Record<Tone, string> = {
  sage: "bg-sage-soft text-sage-deep",
  peach: "bg-peach-soft text-peach-deep",
  sand: "bg-[#f1eee6] text-[#88775a]",
  mist: "bg-[#edf1f2] text-ink-soft",
};

export function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  hint,
  tone,
  delay,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  unit: string;
  hint: string;
  tone: Tone;
  delay: number;
}) {
  return (
    <article
      className="stagger-in surface-card group flex min-h-[116px] items-start gap-4 p-4 sm:p-5"
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-[13px] transition-transform duration-300 group-hover:-translate-y-0.5",
          tones[tone],
        )}
      >
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[10.5px] font-medium tracking-[0.02em] text-muted">
          {label}
        </p>
        <p className="mt-1.5 flex items-baseline gap-1 text-ink">
          <span className="font-serif text-[29px] font-semibold leading-none tracking-[-0.03em]">
            {value}
          </span>
          <span className="text-[10px] text-muted">{unit}</span>
        </p>
        <p className="mt-2 line-clamp-2 text-[9.5px] leading-[1.5] text-muted/90">
          {hint}
        </p>
      </div>
    </article>
  );
}
