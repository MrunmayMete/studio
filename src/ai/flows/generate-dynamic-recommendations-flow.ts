'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating dynamic, personalized learning recommendations.
 *
 * It includes:
 * - GenerateDynamicRecommendationsInput: Input type for the flow, capturing the user's learning goal.
 * - GenerateDynamicRecommendationsOutput: Output type for the flow, providing video and article recommendations.
 * - generateDynamicRecommendations: The main function to trigger the recommendation generation flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateDynamicRecommendationsInputSchema = z.object({
  goal: z.string().describe("The user's learning goal."),
});

export type GenerateDynamicRecommendationsInput = z.infer<
  typeof GenerateDynamicRecommendationsInputSchema
>;

const RecommendationItemSchema = z.object({
  title: z.string().describe('The title of the recommended content.'),
  url: z.string().url().describe('The URL to the video or article.'),
  description: z
    .string()
    .describe('A brief, one-sentence explanation of why this content is relevant.'),
});

const GenerateDynamicRecommendationsOutputSchema = z.object({
  videos: z
    .array(RecommendationItemSchema)
    .min(3)
    .max(3)
    .describe('An array of exactly 3 video recommendations from sources like YouTube or Vimeo.'),
  articles: z
    .array(RecommendationItemSchema)
    .min(3)
    .max(3)
    .describe('An array of exactly 3 article recommendations from reputable sources or blogs.'),
});

export type GenerateDynamicRecommendationsOutput = z.infer<
  typeof GenerateDynamicRecommendationsOutputSchema
>;

export async function generateDynamicRecommendations(
  input: GenerateDynamicRecommendationsInput
): Promise<GenerateDynamicRecommendationsOutput> {
  return generateDynamicRecommendationsFlow(input);
}

const generateDynamicRecommendationsPrompt = ai.definePrompt({
  name: 'generateDynamicRecommendationsPrompt',
  input: { schema: GenerateDynamicRecommendationsInputSchema },
  output: { schema: GenerateDynamicRecommendationsOutputSchema },
  prompt: `You are an expert learning advisor. A user wants to achieve the following goal: "{{{goal}}}".

Your task is to generate a fresh, personalized set of recommendations in real-time. Find high-quality, relevant learning resources from across the web.

Provide exactly 3 video recommendations (e.g., from YouTube) and 3 article recommendations (e.g., from well-known blogs, documentation sites, or educational platforms).

For each recommendation, include a clear title, a direct URL, and a concise one-sentence description explaining its relevance to the user's goal.
`,
});

const generateDynamicRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateDynamicRecommendationsFlow',
    inputSchema: GenerateDynamicRecommendationsInputSchema,
    outputSchema: GenerateDynamicRecommendationsOutputSchema,
  },
  async (input) => {
    const { output } = await generateDynamicRecommendationsPrompt(input);
    return output!;
  }
);
