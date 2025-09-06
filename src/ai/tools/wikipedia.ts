'use server';
/**
 * @fileOverview A reusable tool for searching Wikipedia.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const searchWikipedia = ai.defineTool(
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
      // Return the first 300 words as a snippet
      return pages[pageId].extract.split(' ').slice(0, 300).join(' ');
    } catch (error) {
      console.error('Wikipedia search error:', error);
      return 'An unexpected error occurred while searching Wikipedia.';
    }
  }
);
