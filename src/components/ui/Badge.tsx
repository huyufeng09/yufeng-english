import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type BadgeTone = "neutral" | "sage" | "peach" | "dark" | "outline";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-canvas text-muted",
  sage: "bg-sage-soft text-sage-deep",
  peach: "bg-peach-soft text-peach-deep",
  dark: "bg-ink text-white",
  outline: "border border-line bg-transparent text-muted",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-[10px] font-semibold tracking-[0.04em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
