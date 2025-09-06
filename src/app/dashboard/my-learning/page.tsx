
'use client';

import { useEffect, useState } from 'react';
import { useAppContext } from '@/lib/hooks';
import { Loader2, BookOpen, Video, AlertCircle, Youtube } from 'lucide-react';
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
import Image from 'next/image';

type LearningContent = GenerateVideoForTopicOutput & {
  topic: string;
  youtubeVideos?: GetRecommendedVideosOutput['videos'];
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
        // Step 1: Attempt to generate a video for each weak topic.
        const videoGenerationPromises = assessmentResult.weakTopics.map(
          (topic) => generateVideoForTopic({ topic })
        );
        const videoResults = await Promise.allSettled(videoGenerationPromises);

        let initialContent: LearningContent[] = videoResults.map(
          (result, index) => {
            const topic = assessmentResult.weakTopics![index];
            if (result.status === 'fulfilled') {
              return { ...result.value, topic };
            }
            return {
              topic,
              summary: 'Could not generate content for this topic.',
              videoUrl: null,
            };
          }
        );

        // Step 2: For topics where video generation failed, fetch YouTube videos.
        const youtubeFetchPromises = initialContent
          .filter((item) => !item.videoUrl)
          .map((item) =>
            getRecommendedVideos({ topic: item.topic }).then((videos) => ({
              topic: item.topic,
              videos: videos.videos,
            }))
          );

        if (youtubeFetchPromises.length > 0) {
          const youtubeResults = await Promise.allSettled(
            youtubeFetchPromises
          );

          const youtubeMap = new Map<
            string,
            GetRecommendedVideosOutput['videos']
          >();
          youtubeResults.forEach((result) => {
            if (result.status === 'fulfilled' && result.value.videos) {
              youtubeMap.set(result.value.topic, result.value.videos);
            }
          });

          initialContent = initialContent.map((item) => {
            if (youtubeMap.has(item.topic)) {
              return { ...item, youtubeVideos: youtubeMap.get(item.topic) };
            }
            return item;
          });
        }

        setLearningContent(initialContent);
      } catch (err) {
        console.error('Failed to fetch learning content:', err);
        setError(
          'An unexpected error occurred while generating your learning materials. Please try again later.'
        );
      } finally {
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
          Generating personalized learning content for your weak topics...
          <br />
          This may take a minute or two.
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

  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Your Personalized Learning Hub
        </h2>
        <p className="text-muted-foreground">
          We've generated content and found videos for the topics you struggled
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
                  {item.videoUrl ? (
                    <>
                      <h3 className="flex items-center gap-2 font-semibold">
                        <Video className="h-5 w-5 text-primary" />
                        AI-Generated Video Lesson
                      </h3>
                      <div className="aspect-video w-full rounded-lg bg-slate-900">
                        <video
                          controls
                          src={item.videoUrl}
                          className="h-full w-full"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="flex items-center gap-2 font-semibold">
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
                          <AlertTitle>No Content Found</AlertTitle>
                          <AlertDescription>
                            We couldn't generate a video or find YouTube
                            recommendations for this topic.
                          </AlertDescription>
                        </Alert>
                      )}
                    </>
                  )}
                </div>
                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 font-semibold">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Detailed Summary
                  </h3>
                  <div className="prose prose-sm max-w-none rounded-md border bg-muted/30 p-4 text-muted-foreground">
                    <p>{item.summary}</p>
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
                You did great on the assessment! We didn't identify any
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

    