'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a diagnostic assessment based on a user's learning goal.
 *
 * It includes:
 * - GenerateAssessmentInput: Input type for the flow, capturing the user's learning goal.
 * - GenerateAssessmentOutput: Output type for the flow, providing a list of quiz questions.
 * - generateAssessment: The main function to trigger the assessment generation flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateAssessmentInputSchema = z.object({
  goal: z.string().describe("The user's learning goal."),
});

export type GenerateAssessmentInput = z.infer<
  typeof GenerateAssessmentInputSchema
>;

const QuestionSchema = z.object({
  question: z.string().describe('The question text.'),
  options: z.array(z.string()).describe('An array of 5 possible answers, where the last one is always "Don\'t know".'),
  correctAnswer: z.string().describe('The correct answer from the options.'),
});

const GenerateAssessmentOutputSchema = z.object({
  questions: z
    .array(QuestionSchema)
    .length(10)
    .describe('An array of 10 multiple-choice questions for the assessment.'),
});

export type GenerateAssessmentOutput = z.infer<
  typeof GenerateAssessmentOutputSchema
>;

export async function generateAssessment(
  input: GenerateAssessmentInput
): Promise<GenerateAssessmentOutput> {
  return generateAssessmentFlow(input);
}

const generateAssessmentPrompt = ai.definePrompt({
  name: 'generateAssessmentPrompt',
  input: { schema: GenerateAssessmentInputSchema },
  output: { schema: GenerateAssessmentOutputSchema },
  prompt: `You are an expert curriculum developer. Based on the user's learning goal of "{{{goal}}}", generate a 10-question multiple-choice diagnostic assessment. Each question should have 5 options: 4 relevant answers and one final option that is always "Don't know". One of the first four options must be the correct answer. The questions should gauge the user's foundational knowledge on the topic.`,
});

const generateAssessmentFlow = ai.defineFlow(
  {
    name: 'generateAssessmentFlow',
    inputSchema: GenerateAssessmentInputSchema,
    outputSchema: GenerateAssessmentOutputSchema,
  },
  async (input) => {
    const { output } = await generateAssessmentPrompt(input);
    return output!;
  }
);
