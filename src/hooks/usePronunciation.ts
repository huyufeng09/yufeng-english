import { useCallback, useEffect, useRef, useState } from "react";
import type { DailyWord } from "../types";
import { useSpeech } from "./useSpeech";

type Accent = "uk" | "us";
type PronunciationSource = "audio" | "speech" | null;

interface DictionaryPhonetic {
  audio?: string;
}

interface DictionaryEntry {
  phonetics?: DictionaryPhonetic[];
}

interface PronunciationResult {
  ok: boolean;
  source: PronunciationSource;
  message?: string;
}

const audioCache = new Map<
  string,
  { uk?: string; us?: string; fallback?: string }
>();

let audioLookupBlockedUntil = 0;

async function lookupAudio(
  word: string,
  accent: Accent,
): Promise<string | undefined> {
  const cached = audioCache.get(word);
  if (cached?.uk || cached?.us || cached?.fallback) {
    return cached[accent] ?? cached.fallback;
  }

  if (Date.now() < audioLookupBlockedUntil) return undefined;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 1600);

  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
      { signal: controller.signal },
    );
    if (!response.ok) throw new Error(`Dictionary API ${response.status}`);

    const data = (await response.json()) as DictionaryEntry[];
    const urls = data
      .flatMap((entry) => entry.phonetics ?? [])
      .map((phonetic) => phonetic.audio?.trim())
      .filter((url): url is string => Boolean(url));

    if (urls.length === 0) {
      audioCache.set(word, {});
      return undefined;
    }

    const uk = urls.find((url) => /[-_/]uk\.mp3|[-_/]gb\.mp3/i.test(url));
    const us = urls.find((url) => /[-_/]us\.mp3/i.test(url));
    const fallback = urls[0];
    audioCache.set(word, { uk, us, fallback });
    return accent === "uk" ? uk ?? fallback : us ?? fallback;
  } catch {
    audioLookupBlockedUntil = Date.now() + 5 * 60_000;
    return undefined;
  } finally {
    window.clearTimeout(timer);
  }
}

export function usePronunciation() {
  const {
    speak: speakFallback,
    stop: stopSpeech,
    supported: speechSupported,
    speaking: speechSpeaking,
  } = useSpeech();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const requestId = useRef(0);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<PronunciationSource>(null);

  const stop = useCallback(() => {
    requestId.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    stopSpeech();
    setAudioPlaying(false);
    setLoading(false);
    setSource(null);
  }, [stopSpeech]);

  const play = useCallback(
    async (word: DailyWord, accent: Accent): Promise<PronunciationResult> => {
      stop();
      const currentRequest = requestId.current;
      setLoading(true);

      const playAudio = async (url: string): Promise<boolean> => {
        try {
          const audio = new Audio(url);
          audio.preload = "auto";
          audioRef.current = audio;
          audio.onended = () => {
            setAudioPlaying(false);
            setSource(null);
          };
          audio.onerror = () => {
            setAudioPlaying(false);
          };
          await audio.play();
          if (requestId.current !== currentRequest) return true;
          setAudioPlaying(true);
          setSource("audio");
          return true;
        } catch {
          return false;
        }
      };

      try {
        const direct =
          accent === "uk" ? word.audioUk : word.audioUs;
        if (direct && (await playAudio(direct))) {
          return { ok: true, source: "audio" };
        }

        const remote = await lookupAudio(word.word, accent);
        if (requestId.current !== currentRequest) {
          return { ok: false, source: null };
        }
        if (remote && (await playAudio(remote))) {
          return { ok: true, source: "audio" };
        }

        const started = speakFallback(word.word, {
          lang: accent === "uk" ? "en-GB" : "en-US",
          onEnd: () => setSource(null),
        });
        if (started) {
          setSource("speech");
          return { ok: true, source: "speech" };
        }

        setSource(null);
        return {
          ok: false,
          source: null,
          message:
            "真实音频和浏览器语音都不可用，请检查网络或换用 Chrome / Edge。",
        };
      } finally {
        if (requestId.current === currentRequest) setLoading(false);
      }
    },
    [speakFallback, stop],
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      stopSpeech();
    };
  }, [stopSpeech]);

  return {
    play,
    stop,
    loading,
    playing: audioPlaying || speechSpeaking,
    source,
    speechSupported,
  };
}
