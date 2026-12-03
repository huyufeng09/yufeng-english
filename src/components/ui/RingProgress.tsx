import type { ReactNode } from "react";
import { clamp, cn } from "../../lib/utils";

interface RingProgressProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  trackClassName?: string;
  progressClassName?: string;
  children?: ReactNode;
  label?: string;
}

export function RingProgress({
  value,
  max = 100,
  size = 112,
  strokeWidth = 6,
  className,
  trackClassName = "stroke-white/12",
  progressClassName = "stroke-peach",
  children,
  label = "学习进度",
}: RingProgressProps) {
  const percent = max <= 0 ? 0 : clamp((value / max) * 100, 0, 100);
  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}：${Math.round(percent)}%`}
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          strokeWidth={strokeWidth}
          className={trackClassName}
        />
        <circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100 - percent}
          className={cn(
            "transition-[stroke-dashoffset] duration-700 ease-out",
            progressClassName,
          )}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
