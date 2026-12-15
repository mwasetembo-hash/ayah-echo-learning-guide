import { describe, expect, it } from "vitest";
import { createDefaultProgress, getCompletedSurahs, getSurahReadCount, getTodayReadCount, localDayKey, setDailyGoal, toggleReadVerse } from "@/lib/reading-progress";
import { getRecitationUrl } from "@/lib/recitation";

describe("Reading journey", () => {
  it("starts at 20 verses per day", () => { expect(createDefaultProgress().dailyGoal).toBe(20); });
  it("lets the reader adjust the daily goal", () => { expect(setDailyGoal(createDefaultProgress(), 5).dailyGoal).toBe(5); });
  it("counts marked verses once and removes them when unmarked", () => {
    const read = toggleReadVerse(createDefaultProgress(), 2, 8, "2026-12-14");
    expect(getSurahReadCount(read, 2)).toBe(1);
    expect(getSurahReadCount(toggleReadVerse(read, 2, 8), 2)).toBe(0);
  });
  it("only counts today's verses toward the daily goal", () => {
    let progress = toggleReadVerse(createDefaultProgress(), 1, 1, "2026-12-13");
    progress = toggleReadVerse(progress, 1, 2, "2026-12-14");
    expect(getTodayReadCount(progress, "2026-12-14")).toBe(1);
  });
  it("completes a surah only after every verse is marked", () => {
    let progress = createDefaultProgress();
    for (let verse = 1; verse <= 6; verse++) progress = toggleReadVerse(progress, 1, verse);
    expect(getCompletedSurahs(progress)).toHaveLength(0);
    progress = toggleReadVerse(progress, 1, 7);
    expect(getCompletedSurahs(progress).map((surah) => surah.number)).toEqual([1]);
  });
  it("uses the reader's local date for a reading day", () => { expect(localDayKey(new Date(2026, 11, 14, 0, 2))).toBe("2026-12-14"); });
});
describe("Verse recitation", () => {
  it("maps each verse to its own Arabic recitation", () => {
    expect(getRecitationUrl(1, 1)).toBe("https://everyayah.com/data/Alafasy_128kbps/001001.mp3");
    expect(getRecitationUrl(2, 286)).toBe("https://everyayah.com/data/Alafasy_128kbps/002286.mp3");
    expect(getRecitationUrl(114, 6)).toBe("https://everyayah.com/data/Alafasy_128kbps/114006.mp3");
  });
});
