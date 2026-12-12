import { z } from "zod";

export const practiceQuestionSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(1),
  reference: z.string().min(1),
});

export type PracticeQuestion = z.infer<typeof practiceQuestionSchema>;

export function gradePracticeAnswer(question: PracticeQuestion, selectedIndex: number) {
  return selectedIndex === question.correctIndex;
}
