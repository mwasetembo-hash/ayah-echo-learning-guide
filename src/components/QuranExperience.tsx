import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  LoaderCircle,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { loadSurah, quranIndex, TOTAL_VERSES, type Surah } from "@/data/quran";
import { QuranScene } from "./QuranScene";
import { StudyCompanion } from "./StudyCompanion";
import { SurahNavigator } from "./SurahNavigator";
import { VerseCard } from "./VerseCard";
import { ReadingProgress } from "./ReadingProgress";
import { ProgressAccount } from "./ProgressAccount";
import { SupportApp } from "./SupportApp";
import { MusicLibrary } from "./MusicLibrary";
import { useReadingProgress } from "@/lib/use-reading-progress";
import { useVerseRecitation } from "@/lib/recitation";
import { verseKey } from "@/lib/reading-progress";

export function QuranExperience() {
  const [selectedNumber, setSelectedNumber] = useState(1);
  const [surah, setSurah] = useState<Surah | null>(null);
  const [selectedVerseNumber, setSelectedVerseNumber] = useState(1);
  const [verseQuery, setVerseQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(18);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [studyOpen, setStudyOpen] = useState(false);
  const reading = useReadingProgress();
  const recitation = useVerseRecitation();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    setSurah(null);
    loadSurah(selectedNumber)
      .then((loaded) => {
        if (!active) return;
        setSurah(loaded);
        setSelectedVerseNumber(1);
      })
      .catch(() => {
        if (active) setLoadError("This surah could not be opened. Please choose it again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedNumber]);

  useEffect(() => {
    setVisibleCount(18);
  }, [selectedNumber, verseQuery]);

  const selectedIndex = quranIndex.find((item) => item.number === selectedNumber) ?? quranIndex[0]!;
  const selectedVerse = surah?.verses.find((verse) => verse.number === selectedVerseNumber) ?? surah?.verses[0];
  const filteredVerses = useMemo(() => {
    if (!surah) return [];
    const term = verseQuery.trim().toLowerCase();
    if (!term) return surah.verses;
    return surah.verses.filter((verse) =>
      [verse.arabic, verse.english, String(verse.number)].some((value) => value.toLowerCase().includes(term)),
    );
  }, [surah, verseQuery]);

  function selectSurah(number: number) {
    recitation.stop();
    setSelectedNumber(number);
    setVerseQuery("");
    setStudyOpen(false);
  }

  function scrollToReader() {
    document.getElementById("reader")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openCompanion() {
    setStudyOpen(true);
    scrollToReader();
  }

  function studyVerse(number: number) {
    setSelectedVerseNumber(number);
    setStudyOpen(true);
  }

  return (
    <main>
      <section className="hero-shell" aria-labelledby="hero-title">
        <div className="hero-pattern" aria-hidden="true" />
        <header className="topbar">
          <a className="brand" href="#top" aria-label="The Holy Quran home">
            <span className="brand-symbol" aria-hidden="true">✦</span>
            <span>
              <strong>THE HOLY QURAN</strong>
              <small lang="ar" dir="rtl">القرآن الكريم</small>
            </span>
          </a>
          <nav className="topnav" aria-label="Main navigation">
            <button type="button" onClick={scrollToReader}>Read</button>
            <button type="button" onClick={openCompanion}>Learn</button>
            <button type="button" onClick={() => document.getElementById("music")?.scrollIntoView({ behavior: "smooth" })}>Music</button>
            <button type="button" onClick={() => document.getElementById("support")?.scrollIntoView({ behavior: "smooth" })}>Support</button>
            <button type="button" className="nav-ai-button" onClick={openCompanion}>
              <Sparkles size={15} aria-hidden="true" /> Ask AI
            </button>
          </nav>
        </header>

        <div className="hero-grid" id="top">
          <div className="hero-copy">
            <div className="eyebrow"><span /> Arabic · English · Guided understanding</div>
            <p className="hero-arabic" lang="ar" dir="rtl">اقرأ · تدبّر · تعلّم</p>
            <h1 id="hero-title">Read slowly.<br /><em>Understand deeply.</em></h1>
            <p className="hero-description">
              Explore every verse in Arabic with its English translation, then turn reflection into understanding with your personal AI study companion.
            </p>
            <div className="hero-actions">
              <button type="button" className="button-primary" onClick={scrollToReader}>
                <BookOpen size={17} aria-hidden="true" /> Begin reading
              </button>
              <button type="button" className="button-secondary" onClick={openCompanion}>
                <Sparkles size={17} aria-hidden="true" /> Study with AI
              </button>
            </div>
            <div className="hero-stats" aria-label="Quran library contents">
              <div><strong>114</strong><span>Surahs</span></div>
              <div><strong>{TOTAL_VERSES.toLocaleString("en-US")}</strong><span>Bilingual verses</span></div>
              <div><strong>1:1</strong><span>Verse guidance</span></div>
            </div>
          </div>
          <div className="hero-visual">
            <QuranScene selectedSurah={selectedNumber} onSelectSurah={selectSurah} />
            <div className="scene-selection">
              <span>Now exploring</span>
              <strong>{selectedIndex.name}</strong>
              <small>{selectedIndex.meaning} · {selectedIndex.verseCount} verses</small>
            </div>
          </div>
        </div>
        <button type="button" className="scroll-cue" onClick={scrollToReader} aria-label="Scroll to the Quran reader">
          <span>Enter the library</span><ChevronDown size={17} />
        </button>
      </section>

      <section className="reader-section" id="reader" aria-labelledby="reader-title">
        <div className="reader-intro">
          <div>
            <span className="section-kicker">The complete bilingual library</span>
            <h2 id="reader-title">One verse. Two languages.<br />A deeper connection.</h2>
          </div>
          <p>Arabic appears first, followed immediately by the English translation. Choose any verse to begin a guided study.</p>
        </div>

        <ReadingProgress progress={reading.progress} selectedSurah={selectedNumber} onGoalChange={reading.changeDailyGoal} onSelectSurah={selectSurah} />
        <ProgressAccount signedIn={reading.signedIn} />
        {reading.error ? <div role="alert" className="progress-error">{reading.error}<button type="button" onClick={reading.retry}>Retry loading progress</button></div> : null}
        <p className="recitation-credit">Verse recitation: Mishary Rashid Alafasy · EveryAyah. Tap Listen on any verse; only one recitation plays at a time.</p>
        {recitation.error ? <p role="alert" className="progress-error">{recitation.error}</p> : null}
        <div className="mobile-reader-controls">
          <label>
            <span>Choose a surah</span>
            <select aria-label="Choose a surah" value={selectedNumber} onChange={(event) => selectSurah(Number(event.target.value))}>
              {quranIndex.map((item) => (
                <option key={item.number} value={item.number}>{item.number}. {item.name} — {item.meaning}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="reader-layout">
          <SurahNavigator items={quranIndex} selected={selectedNumber} onSelect={selectSurah} />

          <div className="reading-column">
            {loading ? (
              <div className="reader-loading" role="status"><LoaderCircle className="spin" size={28} /><p>Opening the surah…</p></div>
            ) : null}
            {loadError ? <div className="reader-loading" role="alert"><p>{loadError}</p></div> : null}
            {surah ? (
              <>
                <header className="surah-header">
                  <div className="surah-header-topline"><span>Surah {surah.number}</span><span>{surah.revelation}</span></div>
                  <div className="surah-title-row">
                    <div>
                      <h3>{surah.name}</h3>
                      <p>{surah.meaning} · {surah.verseCount} verses</p>
                    </div>
                    <strong lang="ar" dir="rtl">سُورَةُ {surah.arabicName}</strong>
                  </div>
                  <div className="surah-navigation">
                    <button type="button" disabled={surah.number === 1} onClick={() => selectSurah(surah.number - 1)}>
                      <ArrowLeft size={15} /> Previous
                    </button>
                    <label className="verse-search">
                      <Search size={15} aria-hidden="true" />
                      <span className="sr-only">Search within {surah.name}</span>
                      <input value={verseQuery} onChange={(event) => setVerseQuery(event.target.value)} placeholder="Search this surah" />
                      {verseQuery ? <button type="button" aria-label="Clear verse search" onClick={() => setVerseQuery("")}><X size={14} /></button> : null}
                    </label>
                    <button type="button" disabled={surah.number === 114} onClick={() => selectSurah(surah.number + 1)}>
                      Next <ArrowRight size={15} />
                    </button>
                  </div>
                </header>

                {surah.number !== 1 && surah.bismillah ? (
                  <div className="bismillah-block">
                    <p lang="ar" dir="rtl">{surah.bismillah.arabic}</p>
                    <span>{surah.bismillah.english}</span>
                  </div>
                ) : null}

                <div className="verse-results-summary" aria-live="polite">
                  <span>{verseQuery ? `${filteredVerses.length} matching verses` : `Showing ${Math.min(visibleCount, surah.verseCount)} of ${surah.verseCount} complete verses`}</span>
                  <span>Arabic · Saheeh International</span>
                </div>

                <div className="verses-list">
                  {filteredVerses.slice(0, visibleCount).map((verse) => (
                    <VerseCard
                      key={verse.number}
                      surah={surah}
                      verse={verse}
                      selected={selectedVerse?.number === verse.number}
                      onStudy={() => studyVerse(verse.number)}
                      read={Boolean(reading.progress.readVerses[verseKey(surah.number, verse.number)])}
                      progressBusy={reading.busy || Boolean(reading.error)}
                      onRead={() => reading.toggleVerse(surah.number, verse.number)}
                      recitationStatus={recitation.activeKey === verseKey(surah.number, verse.number) ? recitation.status : "idle"}
                      onPlay={() => void recitation.toggle(surah.number, verse.number)}
                    />
                  ))}
                  {filteredVerses.length === 0 ? (
                    <div className="no-verses"><Search size={24} /><h4>No verses found</h4><p>Try another English phrase, Arabic word, or verse number.</p></div>
                  ) : null}
                </div>
                {visibleCount < filteredVerses.length ? (
                  <div className="show-all-actions">
                    <button type="button" className="show-more-button" onClick={() => setVisibleCount((count) => count + 18)}>Show more verses <ChevronDown size={16} /></button>
                    <button type="button" className="show-more-button" onClick={() => setVisibleCount(filteredVerses.length)}>Show all {filteredVerses.length} verses</button>
                  </div>
                ) : null}
              </>
            ) : null}
          </div>

          {surah && selectedVerse ? (
            <StudyCompanion surah={surah} verse={selectedVerse} open={studyOpen} onClose={() => setStudyOpen(false)} />
          ) : null}
        </div>
      </section>

      {studyOpen ? <button type="button" className="study-backdrop" aria-label="Close study companion" onClick={() => setStudyOpen(false)} /> : null}

      <MusicLibrary onStart={recitation.stop} />
      <SupportApp />
      <footer className="site-footer">
        <div className="footer-brand"><span aria-hidden="true">✦</span><strong>THE HOLY QURAN</strong><small lang="ar">القرآن الكريم</small></div>
        <p>English translations are interpretations of the meanings of the original Arabic Quran.</p>
        <p className="source-credit">Arabic: Tanzil Project (CC BY 3.0) · English: Saheeh International, Noor International Center via QuranEnc.com</p>
      </footer>
    </main>
  );
}
