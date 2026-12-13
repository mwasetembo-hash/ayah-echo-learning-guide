import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { quranIndex, TOTAL_VERSES, type Surah } from "@/data/quran";

function readSurah(number: number): Surah {
  return JSON.parse(
    readFileSync(resolve(process.cwd(), `src/data/surahs/${String(number).padStart(3, "0")}.json`), "utf8"),
  ) as Surah;
}

describe("Complete bilingual Quran content", () => {
  it("contains all 114 surahs and 6,236 verses in traditional order", () => {
    expect(quranIndex).toHaveLength(114);
    expect(quranIndex.map((surah) => surah.number)).toEqual(Array.from({ length: 114 }, (_, i) => i + 1));
    expect(TOTAL_VERSES).toBe(6236);
  });

  it("gives every verse non-empty Arabic followed by a non-empty English translation", () => {
    for (const item of quranIndex) {
      const surah = readSurah(item.number);
      expect(surah.verses).toHaveLength(item.verseCount);
      surah.verses.forEach((verse, index) => {
        expect(verse.number).toBe(index + 1);
        expect(verse.arabic.trim().length).toBeGreaterThan(0);
        expect(verse.english.trim().length).toBeGreaterThan(0);
      });
    }
  });

  it("preserves Al-Fatihah as seven complete bilingual verses", () => {
    const surah = readSurah(1);
    expect(surah.verses).toHaveLength(7);
    expect(surah.verses[0]?.english).toBe(
      "In the name of Allāh, the Entirely Merciful, the Especially Merciful.",
    );
    expect(surah.verses[6]?.arabic).toContain("ٱلضَّآلِّينَ");
  });

  it("preserves all 286 verses of Al-Baqara", () => {
    expect(readSurah(2).verses).toHaveLength(286);
  });
});
