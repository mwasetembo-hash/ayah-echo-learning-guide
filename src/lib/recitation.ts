import { useCallback, useEffect, useRef, useState } from "react";
import { verseKey } from "./reading-progress";

export type RecitationStatus = "idle" | "loading" | "playing" | "paused";

export function getRecitationUrl(surahNumber: number, verseNumber: number) {
  const surah = String(surahNumber).padStart(3, "0");
  const verse = String(verseNumber).padStart(3, "0");
  return `https://everyayah.com/data/Alafasy_128kbps/${surah}${verse}.mp3`;
}

export function useVerseRecitation() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeKeyRef = useRef<string | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [status, setStatus] = useState<RecitationStatus>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audioRef.current = audio;

    const handlePlaying = () => {
      setStatus("playing");
      setError("");
    };
    const handlePause = () => {
      if (activeKeyRef.current) setStatus("paused");
    };
    const handleWaiting = () => {
      if (activeKeyRef.current) setStatus("loading");
    };
    const handleError = () => {
      if (!activeKeyRef.current) return;
      setStatus("paused");
      setError("This recitation could not be loaded. Check your connection and try again.");
    };

    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handlePause);
    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handlePause);
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("error", handleError);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    activeKeyRef.current = null;
    setActiveKey(null);
    setStatus("idle");
    setError("");
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
  }, []);

  const toggle = useCallback(async (surahNumber: number, verseNumber: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const key = verseKey(surahNumber, verseNumber);

    if (activeKeyRef.current === key && !audio.paused) {
      audio.pause();
      return;
    }

    if (activeKeyRef.current !== key) {
      activeKeyRef.current = key;
      setActiveKey(key);
      audio.src = getRecitationUrl(surahNumber, verseNumber);
    }
    setStatus("loading");
    setError("");
    try {
      await audio.play();
    } catch {
      if (activeKeyRef.current !== key) return;
      setStatus("paused");
      setError("The recitation could not start. Try the play button again.");
    }
  }, []);

  return { activeKey, status, error, toggle, stop };
}
