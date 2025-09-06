'use server';

/**
 * @fileOverview This file defines a Genkit flow for identifying key skills based on a user's learning goal.
 *
 * It includes:
 * - SkillIdentificationInput: Input type for the flow, capturing the user's learning goal.
 * - SkillIdentificationOutput: Output type for the flow, providing a list of identified skills.
 * - identifySkills: The main function to trigger the skill identification flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SkillIdentificationInputSchema = z.object({
  goal: z.string().describe("The user's learning goal."),
});

export type SkillIdentificationInput = z.infer<
  typeof SkillIdentificationInputSchema
>;

const SkillIdentificationOutputSchema = z.object({
  skills: z
    .array(z.string())
    .describe('A list of 5-7 key skills required to achieve the learning goal.'),
});

export type SkillIdentificationOutput = z.infer<
  typeof SkillIdentificationOutputSchema
>;

export async function identifySkills(
  input: SkillIdentificationInput
): Promise<SkillIdentificationOutput> {
  return skillIdentificationFlow(input);
}

const skillIdentificationPrompt = ai.definePrompt({
  name: 'skillIdentificationPrompt',
  input: {schema: SkillIdentificationInputSchema},
  output: {schema: SkillIdentificationOutputSchema},
  prompt: `Based on the user's learning goal of "{{{goal}}}", identify the 5 to 7 most significant skills required to achieve this goal. Return a list of these skills.`,
});

const skillIdentificationFlow = ai.defineFlow(
  {
    name: 'skillIdentificationFlow',
    inputSchema: SkillIdentificationInputSchema,
    outputSchema: SkillIdentificationOutputSchema,
  },
  async input => {
    const {output} = await skillIdentificationPrompt(input);
    return output!;
  }
);
