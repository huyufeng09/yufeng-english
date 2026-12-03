import { clamp, cn } from "../../lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  label?: string;
}

export function ProgressBar({
  value,
  max = 100,
  className,
  barClassName,
  label,
}: ProgressBarProps) {
  const percent = max <= 0 ? 0 : clamp((value / max) * 100, 0, 100);
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-line/80",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full bg-sage transition-[width] duration-500 ease-out",
          barClassName,
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
