import { Check, Lightbulb, LoaderCircle, Pause, Play, Sparkles } from "lucide-react";
import { useState } from "react";
import type { QuranVerse, Surah } from "@/data/quran";
import type { RecitationStatus } from "@/lib/recitation";
import { SimpleExplanation } from "./SimpleExplanation";

interface VerseCardProps {
  surah: Surah;
  verse: QuranVerse;
  selected: boolean;
  onStudy: () => void;
  read: boolean;
  progressBusy: boolean;
  onRead: () => void;
  recitationStatus: RecitationStatus;
  onPlay: () => void;
}

export function VerseCard({ surah, verse, selected, onStudy, read, progressBusy, onRead, recitationStatus, onPlay }: VerseCardProps) {
  const [simpleOpen, setSimpleOpen] = useState(false);
  return (
    <article id={`verse-${verse.number}`} className={`verse-card${selected ? " is-selected" : ""}`}>
      <header className="verse-meta">
        <span className="verse-number">{verse.number}</span>
        <span>{surah.name} · {surah.number}:{verse.number}</span>
        <button type="button" className="verse-study-button" onClick={onStudy}>
          <Sparkles size={14} aria-hidden="true" />
          Study verse
        </button>
      </header>
      <p className="verse-arabic" lang="ar" dir="rtl">{verse.arabic}</p>
      <p className="verse-english">{verse.english}</p>
      <div className="verse-tools">
        <button type="button" onClick={onPlay} aria-label={`${recitationStatus === "playing" ? "Pause" : "Play"} recitation ${surah.number}:${verse.number}`}>
          {recitationStatus === "loading" ? <LoaderCircle className="spin" size={15} /> : recitationStatus === "playing" ? <Pause size={15} /> : <Play size={15} />}
          {recitationStatus === "loading" ? "Loading audio…" : recitationStatus === "playing" ? "Pause" : "Listen"}
        </button>
        <button type="button" aria-pressed={read} disabled={progressBusy} onClick={onRead}><Check size={15} />{read ? "Read" : "Mark as read"}</button>
        <button type="button" aria-expanded={simpleOpen} onClick={() => setSimpleOpen((value) => !value)}><Lightbulb size={15} />Simple meaning</button>
      </div>
      <SimpleExplanation surah={surah} verse={verse} open={simpleOpen} />
    </article>
  );
}
