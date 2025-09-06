'use server';
/**
 * @fileOverview A flow for getting recommended YouTube videos for a given topic.
 *
 * - getRecommendedVideos - A function that takes a topic and returns a list of videos.
 * - GetRecommendedVideosInput - The input type for the function.
 * - GetRecommendedVideosOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const searchYouTube = ai.defineTool(
  {
    name: 'searchYouTube',
    description:
      'Searches YouTube for the top 5 embeddable, high-quality videos on a given topic.',
    inputSchema: z.object({
      query: z.string().describe('The search query for YouTube.'),
    }),
    outputSchema: z
      .string()
      .describe('A JSON string of the top 5 video search results.'),
  },
  async (input) => {
    console.log(`Simulating YouTube search for: ${input.query}`);
    // In a real app, this would be a proper YouTube Data API v3 call.
    // For this prototype, we'll return a mock list of videos.
    const mockResults = [
      {
        id: { videoId: 'dQw4w9WgXcQ' },
        snippet: {
          title: `A Great Video about ${input.query}`,
          thumbnails: { high: { url: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg' } },
        },
      },
      {
        id: { videoId: 'o-YBDTqX_ZU' },
        snippet: {
          title: `The Ultimate Guide to ${input.query}`,
          thumbnails: { high: { url: 'https://i.ytimg.com/vi/o-YBDTqX_ZU/hqdefault.jpg' } },
        },
      },
      {
        id: { videoId: 'z-zXWU6_25o' },
        snippet: {
          title: `${input.query} Explained in 10 Minutes`,
          thumbnails: { high: { url: 'https://i.ytimg.com/vi/z-zXWU6_25o/hqdefault.jpg' } },
        },
      },
      {
        id: { videoId: 'M5QY2_8704o' },
        snippet: {
          title: `Advanced ${input.query} Techniques`,
          thumbnails: { high: { url: 'https://i.ytimg.com/vi/M5QY2_8704o/hqdefault.jpg' } },
        },
      },
      {
        id: { videoId: '_U-t5A4aR5U' },
        snippet: {
          title: `Getting Started with ${input.query}`,
          thumbnails: { high: { url: 'https://i.ytimg.com/vi/_U-t5A4aR5U/hqdefault.jpg' } },
        },
      },
    ];
    return JSON.stringify(mockResults);
  }
);


const GetRecommendedVideosInputSchema = z.object({
  topic: z.string().describe('The learning topic.'),
});
export type GetRecommendedVideosInput = z.infer<
  typeof GetRecommendedVideosInputSchema
>;

const VideoSchema = z.object({
    videoId: z.string().describe("The unique ID of the YouTube video."),
    title: z.string().describe("The title of the video."),
    thumbnailUrl: z.string().url().describe("The URL of the video's thumbnail image."),
    videoUrl: z.string().url().describe("The direct link to the YouTube video."),
})

const GetRecommendedVideosOutputSchema = z.object({
  videos: z.array(VideoSchema).max(5).describe("An array of up to 5 recommended YouTube videos."),
});
export type GetRecommendedVideosOutput = z.infer<
  typeof GetRecommendedVideosOutputSchema
>;

export async function getRecommendedVideos(
  input: GetRecommendedVideosInput
): Promise<GetRecommendedVideosOutput> {
  return getRecommendedVideosFlow(input);
}

const recommendVideosPrompt = ai.definePrompt({
  name: 'recommendVideosPrompt',
  tools: [searchYouTube],
  input: { schema: GetRecommendedVideosInputSchema },
  output: { schema: GetRecommendedVideosOutputSchema },
  prompt: `You are a helpful learning assistant. A user wants to find videos about "{{topic}}".

1.  Use the searchYouTube tool with a concise query for the given topic.
2.  From the JSON results, extract the video ID, title, and high-quality thumbnail URL for each of the top 5 videos.
3.  Construct a full YouTube video URL for each video using the format: \`https://www.youtube.com/watch?v={videoId}\`.
4.  Return the data in the specified JSON output format.
`,
});


// Simple in-memory cache for this prototype.
// In a production app, you would replace this with Firestore, Redis, or another persistent cache.
const videoCache = new Map<string, GetRecommendedVideosOutput>();

const getRecommendedVideosFlow = ai.defineFlow(
  {
    name: 'getRecommendedVideosFlow',
    inputSchema: GetRecommendedVideosInputSchema,
    outputSchema: GetRecommendedVideosOutputSchema,
  },
  async ({ topic }) => {
    const cachedResult = videoCache.get(topic);
    if (cachedResult) {
        console.log(`Returning cached result for topic: ${topic}`);
        return cachedResult;
    }

    console.log(`Fetching new results for topic: ${topic}`);
    const { output } = await recommendVideosPrompt({ topic });
    
    if (output) {
        // Cache the successful result.
        videoCache.set(topic, output);
        return output;
    }

    return { videos: [] };
  }
);
