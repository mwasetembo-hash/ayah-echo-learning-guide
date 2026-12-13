import { useCallback, useEffect, useState } from "react";
import {
  createDefaultProgress,
  localDayKey,
  parseReadingProgress,
  READING_PROGRESS_STORAGE_KEY,
  setDailyGoal,
  toggleReadVerse,
  type ReadingProgress,
} from "./reading-progress";

export function useReadingProgress() {
  const [progress, setProgress] = useState<ReadingProgress>(createDefaultProgress);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      setProgress(parseReadingProgress(window.localStorage.getItem(READING_PROGRESS_STORAGE_KEY)));
    } catch {
      setProgress(createDefaultProgress());
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(READING_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Reading still works when this browser blocks local storage.
    }
  }, [progress, storageReady]);

  const toggleVerse = useCallback((surahNumber: number, verseNumber: number) => {
    setProgress((current) => toggleReadVerse(current, surahNumber, verseNumber, localDayKey()));
  }, []);

  const changeDailyGoal = useCallback((goal: number) => {
    setProgress((current) => setDailyGoal(current, goal));
  }, []);

  return { progress, toggleVerse, changeDailyGoal };
}
