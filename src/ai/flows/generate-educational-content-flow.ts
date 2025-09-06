'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating simple, interactive educational content.
 *
 * It includes:
 * - GenerateEducationalContentInput: Input type for the flow, capturing the learning concept.
 * - GenerateEducationalContentOutput: Output type for the flow, providing a structured summary with text and questions.
 * - generateEducationalContent: The main function to trigger the content generation flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateEducationalContentInputSchema = z.object({
  concept: z.string().describe('The educational concept to be explained.'),
});

export type GenerateEducationalContentInput = z.infer<
  typeof GenerateEducationalContentInputSchema
>;

const ContentItemSchema = z.union([
  z.object({
    type: z.literal('text'),
    content: z.string(),
  }),
  z.object({
    type: z.literal('question'),
    content: z.string().describe('The question text.'),
    options: z
      .array(z.string())
      .length(4)
      .describe('An array of 4 possible answers labeled A, B, C, D.'),
    answer: z.string().describe('The correct answer option (e.g., "A").'),
    explanation: z
      .string()
      .describe('A short explanation of why the answer is correct.'),
  }),
]);

const GenerateEducationalContentOutputSchema = z.object({
  summary: z
    .array(ContentItemSchema)
    .describe(
      'An array of content items, alternating between text and questions.'
    ),
});

export type GenerateEducationalContentOutput = z.infer<
  typeof GenerateEducationalContentOutputSchema
>;

export async function generateEducationalContent(
  input: GenerateEducationalContentInput
): Promise<GenerateEducationalContentOutput> {
  return generateEducationalContentFlow(input);
}

const generateEducationalContentPrompt = ai.definePrompt({
  name: 'generateEducationalContentPrompt',
  input: { schema: GenerateEducationalContentInputSchema },
  output: { schema: GenerateEducationalContentOutputSchema },
  prompt: `You are an expert educational content creator focused on vocational and adult learners.

Task:
Generate a simple, easy-to-read summary explaining the concept of "{{{concept}}}" by drawing from reliable open-source knowledge. The summary should be concise, practical, and beginner-friendly.

Requirements:
1. Present the explanation in short paragraphs (2–3 sentences each).
2. After every 2–3 paragraphs, insert an interactive multiple-choice question (with 4 options) to check understanding of what was just explained.
3. Each question must include:
    - The question text.
    - Four options labeled A, B, C, D.
    - The correct answer (just the letter, e.g., "A").
    - A short explanation of the correct answer.

4. Format the output as the required structured JSON. Keep the language simple and engaging, suitable for vocational learners who need a quick grasp of the topic.
`,
});

const generateEducationalContentFlow = ai.defineFlow(
  {
    name: 'generateEducationalContentFlow',
    inputSchema: GenerateEducationalContentInputSchema,
    outputSchema: GenerateEducationalContentOutputSchema,
  },
  async (input) => {
    const { output } = await generateEducationalContentPrompt(input);
    return output!;
  }
);
