import { BookOpenCheck, Check, ChevronDown, Target } from "lucide-react";
import { useMemo, useState } from "react";
import { quranIndex } from "@/data/quran";
import {
  DAILY_GOAL_OPTIONS,
  getCompletedSurahs,
  getSurahReadCount,
  getTodayReadCount,
  type ReadingProgress as ReadingProgressState,
} from "@/lib/reading-progress";

interface ReadingProgressProps {
  progress: ReadingProgressState;
  selectedSurah: number;
  onGoalChange: (goal: number) => void;
  onSelectSurah: (surahNumber: number) => void;
}

export function ReadingProgress({ progress, selectedSurah, onGoalChange, onSelectSurah }: ReadingProgressProps) {
  const [expanded, setExpanded] = useState(false);
  const todayCount = getTodayReadCount(progress);
  const completedCount = getCompletedSurahs(progress).length;
  const totalRead = Object.keys(progress.readVerses).length;
  const goalPercent = Math.min(100, Math.round((todayCount / progress.dailyGoal) * 100));
  const remaining = Math.max(0, progress.dailyGoal - todayCount);
  const readCounts = useMemo(
    () => Object.fromEntries(quranIndex.map((surah) => [surah.number, getSurahReadCount(progress, surah.number)])),
    [progress],
  );

  function chooseSurah(number: number) {
    onSelectSurah(number);
    setExpanded(false);
    document.getElementById("reader")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="progress-dashboard" id="progress" aria-labelledby="progress-title">
      <div className="progress-summary">
        <div
          className="daily-goal-ring"
          style={{ background: `conic-gradient(var(--brass) ${goalPercent}%, var(--secondary) 0)` }}
          role="progressbar"
          aria-label="Daily reading goal"
          aria-valuemin={0}
          aria-valuemax={progress.dailyGoal}
          aria-valuenow={Math.min(todayCount, progress.dailyGoal)}
        >
          <span><strong>{todayCount}</strong><small>of {progress.dailyGoal}</small></span>
        </div>
        <div className="progress-summary-copy">
          <span className="section-kicker"><Target size={12} /> Your reading journey</span>
          <h3 id="progress-title">{remaining === 0 ? "Today’s goal is complete." : "A little progress every day."}</h3>
          <p>{remaining === 0 ? "Beautifully done. You can keep reading or return tomorrow." : `Mark ${remaining} more ${remaining === 1 ? "verse" : "verses"} as read to reach today’s goal.`}</p>
        </div>
        <div className="progress-totals">
          <div><strong>{completedCount}</strong><span>Surahs completed</span></div>
          <div><strong>{totalRead.toLocaleString("en-US")}</strong><span>Verses marked read</span></div>
        </div>
        <div className="progress-actions">
          <label>Daily goal
            <select value={progress.dailyGoal} onChange={(event) => onGoalChange(Number(event.target.value))}>
              {DAILY_GOAL_OPTIONS.map((goal) => <option key={goal} value={goal}>{goal} verses</option>)}
              {!DAILY_GOAL_OPTIONS.includes(progress.dailyGoal as (typeof DAILY_GOAL_OPTIONS)[number]) ? <option value={progress.dailyGoal}>{progress.dailyGoal} verses</option> : null}
            </select>
          </label>
          <button type="button" className="progress-expand" aria-expanded={expanded} aria-controls="surah-progress-list" onClick={() => setExpanded((value) => !value)}>
            <BookOpenCheck size={15} /> Surah progress <ChevronDown size={14} className={expanded ? "rotate" : ""} />
          </button>
        </div>
      </div>
      <p className="progress-privacy">Your progress and goal are saved on this device.</p>
      {expanded ? (
        <div className="surah-progress-list" id="surah-progress-list">
          {quranIndex.map((surah) => {
            const count = readCounts[surah.number] ?? 0;
            const percent = Math.round((count / surah.verseCount) * 100);
            const complete = count === surah.verseCount;
            return (
              <button type="button" key={surah.number} className={`${selectedSurah === surah.number ? "is-current" : ""}${complete ? " is-complete" : ""}`} onClick={() => chooseSurah(surah.number)} aria-label={`${surah.name}: ${count} of ${surah.verseCount} verses read`}>
                <span className="surah-progress-name">{complete ? <Check size={14} /> : surah.number}<strong>{surah.name}</strong></span>
                <span className="surah-progress-count">{count}/{surah.verseCount}</span>
                <span className="surah-progress-track"><span style={{ width: `${percent}%` }} /></span>
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
