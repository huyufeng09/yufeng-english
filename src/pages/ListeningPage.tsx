import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  Headphones,
  PenLine,
  Target,
} from "lucide-react";
import { AudioPlayer } from "../components/listening/AudioPlayer";
import { ComprehensionQuiz } from "../components/listening/ComprehensionQuiz";
import { DictationPractice } from "../components/listening/DictationPractice";
import {
  TranscriptPanel,
  type TranscriptMode,
} from "../components/listening/TranscriptPanel";
import { StatCard } from "../components/dashboard/StatCard";
import { Badge } from "../components/ui/Badge";
import { buttonStyles } from "../components/ui/Button";
import { ProgressBar } from "../components/ui/ProgressBar";
import { RingProgress } from "../components/ui/RingProgress";
import { useApp } from "../context/AppContext";
import { listeningTracks } from "../data/listening";
import {
  getTrackListeningStats,
  type TrackListeningStats,
} from "../lib/listening";
import { cn, toDateKey } from "../lib/utils";

export function ListeningPage() {
  const {
    listeningAttempts,
    notify,
  } = useApp();
  const [selectedTrackId, setSelectedTrackId] = useState(
    listeningTracks[0].id,
  );
  const [transcriptMode, setTranscriptMode] =
    useState<TranscriptMode>("hidden");
  const [playingClipKey, setPlayingClipKey] = useState<string | null>(null);
  const mainAudioRef = useRef<HTMLAudioElement | null>(null);
  const clipAudioRef = useRef<HTMLAudioElement | null>(null);

  const track =
    listeningTracks.find((item) => item.id === selectedTrackId) ??
    listeningTracks[0];

  const statsByTrack = useMemo(() => {
    return new Map<string, TrackListeningStats>(
      listeningTracks.map((item) => [
        item.id,
        getTrackListeningStats(item, listeningAttempts),
      ]),
    );
  }, [listeningAttempts]);

  const trackStats =
    statsByTrack.get(track.id) ??
    getTrackListeningStats(track, listeningAttempts);

  const overallAccuracy = useMemo(() => {
    if (listeningAttempts.length === 0) return null;
    const total = listeningAttempts.reduce((sum, attempt) => {
      if (attempt.total <= 0) return sum;
      return sum + attempt.score / attempt.total;
    }, 0);
    return Math.round((total / listeningAttempts.length) * 100);
  }, [listeningAttempts]);

  const completedTracks = useMemo(
    () =>
      listeningTracks.filter(
        (item) => statsByTrack.get(item.id)?.completed,
      ).length,
    [statsByTrack],
  );

  const todayAttempts = useMemo(() => {
    const today = toDateKey(new Date());
    return listeningAttempts.filter(
      (attempt) => toDateKey(new Date(attempt.createdAt)) === today,
    ).length;
  }, [listeningAttempts]);

  const stopClip = useCallback(() => {
    if (clipAudioRef.current) {
      clipAudioRef.current.pause();
      clipAudioRef.current.src = "";
      clipAudioRef.current = null;
    }
    setPlayingClipKey(null);
  }, []);

  const playClip = useCallback(
    (src: string, key: string) => {
      if (playingClipKey === key) {
        stopClip();
        return;
      }
      mainAudioRef.current?.pause();
      stopClip();
      const audio = new Audio(src);
      clipAudioRef.current = audio;
      audio.onended = () => {
        setPlayingClipKey((current) => (current === key ? null : current));
        clipAudioRef.current = null;
      };
      audio.onerror = () => {
        setPlayingClipKey(null);
        notify("逐句音频加载失败，请刷新页面后重试。");
      };
      audio
        .play()
        .then(() => setPlayingClipKey(key))
        .catch(() => {
          setPlayingClipKey(null);
          notify("逐句音频播放失败。");
        });
    },
    [notify, playingClipKey, stopClip],
  );

  useEffect(() => {
    return () => {
      mainAudioRef.current?.pause();
      if (clipAudioRef.current) {
        clipAudioRef.current.pause();
        clipAudioRef.current.src = "";
      }
    };
  }, []);

  const selectTrack = (trackId: string) => {
    if (trackId === track.id) return;
    mainAudioRef.current?.pause();
    stopClip();
    setTranscriptMode("hidden");
    setSelectedTrackId(trackId);
  };

  const scrollTo = (id: string) => {
    window.setTimeout(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const openTranscript = () => {
    setTranscriptMode("both");
    scrollTo("transcript-panel");
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Yufeng / Listening</p>
          <h1 className="mt-2.5 font-serif text-[34px] font-semibold tracking-[-0.035em] text-ink sm:text-[40px]">
            听力训练
          </h1>
          <p className="mt-2 max-w-[650px] text-[12.5px] leading-relaxed text-muted">
            先盲听，再逐句精听，最后用理解和听写确认自己真的听懂了。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sage">第三阶段 · 已开放</Badge>
          <Badge tone="outline">本地离线音频</Badge>
        </div>
      </header>

      <section
        aria-label="听力学习数据"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <StatCard
          icon={Headphones}
          label="练习次数"
          value={listeningAttempts.length}
          unit="次"
          hint="理解与听写提交都会记录"
          tone="peach"
          delay={0}
        />
        <StatCard
          icon={Target}
          label="平均正确率"
          value={overallAccuracy ?? 0}
          unit="%"
          hint={
            overallAccuracy === null
              ? "完成练习后生成"
              : "综合理解题与听写结果"
          }
          tone="sage"
          delay={60}
        />
        <StatCard
          icon={CheckCircle2}
          label="已完成材料"
          value={completedTracks}
          unit={`/ ${listeningTracks.length}`}
          hint="理解与听写全部完成"
          tone="mist"
          delay={120}
        />
        <StatCard
          icon={CalendarCheck2}
          label="今日练习"
          value={todayAttempts}
          unit="次"
          hint="只统计今天提交的练习"
          tone="sand"
          delay={180}
        />
      </section>

      <section aria-labelledby="track-selector-title">
        <div className="mb-3 flex items-center justify-between gap-3 px-0.5">
          <div>
            <h2
              id="track-selector-title"
              className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
            >
              选择听力材料
            </h2>
            <p className="mt-0.5 text-[10px] text-muted">
              三篇不同主题，全部支持离线播放与逐句重播
            </p>
          </div>
          <Badge tone="outline">{listeningTracks.length} 篇</Badge>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {listeningTracks.map((item) => {
            const stats =
              statsByTrack.get(item.id) ??
              getTrackListeningStats(item, listeningAttempts);
            const active = item.id === track.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTrack(item.id)}
                className={cn(
                  "group flex flex-col rounded-card border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft",
                  active
                    ? "border-ink bg-surface shadow-card"
                    : "border-line bg-surface/65 hover:border-line-strong",
                )}
                aria-pressed={active}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge
                      tone={active ? "sage" : "outline"}
                      className="h-5 px-2 text-[8.5px]"
                    >
                      {item.category}
                    </Badge>
                    <span className="font-mono text-[8.5px] text-muted">
                      {item.level}
                    </span>
                  </div>
                  <span className="text-[8.5px] text-muted">
                    {item.durationLabel}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-[17px] font-semibold leading-snug tracking-[-0.02em] text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-[9.5px] leading-[1.65] text-muted">
                  {item.description}
                </p>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[8.5px] text-muted">
                    <span>
                      {stats.completed
                        ? "已完成"
                        : stats.progress > 0
                          ? "进行中"
                          : "未开始"}
                    </span>
                    <span className="font-mono">{stats.progress}%</span>
                  </div>
                  <ProgressBar
                    value={stats.progress}
                    label={`${item.title} 完成度`}
                    className="mt-1.5 h-1 bg-canvas"
                    barClassName={stats.completed ? "bg-sage" : "bg-peach"}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-12 xl:gap-5">
        <div className="min-w-0 xl:col-span-8">
          <AudioPlayer
            key={track.id}
            track={track}
            audioRef={mainAudioRef}
            onPlaybackStart={stopClip}
          />
        </div>

        <section className="surface-card flex h-full flex-col p-5 sm:p-6 xl:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                本篇进度
              </h2>
              <p className="mt-0.5 text-[9.5px] text-muted">
                按答对的理解题与听写句计算
              </p>
            </div>
            <Badge tone={trackStats.completed ? "sage" : "outline"}>
              {trackStats.completed ? "已完成" : `${trackStats.progress}%`}
            </Badge>
          </div>

          <div className="mt-5 flex justify-center">
            <RingProgress
              value={trackStats.progress}
              max={100}
              size={122}
              strokeWidth={5}
              trackClassName="stroke-line"
              progressClassName="stroke-sage"
              label={`${track.title} 完成度`}
            >
              <span className="text-center">
                <span className="block font-serif text-[28px] font-semibold leading-none text-ink">
                  {trackStats.progress}%
                </span>
                <span className="mt-1.5 block text-[8px] uppercase tracking-[0.12em] text-muted">
                  Progress
                </span>
              </span>
            </RingProgress>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-2">
            {[
              { label: "练习次数", value: `${trackStats.practiceCount} 次` },
              {
                label: "理解正确率",
                value:
                  trackStats.comprehensionAccuracy === null
                    ? "—"
                    : `${trackStats.comprehensionAccuracy}%`,
              },
              {
                label: "听写正确率",
                value:
                  trackStats.dictationAccuracy === null
                    ? "—"
                    : `${trackStats.dictationAccuracy}%`,
              },
              {
                label: "已完成项目",
                value: `${trackStats.correctItemIds.length} / ${trackStats.totalItems}`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[11px] bg-canvas px-3 py-2.5"
              >
                <dt className="text-[8.5px] text-muted">{item.label}</dt>
                <dd className="mt-0.5 text-[11px] font-semibold text-ink">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto space-y-2 pt-4">
            <button
              type="button"
              onClick={openTranscript}
              className={buttonStyles({
                variant: "secondary",
                size: "sm",
                className: "w-full",
              })}
            >
              查看原文与翻译
            </button>
            <button
              type="button"
              onClick={() => scrollTo("dictation-practice")}
              className={buttonStyles({
                variant: "primary",
                size: "sm",
                className: "w-full",
              })}
            >
              <PenLine className="size-3.5" aria-hidden="true" />
              开始听写
            </button>
          </div>
        </section>
      </div>

      <TranscriptPanel
        track={track}
        mode={transcriptMode}
        onModeChange={setTranscriptMode}
        onPlayClip={playClip}
        playingKey={playingClipKey}
      />

      <div className="grid gap-4 xl:grid-cols-12 xl:gap-5">
        <div className="min-w-0 xl:col-span-7">
          <ComprehensionQuiz key={`${track.id}-quiz`} track={track} />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <DictationPractice
            key={`${track.id}-dictation`}
            track={track}
            completedItemIds={trackStats.correctItemIds}
            playingKey={playingClipKey}
            onPlayClip={playClip}
          />
        </div>
      </div>

      <p className="px-1 text-[9.5px] leading-relaxed text-muted">
        音频为项目内置的本地英文 WAV 文件，可离线播放；练习次数、正确率、完成项目和原文查看状态对应的学习记录保存在本机浏览器。
      </p>
    </div>
  );
}
