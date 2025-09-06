'use server';

/**
 * @fileOverview This file defines a Genkit flow for selecting initial content based on user preferences.
 *
 * It includes:
 * - InitialContentSelectionInput: Input type for the flow, capturing user preferences.
 * - InitialContentSelectionOutput: Output type for the flow, providing a list of initial content selections.
 * - initialContentSelection: The main function to trigger the content selection flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InitialContentSelectionInputSchema = z.object({
  vocationalDomain: z.string().describe('The user\'s vocational domain of interest.'),
  goals: z.string().describe('The user\'s learning goals.'),
  learningStyle: z.string().describe('The user\'s preferred learning style.'),
  timeAvailability: z.string().describe('The user\'s time availability for learning.'),
  contentLibrary: z.string().describe('A description of available content to learn from.')
});

export type InitialContentSelectionInput = z.infer<
  typeof InitialContentSelectionInputSchema
>;

const InitialContentSelectionOutputSchema = z.object({
  contentSelections: z
    .array(z.string())
    .describe('A list of 3-5 initial content selections (titles) tailored to the user from the content library.'),
});

export type InitialContentSelectionOutput = z.infer<
  typeof InitialContentSelectionOutputSchema
>;

export async function initialContentSelection(
  input: InitialContentSelectionInput
): Promise<InitialContentSelectionOutput> {
  return initialContentSelectionFlow(input);
}

const initialContentSelectionPrompt = ai.definePrompt({
  name: 'initialContentSelectionPrompt',
  input: {schema: InitialContentSelectionInputSchema},
  output: {schema: InitialContentSelectionOutputSchema},
  prompt: `Based on the user's vocational domain: {{{vocationalDomain}}}, learning goals: {{{goals}}}, preferred learning style: {{{learningStyle}}}, and time availability: {{{timeAvailability}}}, suggest 3 to 5 initial content selections from the provided library to get them started. Only return the titles of the content.

Content Library:
{{{contentLibrary}}}
`,
});

const initialContentSelectionFlow = ai.defineFlow(
  {
    name: 'initialContentSelectionFlow',
    inputSchema: InitialContentSelectionInputSchema,
    outputSchema: InitialContentSelectionOutputSchema,
  },
  async input => {
    const {output} = await initialContentSelectionPrompt(input);
    return output!;
  }
);
