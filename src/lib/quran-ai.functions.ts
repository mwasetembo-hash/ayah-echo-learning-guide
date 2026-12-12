import { createServerFn } from "@tanstack/react-start";
import {
  GatewayError,
  streamResponse,
  type GatewayStream,
  type ResponsesEvent,
} from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { practiceQuestionSchema, type PracticeQuestion } from "./practice";

const verseSchema = z.object({
  surahNumber: z.number().int().min(1).max(114),
  surahName: z.string().min(1).max(100),
  verseNumber: z.number().int().min(1).max(286),
  arabic: z.string().min(1).max(6000),
  english: z.string().min(1).max(6000),
});

const historyItemSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
});

const askSchema = verseSchema.extend({
  question: z.string().trim().min(2).max(1200),
  history: z.array(historyItemSchema).max(8),
});

type VerseInput = z.infer<typeof verseSchema>;
type AskInput = z.infer<typeof askSchema>;
type StudyResult = { ok: true; answer: string } | { ok: false; error: string };
type PracticeResult = { ok: true; question: PracticeQuestion } | { ok: false; error: string };

const STUDY_INSTRUCTIONS = `You are a careful, respectful Quran study companion. Answer using the supplied Arabic verse and its supplied Saheeh International English translation as the primary context. Explain the meaning in clear, accessible English. Never invent Arabic text, translations, hadith, citations, historical details, or religious rulings. When the context is insufficient, say so plainly. Distinguish reflection from established exegesis, and recommend a qualified scholar for personal religious rulings. Reference the supplied surah and verse naturally. Keep answers concise, warm, and non-sectarian.`;

function contextBlock(data: VerseInput) {
  return `STUDY CONTEXT\nSurah: ${data.surahName} (${data.surahNumber})\nVerse: ${data.verseNumber}\nArabic: ${data.arabic}\nSaheeh International English translation: ${data.english}`;
}

async function collectText(stream: GatewayStream<ResponsesEvent<"openai/gpt-6-astra">>) {
  let text = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
  }
  return text.trim();
}

function logGatewayError(error: GatewayError) {
  console.error("Quran study AI request failed", {
    code: error.code,
    outcome: error.outcome,
    ids: error.ids,
  });
}

export const askStudyCompanion = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => askSchema.parse(data))
  .handler(async ({ data }: { data: AskInput }): Promise<StudyResult> => {
    try {
      const recentConversation = data.history
        .map((message) => `${message.role === "user" ? "Learner" : "Study companion"}: ${message.content}`)
        .join("\n");
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: STUDY_INSTRUCTIONS,
        input: `${contextBlock(data)}\n\nRECENT CONVERSATION\n${recentConversation || "No previous messages."}\n\nLEARNER'S QUESTION\n${data.question}`,
        max_output_tokens: 900,
      });
      const answer = await collectText(stream);
      if (!answer) return { ok: false, error: "No explanation was returned. Please try your question again." };
      return { ok: true, answer };
    } catch (error) {
      if (error instanceof GatewayError) logGatewayError(error);
      else console.error("Unexpected Quran study AI error", error);
      return {
        ok: false,
        error: "The study companion is unavailable right now. Your question is still here—please try again.",
      };
    }
  });

export const generatePracticeQuestion = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => verseSchema.parse(data))
  .handler(async ({ data }: { data: VerseInput }): Promise<PracticeResult> => {
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: `${STUDY_INSTRUCTIONS} Create one fair multiple-choice comprehension question about the supplied verse. Use four plausible, distinct options and exactly one correct answer. Base the explanation only on the supplied verse.`,
        input: `${contextBlock(data)}\n\nReturn a JSON object matching the required schema. The reference must be ${data.surahName} ${data.surahNumber}:${data.verseNumber}.`,
        max_output_tokens: 800,
        text: {
          format: {
            type: "json_schema",
            name: "quran_practice_question",
            strict: true,
            schema: {
              type: "object",
              properties: {
                question: { type: "string" },
                options: {
                  type: "array",
                  items: { type: "string" },
                  minItems: 4,
                  maxItems: 4,
                },
                correctIndex: { type: "integer", minimum: 0, maximum: 3 },
                explanation: { type: "string" },
                reference: { type: "string" },
              },
              required: ["question", "options", "correctIndex", "explanation", "reference"],
              additionalProperties: false,
            },
          },
        },
      });
      const raw = await collectText(stream);
      const parsed = practiceQuestionSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) {
        return { ok: false, error: "The practice question was incomplete. Please generate another." };
      }
      return { ok: true, question: parsed.data };
    } catch (error) {
      if (error instanceof GatewayError) logGatewayError(error);
      else console.error("Unexpected Quran practice AI error", error);
      return {
        ok: false,
        error: "Practice questions are unavailable right now. Please try again in a moment.",
      };
    }
  });
