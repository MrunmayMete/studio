
'use server';
/**
 * @fileOverview A flow for summarizing a user's weak topics using Wikipedia.
 *
 * - summarizeWeakTopics - A function that takes weak topics and returns summaries.
 * - SummarizeWeakTopicsInput - The input type for the function.
 * - SummarizeWeakTopicsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { searchWikipedia } from '../tools/wikipedia';

const SummarizeWeakTopicsInputSchema = z.object({
  weakTopics: z.array(z.string()).describe("A list of topics the user is weak in. These are typically questions they answered incorrectly."),
});
export type SummarizeWeakTopicsInput = z.infer<typeof SummarizeWeakTopicsInputSchema>;

const SummaryItemSchema = z.object({
  topic: z.string().describe("The original weak topic or question."),
  summary: z.string().describe("A detailed summary of the topic from Wikipedia."),
});

const SummarizeWeakTopicsOutputSchema = z.object({
  summaries: z.array(SummaryItemSchema).describe("An array of summaries for each weak topic."),
});
export type SummarizeWeakTopicsOutput = z.infer<typeof SummarizeWeakTopicsOutputSchema>;


export async function summarizeWeakTopics(
  input: SummarizeWeakTopicsInput
): Promise<SummarizeWeakTopicsOutput> {
  return summarizeWeakTopicsFlow(input);
}


const summarizePrompt = ai.definePrompt({
  name: 'summarizeWikipediaPrompt',
  tools: [searchWikipedia],
  input: { schema: z.object({ topic: z.string() }) },
  output: { schema: z.string().nullable() },
  prompt: `A user is struggling with the topic: "{{{topic}}}". Your task is to provide a detailed, easy-to-understand summary to help them learn.

  1. Use the searchWikipedia tool to find information about the core subject of the topic.
  2. Read the content returned by the tool.
  3. Synthesize the information into a comprehensive summary. Ensure no minute details are missed and explain the concepts clearly and thoroughly for a beginner.
  4. Your final output should only be the summary text.
  `,
});

const summarizeWeakTopicsFlow = ai.defineFlow(
  {
    name: 'summarizeWeakTopicsFlow',
    inputSchema: SummarizeWeakTopicsInputSchema,
    outputSchema: SummarizeWeakTopicsOutputSchema,
  },
  async ({ weakTopics }) => {
    const summaries: z.infer<typeof SummaryItemSchema>[] = [];
    for (const topic of weakTopics) {
      const { output } = await summarizePrompt({ topic });
      summaries.push({
        topic: topic,
        summary: output || 'Could not generate a summary for this topic.',
      });
    }
    return { summaries };
  }
);
