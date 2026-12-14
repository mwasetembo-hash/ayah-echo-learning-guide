import { useServerFn } from "@tanstack/react-start";
import { Lightbulb, LoaderCircle, RotateCcw } from "lucide-react";
import { useState } from "react";
import type { QuranVerse, Surah } from "@/data/quran";
import { askStudyCompanion } from "@/lib/quran-ai.functions";

interface SimpleExplanationProps {
  surah: Surah;
  verse: QuranVerse;
  open: boolean;
}

const CHILD_FRIENDLY_QUESTION = `Explain this verse so a curious 10-year-old can understand it, while remaining useful to adults. Use warm, simple English without talking down to the reader. Use exactly three short labelled lines: "In simple words:", "What it teaches:", and "A thought to carry:". Keep the whole answer under 130 words. Do not add stories, historical claims, religious rulings, or details unsupported by the supplied verse. Use plain text only, without markdown formatting.`;

export function SimpleExplanation({ surah, verse, open }: SimpleExplanationProps) {
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const explainFn = useServerFn(askStudyCompanion);

  async function explain() {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const result = await explainFn({
        data: {
          surahNumber: surah.number,
          surahName: surah.name,
          verseNumber: verse.number,
          arabic: verse.arabic,
          english: verse.english,
          question: CHILD_FRIENDLY_QUESTION,
          history: [],
        },
      });
      if (result.ok) setAnswer(result.answer);
      else setError(result.error);
    } catch {
      setError("The simple explanation is unavailable right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="simple-explanation" aria-live="polite">
      <div className="simple-explanation-heading">
        <Lightbulb size={17} aria-hidden="true" />
        <div><strong>Simple meaning</strong><span>Clear for children, helpful for everyone</span></div>
      </div>
      {loading ? (
        <p className="simple-loading"><LoaderCircle size={16} className="spin" /> Making this verse easier to understand…</p>
      ) : null}
      {answer ? <p className="simple-answer">{answer}</p> : null}
      {!answer && !loading && !error ? <button type="button" onClick={() => void explain()}>Explain in simple words</button> : null}
      {error ? (
        <div className="simple-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void explain()}><RotateCcw size={13} /> Try again</button>
        </div>
      ) : null}
      <small>AI simplifies the supplied translation; it does not replace qualified teaching.</small>
    </div>
  );
}
