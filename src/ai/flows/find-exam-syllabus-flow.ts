'use server';
/**
 * @fileOverview A flow for finding the syllabus of an exam using a web search.
 *
 * - findExamSyllabus - A function that takes an exam name and returns its syllabus.
 * - FindExamSyllabusInput - The input type for the function.
 * - FindExamSyllabusOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const searchGoogle = ai.defineTool(
  {
    name: 'searchGoogle',
    description: 'Searches Google for a given query and returns the top results.',
    inputSchema: z.object({
      query: z.string().describe('The search query for Google.'),
    }),
    outputSchema: z.string().describe('A JSON string of the search results.'),
  },
  async (input) => {
    // In a real app, this would be a proper Google Search API call.
    // For this prototype, we'll simulate a search result for a common exam.
    console.log(`Simulating Google search for: ${input.query}`);
    if (input.query.toLowerCase().includes('comptia a+')) {
      const mockSyllabus = {
        topics: [
            "Hardware",
            "Networking",
            "Mobile Devices",
            "Hardware and Network Troubleshooting",
            "Operating Systems",
            "Security",
            "Software Troubleshooting",
            "Operational Procedures"
        ]
      };
      return JSON.stringify(mockSyllabus);
    }
    // Fallback for other exams
    const fallbackSyllabus = {
        topics: ["Core Concepts", "Advanced Topics", "Practical Application", "Troubleshooting", "Best Practices"]
    }
    return JSON.stringify(fallbackSyllabus);
  }
);

const FindExamSyllabusInputSchema = z.object({
  examName: z.string().describe("The name of the exam to find the syllabus for."),
});
export type FindExamSyllabusInput = z.infer<typeof FindExamSyllabusInputSchema>;

const FindExamSyllabusOutputSchema = z.object({
  topics: z.array(z.string()).describe("An array of syllabus topics for the exam."),
});
export type FindExamSyllabusOutput = z.infer<typeof FindExamSyllabusOutputSchema>;

export async function findExamSyllabus(
  input: FindExamSyllabusInput
): Promise<FindExamSyllabusOutput> {
  return findExamSyllabusFlow(input);
}

const findSyllabusPrompt = ai.definePrompt({
  name: 'findSyllabusPrompt',
  tools: [searchGoogle],
  input: { schema: FindExamSyllabusInputSchema },
  output: { schema: FindExamSyllabusOutputSchema },
  prompt: `Find the official syllabus for the exam named "{{examName}}". Use the searchGoogle tool with a query like "official syllabus for {{examName}} exam". From the search results, extract the main topics or sections of the syllabus. Return only the list of topics.`,
});

const findExamSyllabusFlow = ai.defineFlow(
  {
    name: 'findExamSyllabusFlow',
    inputSchema: FindExamSyllabusInputSchema,
    outputSchema: FindExamSyllabusOutputSchema,
  },
  async ({ examName }) => {
    const { output } = await findSyllabusPrompt({ examName });
    if (output) {
        return output;
    }

    // Fallback logic in case the prompt doesn't extract it correctly
    const searchResult = await searchGoogle({ query: `official syllabus for ${examName} exam` });
    try {
        const parsedResult = JSON.parse(searchResult);
        if (parsedResult.topics && Array.isArray(parsedResult.topics)) {
            return { topics: parsedResult.topics };
        }
    } catch (e) {
        console.error("Failed to parse search result", e);
    }
    
    return { topics: [] };
  }
);
