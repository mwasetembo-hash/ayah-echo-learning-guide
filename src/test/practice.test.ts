import { describe, expect, it } from "vitest";
import { gradePracticeAnswer, practiceQuestionSchema } from "@/lib/practice";

const question = practiceQuestionSchema.parse({
  question: "What does Al-Fatihah 1:6 ask for?",
  options: ["Wealth", "Guidance to the straight path", "Travel", "Rain"],
  correctIndex: 1,
  explanation: "The verse asks for guidance to the straight path.",
  reference: "Al-Faatiha 1:6",
});

describe("AI practice answers", () => {
  it("accepts the designated correct answer", () => {
    expect(gradePracticeAnswer(question, 1)).toBe(true);
  });

  it("rejects a different answer", () => {
    expect(gradePracticeAnswer(question, 0)).toBe(false);
  });

  it("requires exactly four answer options", () => {
    expect(practiceQuestionSchema.safeParse({ ...question, options: question.options.slice(0, 3) }).success).toBe(false);
  });
});
