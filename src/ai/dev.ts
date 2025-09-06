import { config } from 'dotenv';
config();

import '@/ai/flows/personalized-content-recommendations.ts';
import '@/ai/flows/initial-content-selection-prompt.ts';
import '@/ai/flows/skill-identification-flow.ts';
import '@/ai/flows/generate-assessment-flow.ts';
import '@/ai/flows/targeted-recommendations-flow.ts';
import '@/ai/flows/youtube-fallback-flow.ts';
import '@/ai/flows/generate-educational-content-flow.ts';
import '@/ai/flows/summarize-weak-topics-flow.ts';
import '@/ai/flows/generate-learning-path-flow.ts';
import '@/ai/flows/generate-dynamic-recommendations-flow.ts';
import '@/ai/flows/find-exam-syllabus-flow.ts';
import '@/ai/flows/generate-video-for-topic-flow.ts';
import '@/ai/flows/get-youtube-videos-flow.ts';
