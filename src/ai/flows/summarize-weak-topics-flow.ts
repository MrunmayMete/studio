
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

// Tool to search Wikipedia
const searchWikipedia = ai.defineTool(
  {
    name: 'searchWikipedia',
    description: 'Searches Wikipedia for a given query and returns the page content.',
    inputSchema: z.object({
      query: z.string().describe('The search query for Wikipedia.'),
    }),
    outputSchema: z.string().describe('The content of the Wikipedia page.'),
  },
  async (input) => {
    try {
      const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&titles=${encodeURIComponent(input.query)}&explaintext=true&redirects=1&origin=*`;
      const response = await fetch(url);
      if (!response.ok) {
        return `Error: Could not fetch from Wikipedia. Status: ${response.status}`;
      }
      const data = await response.json();
      const pages = data.query.pages;
      const pageId = Object.keys(pages)[0];
      if (pageId === '-1' || !pages[pageId].extract) {
        return `Could not find a Wikipedia page for "${input.query}".`;
      }
      // Return the first 500 words as a snippet
      return pages[pageId].extract.split(' ').slice(0, 500).join(' ');
    } catch (error) {
      console.error('Wikipedia search error:', error);
      return 'An unexpected error occurred while searching Wikipedia.';
    }
  }
);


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
