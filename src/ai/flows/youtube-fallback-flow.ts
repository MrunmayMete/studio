'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating YouTube search queries as a fallback when no internal content is available.
 *
 * It includes:
 * - YoutubeFallbackInput: Input type for the flow.
 * - YoutubeFallbackOutput: Output type for the flow.
 * - getYoutubeFallback: The main function to trigger the recommendation flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const YoutubeFallbackInputSchema = z.object({
  goal: z.string().describe("The user's primary learning goal."),
  competency: z
    .string()
    .describe('The user\'s self-assessed or inferred competency level (e.g., "Beginner").'),
});

export type YoutubeFallbackInput = z.infer<typeof YoutubeFallbackInputSchema>;

const YoutubeLinkSchema = z.object({
  title: z.string().describe('A short, descriptive title for the YouTube search, e.g., "Basics of [Goal]".'),
  url: z.string().url().describe('A fully-formed youtube.com search URL.'),
});

const YoutubeFallbackOutputSchema = z.object({
  recommendations: z
    .array(YoutubeLinkSchema)
    .length(2)
    .describe(
      'An array of exactly two YouTube search links. The first should be for foundational/basic content, and the second should be for the next level of expertise.'
    ),
});

export type YoutubeFallbackOutput = z.infer<
  typeof YoutubeFallbackOutputSchema
>;

export async function getYoutubeFallback(
  input: YoutubeFallbackInput
): Promise<YoutubeFallbackOutput> {
  return youtubeFallbackFlow(input);
}

const youtubeFallbackPrompt = ai.definePrompt({
  name: 'youtubeFallbackPrompt',
  input: { schema: YoutubeFallbackInputSchema },
  output: { schema: YoutubeFallbackOutputSchema },
  prompt: `You are a helpful learning assistant. A user with a competency level of "{{competency}}" wants to learn about "{{goal}}". We couldn't find any content for them in our library.

Your task is to generate two relevant YouTube search URLs to help them get started.

1.  **One for the basics**: Create a search query for foundational or introductory content on their goal. Title it appropriately (e.g., "Basics of [Goal]").
2.  **One for the next level**: Create a search query for content that is one step above their current competency. For a Beginner, this would be intermediate content. For an Intermediate, advanced content. Title it appropriately (e.g., "Intermediate [Goal] Concepts").

Format the output as a valid URL: \`https://www.youtube.com/results?search_query=your+search+terms+here\`
`,
});

const youtubeFallbackFlow = ai.defineFlow(
  {
    name: 'youtubeFallbackFlow',
    inputSchema: YoutubeFallbackInputSchema,
    outputSchema: YoutubeFallbackOutputSchema,
  },
  async (input) => {
    const { output } = await youtubeFallbackPrompt(input);
    return output!;
  }
);
