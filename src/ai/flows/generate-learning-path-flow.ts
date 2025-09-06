'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a learning path based on a user's goal.
 *
 * It includes:
 * - GenerateLearningPathInput: Input type for the flow, capturing the user's learning goal.
 * - GenerateLearningPathOutput: Output type for the flow, providing a structured learning path.
 * - generateLearningPath: The main function to trigger the learning path generation flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateLearningPathInputSchema = z.object({
  goal: z.string().describe("The user's learning goal."),
});

export type GenerateLearningPathInput = z.infer<
  typeof GenerateLearningPathInputSchema
>;

const LearningPathStepSchema = z.object({
  step: z.string().describe('The name of the skill or topic for this step.'),
  description: z.string().describe('A brief, one-sentence description of what this step involves.'),
});

const GenerateLearningPathOutputSchema = z.object({
  path: z
    .array(LearningPathStepSchema)
    .min(5)
    .max(7)
    .describe('An ordered array of 5-7 steps representing the learning path to achieve the goal.'),
});

export type GenerateLearningPathOutput = z.infer<
  typeof GenerateLearningPathOutputSchema
>;

export async function generateLearningPath(
  input: GenerateLearningPathInput
): Promise<GenerateLearningPathOutput> {
  return generateLearningPathFlow(input);
}

const generateLearningPathPrompt = ai.definePrompt({
  name: 'generateLearningPathPrompt',
  input: { schema: GenerateLearningPathInputSchema },
  output: { schema: GenerateLearningPathOutputSchema },
  prompt: `You are an expert curriculum designer. A user wants to achieve the following goal: "{{{goal}}}".

Create a structured, step-by-step learning path for them. The path should consist of 5 to 7 logical steps, starting from the most foundational concepts and progressing to more advanced topics. For each step, provide a clear title and a concise one-sentence description.
`,
});

const generateLearningPathFlow = ai.defineFlow(
  {
    name: 'generateLearningPathFlow',
    inputSchema: GenerateLearningPathInputSchema,
    outputSchema: GenerateLearningPathOutputSchema,
  },
  async (input) => {
    const { output } = await generateLearningPathPrompt(input);
    return output!;
  }
);
