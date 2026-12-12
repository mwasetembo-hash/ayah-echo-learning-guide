import quranIndexJson from "./quran-index.json";

export interface SurahIndexItem {
  number: number;
  name: string;
  arabicName: string;
  meaning: string;
  revelation: string;
  verseCount: number;
}

export interface QuranVerse {
  number: number;
  arabic: string;
  english: string;
}

export interface Surah extends SurahIndexItem {
  bismillah: { arabic: string; english: string } | null;
  verses: QuranVerse[];
}

export const quranIndex = quranIndexJson as SurahIndexItem[];
export const TOTAL_VERSES = quranIndex.reduce((sum, surah) => sum + surah.verseCount, 0);

const surahModules = import.meta.glob("./surahs/*.json");

export async function loadSurah(number: number): Promise<Surah> {
  const path = `./surahs/${String(number).padStart(3, "0")}.json`;
  const load = surahModules[path];
  if (!load) throw new Error(`Surah ${number} is not available.`);
  const module = (await load()) as { default: Surah };
  return module.default;
}

export function verseReference(surah: SurahIndexItem, verseNumber: number) {
  return `${surah.name} ${surah.number}:${verseNumber}`;
}
