// src/ai/flows/personalized-content-recommendations.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing personalized content recommendations based on user onboarding survey results.
 *
 * The flow takes user survey data as input and returns a list of recommended content items.
 * - `personalizedContentRecommendations` - A function that triggers the content recommendation flow.
 * - `PersonalizedContentRecommendationsInput` - The input type for the `personalizedContentRecommendations` function.
 * - `PersonalizedContentRecommendationsOutput` - The output type for the `personalizedContentRecommendations` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedContentRecommendationsInputSchema = z.object({
  vocationalDomain: z.string().describe('The user\'s vocational domain (e.g., software engineering, marketing).'),
  goals: z.string().describe('The user\'s learning goals (e.g., learn React, improve SEO skills).'),
  learningStyle: z.string().describe('The user\'s preferred learning style (e.g., visual, auditory, kinesthetic).'),
  timeAvailability: z.string().describe('The user\'s time availability for learning (e.g., 1 hour per day, 5 hours per week).'),
  contentLibrary: z.string().describe('A description of available content to learn from.')
});
export type PersonalizedContentRecommendationsInput = z.infer<typeof PersonalizedContentRecommendationsInputSchema>;

const PersonalizedContentRecommendationsOutputSchema = z.object({
  recommendations: z.array(z.string()).describe('A list of recommended content items based on the user\'s survey results.'),
});
export type PersonalizedContentRecommendationsOutput = z.infer<typeof PersonalizedContentRecommendationsOutputSchema>;

export async function personalizedContentRecommendations(
  input: PersonalizedContentRecommendationsInput
): Promise<PersonalizedContentRecommendationsOutput> {
  return personalizedContentRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedContentRecommendationsPrompt',
  input: {schema: PersonalizedContentRecommendationsInputSchema},
  output: {schema: PersonalizedContentRecommendationsOutputSchema},
  prompt: `You are an AI-powered learning assistant. Based on the user's onboarding survey results, provide a list of content recommendations from the content library.

User Survey Results:
Vocational Domain: {{{vocationalDomain}}}
Goals: {{{goals}}}
Learning Style: {{{learningStyle}}}
Time Availability: {{{timeAvailability}}}

Content Library: {{{contentLibrary}}}

Recommendations:`, // The recommendations should be a list of strings
});

const personalizedContentRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedContentRecommendationsFlow',
    inputSchema: PersonalizedContentRecommendationsInputSchema,
    outputSchema: PersonalizedContentRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
