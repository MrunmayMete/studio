
'use client';

import { useEffect, useState } from 'react';
import { useAppContext } from '@/lib/hooks';
import {
  Loader2,
  BookOpen,
  Video,
  AlertCircle,
  Youtube,
  Clapperboard,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import {
  generateVideoForTopic,
  type GenerateVideoForTopicOutput,
} from '@/ai/flows/generate-video-for-topic-flow';
import {
  getRecommendedVideos,
  type GetRecommendedVideosOutput,
} from '@/ai/flows/get-youtube-videos-flow';
import {
  summarizeWeakTopics,
  type SummarizeWeakTopicsOutput,
} from '@/ai/flows/summarize-weak-topics-flow';
import Image from 'next/image';

type LearningContent = {
  topic: string;
  summary: string;
  videoUrl?: string | null;
  youtubeVideos?: GetRecommendedVideosOutput['videos'];
  videoGenerationState: 'pending' | 'generating' | 'done' | 'error';
};

export default function MyLearningPage() {
  const { surveyData, user, assessmentResult } = useAppContext();
  const [learningContent, setLearningContent] = useState<LearningContent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLearningContent = async () => {
      if (
        !assessmentResult?.weakTopics ||
        assessmentResult.weakTopics.length === 0
      ) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Initialize content with a pending state for video generation
        let initialContent: LearningContent[] =
          assessmentResult.weakTopics.map((topic) => ({
            topic,
            summary: '',
            videoUrl: null,
            youtubeVideos: [],
            videoGenerationState: 'pending',
          }));
        setLearningContent(initialContent);

        // Fetch summaries and YouTube videos first
        const summaryResult = await summarizeWeakTopics({
          weakTopics: assessmentResult.weakTopics,
        });
        const summaryMap = new Map(
          summaryResult.summaries.map((s) => [s.topic, s.summary])
        );

        const youtubePromises = assessmentResult.weakTopics.map((topic) =>
          getRecommendedVideos({ topic }).then((res) => ({
            topic,
            videos: res.videos,
          }))
        );
        const youtubeResults = await Promise.allSettled(youtubePromises);
        const youtubeMap = new Map();
        youtubeResults.forEach((result) => {
          if (result.status === 'fulfilled') {
            youtubeMap.set(result.value.topic, result.value.videos);
          }
        });

        // Update state with summaries and YouTube videos
        setLearningContent((prev) =>
          prev.map((item) => ({
            ...item,
            summary:
              summaryMap.get(item.topic) ||
              'No summary could be generated for this topic.',
            youtubeVideos: youtubeMap.get(item.topic) || [],
          }))
        );
        setIsLoading(false); // Page is usable now

        // Now, generate videos one by one and update the state as they complete
        for (const topic of assessmentResult.weakTopics) {
          setLearningContent((prev) =>
            prev.map((item) =>
              item.topic === topic
                ? { ...item, videoGenerationState: 'generating' }
                : item
            )
          );

          try {
            const videoResult = await generateVideoForTopic({ topic });
            setLearningContent((prev) =>
              prev.map((item) =>
                item.topic === topic
                  ? {
                      ...item,
                      videoUrl: videoResult.videoUrl,
                      videoGenerationState: 'done',
                    }
                  : item
              )
            );
          } catch (videoError) {
            console.error(`Failed to generate video for ${topic}:`, videoError);
            setLearningContent((prev) =>
              prev.map((item) =>
                item.topic === topic
                  ? { ...item, videoGenerationState: 'error' }
                  : item
              )
            );
          }
        }
      } catch (err) {
        console.error('Failed to fetch learning content:', err);
        setError(
          'An unexpected error occurred while generating your learning materials. Please try again later.'
        );
        setIsLoading(false);
      }
    };

    if (user && assessmentResult) {
      fetchLearningContent();
    } else {
      setIsLoading(false);
    }
  }, [user, assessmentResult]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">
          Finding learning materials for your weak topics...
        </p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!surveyData) {
    return (
      <Card className="flex flex-col items-center justify-center p-8 text-center">
        <CardTitle>Welcome, {user?.name}!</CardTitle>
        <CardDescription className="mt-2">
          Please complete the survey to get your personalized learning plan.
        </CardDescription>
        <Button asChild className="mt-4">
          <Link href="/survey">Start Survey</Link>
        </Button>
      </Card>
    );
  }

  if (!assessmentResult) {
    return (
      <Card className="flex flex-col items-center justify-center p-8 text-center">
        <CardTitle>Ready for your assessment?</CardTitle>
        <CardDescription className="mt-2">
          Take a quick diagnostic assessment to identify your strengths and
          weaknesses.
        </CardDescription>
        <Button asChild className="mt-4">
          <Link href="/assessment">Start Assessment</Link>
        </Button>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }
  
  const renderVideoContent = (item: LearningContent) => {
      switch(item.videoGenerationState) {
          case 'generating':
              return (
                <div className="flex flex-col items-center justify-center gap-2 text-center">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Generating your custom video... <br /> This may take a minute.</p>
                </div>
              );
          case 'done':
              if (item.videoUrl) {
                  return (
                      <video controls src={item.videoUrl} className="w-full rounded-lg" />
                  );
              }
              // Fallthrough to error if no URL
          case 'error':
              return (
                  <Alert variant="destructive" className="h-full">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Video Generation Failed</AlertTitle>
                      <AlertDescription>
                          We couldn&apos;t create a video for this topic. Please check the YouTube recommendations.
                      </AlertDescription>
                  </Alert>
              )
          case 'pending':
          default:
              return (
                   <div className="flex flex-col items-center justify-center gap-2 text-center">
                      <Clapperboard className="h-8 w-8 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Video generation is in the queue...</p>
                  </div>
              )
      }
  }

  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Your Personalized Learning Hub
        </h2>
        <p className="text-muted-foreground">
          We&apos;ve found videos and summaries for the topics you struggled
          with.
        </p>
      </div>

      {learningContent.length > 0 ? (
        <div className="grid gap-8 lg:grid-cols-1">
          {learningContent.map((item, index) => (
            <Card key={index} className="overflow-hidden">
              <CardHeader>
                <CardTitle>{item.topic}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 font-semibold">
                    <Video className="h-5 w-5 text-primary" />
                    AI-Generated Video Lesson
                  </h3>
                  <div className="aspect-video w-full rounded-lg bg-slate-900 flex items-center justify-center text-center p-4">
                     {renderVideoContent(item)}
                  </div>

                  <h3 className="flex items-center gap-2 font-semibold pt-4">
                    <Youtube className="h-5 w-5 text-red-500" />
                    Recommended YouTube Videos
                  </h3>
                  {item.youtubeVideos && item.youtubeVideos.length > 0 ? (
                    <div className="space-y-3">
                      {item.youtubeVideos.map((video) => (
                        <a
                          key={video.videoId}
                          href={video.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-4 rounded-lg border p-3 hover:bg-accent"
                        >
                          <Image
                            src={video.thumbnailUrl}
                            alt={video.title}
                            width={120}
                            height={90}
                            className="aspect-video rounded-md object-cover"
                          />
                          <p className="flex-1 text-sm font-medium">
                            {video.title}
                          </p>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>No Videos Found</AlertTitle>
                      <AlertDescription>
                        We couldn&apos;t find any YouTube recommendations for
                        this topic.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 font-semibold">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Detailed Summary
                  </h3>
                  <div className="prose prose-sm max-w-none rounded-md border bg-muted/30 p-4 text-muted-foreground h-full">
                    {item.summary ? (
                      <p>{item.summary}</p>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-5 w-5 animate-spin" />
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>All Clear!</AlertTitle>
              <AlertDescription>
                You did great on the assessment! We didn&apos;t identify any
                specific weak topics. Feel free to explore other content or
                retake the assessment later.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
