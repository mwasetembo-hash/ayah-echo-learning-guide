import { useServerFn } from "@tanstack/react-start";
import { BookOpen, Bot, Check, ChevronRight, LoaderCircle, Send, Sparkles, User, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { QuranVerse, Surah } from "@/data/quran";
import { askStudyCompanion, generatePracticeQuestion } from "@/lib/quran-ai.functions";
import { gradePracticeAnswer, type PracticeQuestion } from "@/lib/practice";

interface StudyCompanionProps {
  surah: Surah;
  verse: QuranVerse;
  open: boolean;
  onClose: () => void;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Explain this verse in simple words",
  "What is the central message?",
  "Give me a thoughtful reflection question",
];

function FormattedAnswer({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : part,
  );
}

export function StudyCompanion({ surah, verse, open, onClose }: StudyCompanionProps) {
  const [mode, setMode] = useState<"ask" | "practice">("ask");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [asking, setAsking] = useState(false);
  const [chatError, setChatError] = useState("");
  const [practice, setPractice] = useState<PracticeQuestion | null>(null);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceError, setPracticeError] = useState("");
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const messageEnd = useRef<HTMLDivElement>(null);
  const askFn = useServerFn(askStudyCompanion);
  const practiceFn = useServerFn(generatePracticeQuestion);
  const reference = `${surah.name} ${surah.number}:${verse.number}`;

  useEffect(() => {
    setMessages([]);
    setInput("");
    setChatError("");
    setPractice(null);
    setPracticeError("");
    setSelectedAnswer(null);
  }, [surah.number, verse.number]);

  useEffect(() => {
    messageEnd.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages, asking]);

  const versePayload = {
    surahNumber: surah.number,
    surahName: surah.name,
    verseNumber: verse.number,
    arabic: verse.arabic,
    english: verse.english,
  };

  async function ask(question: string) {
    const cleanQuestion = question.trim();
    if (!cleanQuestion || asking) return;
    const history = messages.slice(-8);
    setMessages((current) => [...current, { role: "user", content: cleanQuestion }]);
    setInput("");
    setAsking(true);
    setChatError("");
    const result = await askFn({ data: { ...versePayload, question: cleanQuestion, history } });
    if (result.ok) setMessages((current) => [...current, { role: "assistant", content: result.answer }]);
    else setChatError(result.error);
    setAsking(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void ask(input);
  }

  async function createPractice() {
    if (practiceLoading) return;
    setPracticeLoading(true);
    setPracticeError("");
    setSelectedAnswer(null);
    const result = await practiceFn({ data: versePayload });
    if (result.ok) setPractice(result.question);
    else setPracticeError(result.error);
    setPracticeLoading(false);
  }

  return (
    <aside className={`study-panel${open ? " is-open" : ""}`} aria-label="AI Quran study companion">
      <div className="study-panel-header">
        <div className="study-title-icon"><Sparkles size={18} aria-hidden="true" /></div>
        <div>
          <h3>AI study companion</h3>
          <p>Grounded in {reference}</p>
        </div>
        <button type="button" className="study-close" onClick={onClose} aria-label="Close study companion">
          <X size={19} />
        </button>
      </div>

      <div className="study-context">
        <BookOpen size={15} aria-hidden="true" />
        <span lang="ar" dir="rtl">{verse.arabic}</span>
      </div>

      <div className="study-tabs" role="tablist" aria-label="Study mode">
        <button type="button" role="tab" aria-selected={mode === "ask"} className={mode === "ask" ? "is-active" : ""} onClick={() => setMode("ask")}>
          Ask & understand
        </button>
        <button type="button" role="tab" aria-selected={mode === "practice"} className={mode === "practice" ? "is-active" : ""} onClick={() => setMode("practice")}>
          AI practice
        </button>
      </div>

      {mode === "ask" ? (
        <div className="study-mode" role="tabpanel">
          <div className="chat-messages" aria-live="polite">
            {messages.length === 0 ? (
              <div className="companion-welcome">
                <span className="welcome-orbit"><Bot size={23} aria-hidden="true" /></span>
                <h4>Explore this verse together</h4>
                <p>Ask about its language, message, or a meaningful way to reflect on it.</p>
                <div className="suggestion-list">
                  {SUGGESTIONS.map((suggestion) => (
                    <button type="button" key={suggestion} onClick={() => void ask(suggestion)}>
                      {suggestion}<ChevronRight size={14} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
                <span className="chat-avatar" aria-hidden="true">
                  {message.role === "assistant" ? <Sparkles size={14} /> : <User size={14} />}
                </span>
                <p>{message.role === "assistant" ? <FormattedAnswer text={message.content} /> : message.content}</p>
              </div>
            ))}
            {asking ? (
              <div className="chat-message assistant">
                <span className="chat-avatar"><Sparkles size={14} /></span>
                <p className="thinking"><LoaderCircle size={15} className="spin" /> Reading the verse and shaping an answer…</p>
              </div>
            ) : null}
            <div ref={messageEnd} />
          </div>
          {chatError ? <p className="study-error" role="alert">{chatError}</p> : null}
          <form className="chat-form" onSubmit={submit}>
            <label>
              <span className="sr-only">Ask about {reference}</span>
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about this verse…"
                rows={2}
                maxLength={1200}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void ask(input);
                  }
                }}
              />
            </label>
            <button type="submit" aria-label="Send question" disabled={asking || input.trim().length < 2}>
              {asking ? <LoaderCircle size={17} className="spin" /> : <Send size={17} />}
            </button>
          </form>
        </div>
      ) : (
        <div className="study-mode practice-mode" role="tabpanel">
          {!practice && !practiceLoading ? (
            <div className="companion-welcome practice-welcome">
              <span className="welcome-orbit"><Check size={23} aria-hidden="true" /></span>
              <h4>Check your understanding</h4>
              <p>Generate a question with four answers and an explanation based on {reference}.</p>
              <button type="button" className="button-primary practice-generate" onClick={() => void createPractice()}>
                <Sparkles size={16} /> Create my question
              </button>
            </div>
          ) : null}
          {practiceLoading ? (
            <div className="practice-loading"><LoaderCircle size={24} className="spin" /><p>Writing a fair question from this verse…</p></div>
          ) : null}
          {practice ? (
            <div className="practice-card">
              <span className="practice-label">Question · {practice.reference}</span>
              <h4>{practice.question}</h4>
              <div className="practice-options">
                {practice.options.map((option, index) => {
                  const answered = selectedAnswer !== null;
                  const correct = index === practice.correctIndex;
                  const chosen = index === selectedAnswer;
                  return (
                    <button
                      type="button"
                      key={option}
                      disabled={answered}
                      className={`practice-option${answered && correct ? " is-correct" : ""}${answered && chosen && !correct ? " is-incorrect" : ""}`}
                      onClick={() => setSelectedAnswer(index)}
                    >
                      <span>{String.fromCharCode(65 + index)}</span>{option}
                    </button>
                  );
                })}
              </div>
              {selectedAnswer !== null ? (
                <div className={`answer-explanation${gradePracticeAnswer(practice, selectedAnswer) ? " correct" : ""}`} aria-live="polite">
                  <strong>{gradePracticeAnswer(practice, selectedAnswer) ? "That’s correct." : "Not quite—read the explanation."}</strong>
                  <p>{practice.explanation}</p>
                  <button type="button" onClick={() => void createPractice()}>Generate another <ChevronRight size={14} /></button>
                </div>
              ) : null}
            </div>
          ) : null}
          {practiceError ? <p className="study-error" role="alert">{practiceError}</p> : null}
        </div>
      )}
      <p className="ai-note">AI can make mistakes. For religious rulings, consult a qualified scholar.</p>
    </aside>
  );
}
