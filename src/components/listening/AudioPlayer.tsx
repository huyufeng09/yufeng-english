import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import {
  Headphones,
  Pause,
  Play,
  Repeat2,
  RotateCcw,
  RotateCw,
  Volume2,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  formatAudioTime,
  getTrackAudioSrc,
} from "../../lib/listening";
import { cn } from "../../lib/utils";
import type { ListeningTrack } from "../../types";
import { Badge } from "../ui/Badge";

const SPEEDS = [0.75, 1, 1.25] as const;

export function AudioPlayer({
  track,
  audioRef,
  onPlaybackStart,
}: {
  track: ListeningTrack;
  audioRef: RefObject<HTMLAudioElement | null>;
  onPlaybackStart: () => void;
}) {
  const { notify } = useApp();
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [rate, setRate] = useState(1);
  const [loop, setLoop] = useState(false);

  const bars = useMemo(
    () =>
      Array.from({ length: 58 }, (_, index) => {
        const value =
          Math.abs(Math.sin(index * 0.51) * 0.72) +
          Math.abs(Math.cos(index * 0.19) * 0.28);
        return Math.round(10 + value * 42);
      }),
    [],
  );

  const progress =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.readyState === 0) audio.load();
  }, [audioRef, track.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = rate;
  }, [audioRef, rate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = loop;
  }, [audioRef, loop]);

  const seekTo = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(duration)) return;
    const next = Math.max(0, Math.min(value, duration));
    audio.currentTime = next;
    setCurrentTime(next);
  };

  const handlePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (audio.readyState === 0) audio.load();
    onPlaybackStart();
    try {
      await audio.play();
    } catch {
      notify("音频播放失败，请刷新页面后重试。");
    }
  };

  return (
    <section
      className="relative overflow-hidden rounded-panel bg-ink p-5 text-white shadow-card sm:p-7"
      aria-labelledby="audio-player-title"
    >
      <div
        className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full border border-white/[0.045]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-6 top-8 size-40 rounded-full border border-white/[0.06]"
        aria-hidden="true"
      />

      <audio
        ref={audioRef}
        src={getTrackAudioSrc(track.id)}
        preload="metadata"
        onLoadedMetadata={(event) => {
          setDuration(Number.isFinite(event.currentTarget.duration)
            ? event.currentTarget.duration
            : 0);
          event.currentTarget.playbackRate = rate;
          event.currentTarget.loop = loop;
        }}
        onTimeUpdate={(event) =>
          setCurrentTime(event.currentTarget.currentTime)
        }
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => notify("音频加载失败，请刷新页面后重试。")}
      />

      <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="sage">{track.category}</Badge>
            <Badge tone="outline" className="border-white/15 text-white/55">
              {track.level}
            </Badge>
            <span className="text-[9px] uppercase tracking-[0.14em] text-white/35">
              {track.accent} · 本地音频
            </span>
          </div>
          <h2
            id="audio-player-title"
            className="mt-3 font-serif text-[27px] font-medium leading-[1.2] tracking-[-0.03em] text-white sm:text-[32px]"
          >
            {track.title}
          </h2>
          <p className="mt-2 max-w-[520px] text-[11px] leading-relaxed text-white/45">
            {track.description}
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.055] px-3 py-1.5 text-[9px] text-white/45">
          <Headphones className="size-3.5" aria-hidden="true" />
          {track.durationLabel}
        </span>
      </div>

      <div
        className="relative z-10 mt-6 flex h-[72px] items-center gap-[3px] overflow-hidden"
        aria-hidden="true"
      >
        {bars.map((height, index) => (
          <i
            key={index}
            className={cn(
              "block w-full rounded-full transition-colors duration-200",
              index / bars.length <= progress / 100
                ? "bg-peach/80"
                : "bg-white/15",
            )}
            style={{ height }}
          />
        ))}
      </div>

      <div className="relative z-10 mt-2">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[9px] text-white/45">
            {formatAudioTime(currentTime)}
          </span>
          <span className="font-mono text-[9px] text-white/45">
            {formatAudioTime(duration)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.05}
          value={Math.min(currentTime, duration || 0)}
          onChange={(event) => seekTo(Number(event.target.value))}
          className="audio-range mt-1.5 w-full"
          style={
            { "--range-progress": `${progress}%` } as CSSProperties
          }
          aria-label="播放进度"
        />
      </div>

      <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">
        <button
          type="button"
          onClick={() => seekTo(currentTime - 10)}
          className="grid size-9 place-items-center rounded-full border border-white/12 bg-white/[0.04] text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="后退 10 秒"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handlePlay}
          className="grid size-14 place-items-center rounded-full bg-peach text-ink shadow-[0_10px_28px_rgba(233,189,166,0.22)] transition-transform hover:scale-105"
          aria-label={playing ? "暂停音频" : "播放音频"}
        >
          {playing ? (
            <Pause className="size-5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => seekTo(currentTime + 10)}
          className="grid size-9 place-items-center rounded-full border border-white/12 bg-white/[0.04] text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="前进 10 秒"
        >
          <RotateCw className="size-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setLoop((value) => !value)}
          className={cn(
            "ml-1 flex h-9 items-center gap-1.5 rounded-full border px-3 text-[9.5px] font-semibold transition-colors",
            loop
              ? "border-sage bg-sage/15 text-sage"
              : "border-white/12 text-white/45 hover:text-white/75",
          )}
          aria-pressed={loop}
        >
          <Repeat2 className="size-3.5" aria-hidden="true" />
          循环
        </button>

        <div className="ml-auto flex items-center gap-2">
          <Volume2 className="size-3.5 text-white/35" aria-hidden="true" />
          <div className="flex rounded-full border border-white/10 bg-white/[0.04] p-1">
            {SPEEDS.map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => {
                  setRate(speed);
                  if (audioRef.current) audioRef.current.playbackRate = speed;
                }}
                className={cn(
                  "h-6 rounded-full px-2 font-mono text-[8px] transition-colors",
                  rate === speed
                    ? "bg-white/14 text-white"
                    : "text-white/35 hover:text-white/70",
                )}
                aria-pressed={rate === speed}
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
