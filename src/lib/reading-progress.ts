import { quranIndex, type SurahIndexItem } from "@/data/quran";

export const READING_PROGRESS_STORAGE_KEY = "holy-quran-reading-progress-v1";
export const DEFAULT_DAILY_GOAL = 20;
export const DAILY_GOAL_OPTIONS = [5, 10, 20, 30, 50] as const;

export interface ReadingProgress {
  readVerses: Record<string, string>;
  dailyGoal: number;
}

const surahByNumber = new Map(quranIndex.map((surah) => [surah.number, surah]));

export function verseKey(surahNumber: number, verseNumber: number) {
  return `${surahNumber}:${verseNumber}`;
}

export function localDayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createDefaultProgress(): ReadingProgress {
  return { readVerses: {}, dailyGoal: DEFAULT_DAILY_GOAL };
}

export function toggleReadVerse(
  progress: ReadingProgress,
  surahNumber: number,
  verseNumber: number,
  day = localDayKey(),
): ReadingProgress {
  const key = verseKey(surahNumber, verseNumber);
  const readVerses = { ...progress.readVerses };
  if (readVerses[key]) delete readVerses[key];
  else readVerses[key] = day;
  return { ...progress, readVerses };
}

export function getSurahReadCount(progress: ReadingProgress, surahNumber: number) {
  const prefix = `${surahNumber}:`;
  return Object.keys(progress.readVerses).filter((key) => key.startsWith(prefix)).length;
}

export function getTodayReadCount(progress: ReadingProgress, day = localDayKey()) {
  return Object.values(progress.readVerses).filter((readDay) => readDay === day).length;
}

export function getCompletedSurahs(progress: ReadingProgress, items: SurahIndexItem[] = quranIndex) {
  return items.filter((surah) => getSurahReadCount(progress, surah.number) === surah.verseCount);
}

export function setDailyGoal(progress: ReadingProgress, goal: number): ReadingProgress {
  if (!Number.isInteger(goal) || goal < 1 || goal > 100) return progress;
  return { ...progress, dailyGoal: goal };
}

export function parseReadingProgress(raw: string | null): ReadingProgress {
  if (!raw) return createDefaultProgress();
  try {
    const parsed = JSON.parse(raw) as { readVerses?: unknown; dailyGoal?: unknown };
    const readVerses: Record<string, string> = {};
    if (parsed.readVerses && typeof parsed.readVerses === "object" && !Array.isArray(parsed.readVerses)) {
      for (const [key, day] of Object.entries(parsed.readVerses)) {
        const [surahText, verseText, extra] = key.split(":");
        if (extra || !surahText || !verseText || typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
        const surahNumber = Number(surahText);
        const verseNumber = Number(verseText);
        const surah = surahByNumber.get(surahNumber);
        if (surah && Number.isInteger(verseNumber) && verseNumber >= 1 && verseNumber <= surah.verseCount) {
          readVerses[verseKey(surahNumber, verseNumber)] = day;
        }
      }
    }
    const dailyGoal = typeof parsed.dailyGoal === "number" ? parsed.dailyGoal : DEFAULT_DAILY_GOAL;
    return setDailyGoal({ readVerses, dailyGoal: DEFAULT_DAILY_GOAL }, dailyGoal);
  } catch {
    return createDefaultProgress();
  }
}
