
'use server';
/**
 * @fileOverview A flow for generating an educational video for a given topic.
 *
 * - generateVideoForTopic - A function that takes a topic, gets a summary,
 *   creates a video prompt, and generates a video using Veo 3.
 * - GenerateVideoForTopicInput - The input type for the function.
 * - GenerateVideoForTopicOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';
import { searchWikipedia } from '../tools/wikipedia';

const GenerateVideoForTopicInputSchema = z.object({
  topic: z.string().describe('The educational topic to generate a video for.'),
});
export type GenerateVideoForTopicInput = z.infer<
  typeof GenerateVideoForTopicInputSchema
>;

const GenerateVideoForTopicOutputSchema = z.object({
  summary: z.string().describe('A detailed summary of the topic from Wikipedia.'),
  videoUrl: z.string().url().nullable().describe('The data URI of the generated video, or null if failed.'),
});
export type GenerateVideoForTopicOutput = z.infer<
  typeof GenerateVideoForTopicOutputSchema
>;

export async function generateVideoForTopic(
  input: GenerateVideoForTopicInput
): Promise<GenerateVideoForTopicOutput> {
  return generateVideoForTopicFlow(input);
}

const videoPromptGenerator = ai.definePrompt({
  name: 'videoPromptGenerator',
  input: { schema: z.object({ topic: z.string(), summary: z.string() }) },
  output: { schema: z.string() },
  prompt: `You are a creative director for educational videos. Based on the following topic and summary, create a short, engaging prompt for a video generation model like Veo. The prompt should describe a visually compelling, cinematic scene that illustrates the core concept in an abstract or metaphorical way. Focus on one key idea. The prompt should be a single sentence.

Topic: {{{topic}}}
Summary: {{{summary}}}

Video Prompt:`,
});

const generateVideoForTopicFlow = ai.defineFlow(
  {
    name: 'generateVideoForTopicFlow',
    inputSchema: GenerateVideoForTopicInputSchema,
    outputSchema: GenerateVideoForTopicOutputSchema,
  },
  async ({ topic }) => {
    // 1. Get summary from Wikipedia
    const summary = await searchWikipedia({ query: topic });
    if (summary.startsWith('Could not find') || summary.startsWith('Error')) {
      return { summary, videoUrl: null };
    }

    // 2. Generate a video prompt from the summary
    const { output: videoPrompt } = await videoPromptGenerator({ topic, summary });
    if (!videoPrompt) {
      console.error(`Could not generate video prompt for topic: ${topic}`);
      return { summary, videoUrl: null };
    }

    // 3. Generate the video using Veo 3
    try {
        console.log(`Generating video for topic: ${topic} with prompt: "${videoPrompt}"`);
      const { operation } = await ai.generate({
        model: googleAI.model('veo-3.0-generate-preview'),
        prompt: videoPrompt,
      });

      if (!operation) {
        throw new Error('Video generation operation did not start.');
      }
      
      let finalOperation = operation;
      while (!finalOperation.done) {
        console.log(`Waiting for video generation... (State: ${finalOperation.state})`);
        await new Promise((resolve) => setTimeout(resolve, 5000));
        finalOperation = await ai.checkOperation(finalOperation);
      }

      if (finalOperation.error) {
        throw new Error(`Video generation failed: ${finalOperation.error.message}`);
      }

      const videoPart = finalOperation.output?.message?.content.find((p) => !!p.media);
      if (!videoPart || !videoPart.media?.url) {
        throw new Error('Generated video not found in operation result.');
      }
      
      const videoDataUri = `data:${videoPart.media.contentType || 'video/mp4'};base64,${videoPart.media.url}`;

      return { summary, videoUrl: videoDataUri };
    } catch (error) {
      console.error('Error during video generation:', error);
      return { summary, videoUrl: null };
    }
  }
);
