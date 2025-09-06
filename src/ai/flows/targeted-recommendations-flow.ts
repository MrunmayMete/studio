'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating targeted content recommendations based on a user's weak topics.
 *
 * It includes:
 * - TargetedRecommendationsInput: Input type for the flow.
 * - TargetedRecommendationsOutput: Output type for the flow.
 * - getTargetedRecommendations: The main function to trigger the recommendation flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { DUMMY_CONTENT_LIBRARY } from '@/lib/dummy-data';

const TargetedRecommendationsInputSchema = z.object({
  weakTopics: z
    .array(z.string())
    .describe('A list of topics or questions the user struggled with.'),
});

export type TargetedRecommendationsInput = z.infer<
  typeof TargetedRecommendationsInputSchema
>;

const RecommendationSchema = z.object({
  id: z.string().describe("The unique ID of the recommended content item."),
  title: z.string().describe("The title of the recommended content."),
  relevance: z.string().describe("A brief explanation of why this content is recommended based on the user's weak topics.")
})

const TargetedRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(RecommendationSchema)
    .max(3)
    .describe('A list of up to 3 targeted content recommendations.'),
});

export type TargetedRecommendationsOutput = z.infer<
  typeof TargetedRecommendationsOutputSchema
>;

export async function getTargetedRecommendations(
  input: TargetedRecommendationsInput
): Promise<TargetedRecommendationsOutput> {
  // In a real-world scenario, you might fetch this from a database
  const contentLibrary = DUMMY_CONTENT_LIBRARY.map(item => ({
      id: item.id,
      title: item.title,
      description: item.description
  }));

  const flowInput = {
      ...input,
      contentLibrary: JSON.stringify(contentLibrary, null, 2)
  };

  return targetedRecommendationsFlow(flowInput);
}

const targetedRecommendationsPrompt = ai.definePrompt({
  name: 'targetedRecommendationsPrompt',
  input: { schema: z.object({
    weakTopics: z.array(z.string()),
    contentLibrary: z.string()
  }) },
  output: { schema: TargetedRecommendationsOutputSchema },
  prompt: `You are an expert learning advisor. A user has shown weakness in the following topics:
{{#each weakTopics}}
- {{{this}}}
{{/each}}

Based on these weaknesses, analyze the following content library and recommend up to 3 items that would be most helpful for the user to improve. For each recommendation, provide the content ID, title, and a brief explanation of its relevance.

Content Library:
{{{contentLibrary}}}
`,
});

const targetedRecommendationsFlow = ai.defineFlow(
  {
    name: 'targetedRecommendationsFlow',
    inputSchema: z.object({
        weakTopics: z.array(z.string()),
        contentLibrary: z.string()
    }),
    outputSchema: TargetedRecommendationsOutputSchema,
  },
  async (input) => {
    const { output } = await targetedRecommendationsPrompt(input);
    return output!;
  }
);
