import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

interface SpeakOptions {
  rate?: number;
  lang?: "en-US" | "en-GB";
  onEnd?: () => void;
}

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (text: string, options: SpeakOptions = {}): boolean => {
      if (!supported) return false;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = options.lang ?? "en-US";
      utterance.rate = options.rate ?? 0.95;
      utterance.pitch = 1;

      const voices = window.speechSynthesis.getVoices();
      const language = (options.lang ?? "en-US").toLowerCase();
      const voice =
        voices.find(
          (item) =>
            item.lang.toLowerCase() === language &&
            /samantha|aria|jenny|google/i.test(item.name),
        ) ??
        voices.find(
          (item) => item.lang.toLowerCase() === language,
        ) ??
        voices.find((item) => item.lang.toLowerCase().startsWith("en"));

      if (voice) utterance.voice = voice;

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => {
        setSpeaking(false);
        options.onEnd?.();
      };
      utterance.onerror = () => {
        setSpeaking(false);
        options.onEnd?.();
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      return true;
    },
    [supported],
  );

  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  return useMemo(
    () => ({ supported, speaking, speak, stop }),
    [speak, speaking, stop, supported],
  );
}
