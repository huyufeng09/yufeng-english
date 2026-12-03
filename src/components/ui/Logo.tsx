import { cn } from "../../lib/utils";

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-ink shadow-[0_6px_16px_rgba(23,45,53,0.16)]">
        <svg
          viewBox="0 0 40 40"
          className="size-9"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10.5 11.5c4.8 0 7.6 0 11.6 0M9.5 17.8c5.6 0 9.6 0 14.4 0M11 24c4 0 7.2 0 11.2 0"
            stroke="#83A995"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16.5 27.3c0 3.8 2.5 6.2 6.1 6.2 3.6 0 5.9-2.4 5.9-6.2"
            stroke="#E9BDA6"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M24 11.8c6 .7 9.6 4 10.2 9.6M25 17c4 .6 6.4 3 6.9 6.4"
            stroke="#E9BDA6"
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity=".82"
          />
        </svg>
      </span>
      {!compact ? (
        <span className="flex min-w-0 flex-col">
          <span className="font-serif text-[20px] font-semibold leading-none tracking-[0.12em] text-ink">
            雨风英语
          </span>
          <span className="mt-1.5 text-[8px] font-semibold leading-none tracking-[0.24em] text-muted">
            YUFENG ENGLISH
          </span>
        </span>
      ) : null}
    </span>
  );
}
