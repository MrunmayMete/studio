
'use client';

import { useEffect, useState } from 'react';
import { useAppContext } from '@/lib/hooks';
import { Loader2, BookOpen, Video, AlertCircle } from 'lucide-react';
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

type LearningContent = GenerateVideoForTopicOutput & {
  topic: string;
};

export default function MyLearningPage() {
  const { surveyData, user, assessmentResult } = useAppContext();
  const [learningContent, setLearningContent] = useState<LearningContent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLearningContent = async () => {
      if (
        assessmentResult?.weakTopics &&
        assessmentResult.weakTopics.length > 0
      ) {
        setIsLoading(true);
        setError(null);
        try {
          const contentPromises = assessmentResult.weakTopics.map((topic) =>
            generateVideoForTopic({ topic })
          );
          const results = await Promise.allSettled(contentPromises);

          const fetchedContent: LearningContent[] = results.map(
            (result, index) => {
              const topic = assessmentResult.weakTopics![index];
              if (result.status === 'fulfilled') {
                return { ...result.value, topic };
              } else {
                console.error(
                  `Failed to generate content for topic "${topic}":`,
                  result.reason
                );
                // Create a fallback object with only summary
                return {
                  topic: topic,
                  summary: 'Could not generate content for this topic.',
                  videoUrl: null,
                };
              }
            }
          );
          setLearningContent(fetchedContent);
        } catch (err) {
          console.error('Failed to fetch learning content:', err);
          setError(
            'An unexpected error occurred while generating your learning materials. Please try again later.'
          );
        } finally {
          setIsLoading(false);
        }
      } else {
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
          Generating personalized video lessons for your weak topics...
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
          Your Personalized Video Hub
        </h2>
        <p className="text-muted-foreground">
          We've generated short video lessons and summaries for the topics you
          struggled with.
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
                  {item.videoUrl ? (
                    <div className="aspect-video w-full rounded-lg bg-slate-900">
                      <video
                        controls
                        src={item.videoUrl}
                        className="h-full w-full"
                      />
                    </div>
                  ) : (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>Video Not Available</AlertTitle>
                      <AlertDescription>
                        We couldn't generate a video for this topic, but you can
                        still read the summary.
                      </AlertDescription>
                    </Alert>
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
