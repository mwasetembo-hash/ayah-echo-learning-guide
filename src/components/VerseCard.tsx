import { Sparkles } from "lucide-react";
import type { QuranVerse, Surah } from "@/data/quran";

interface VerseCardProps {
  surah: Surah;
  verse: QuranVerse;
  selected: boolean;
  onStudy: () => void;
}

export function VerseCard({ surah, verse, selected, onStudy }: VerseCardProps) {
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
    </article>
  );
}
