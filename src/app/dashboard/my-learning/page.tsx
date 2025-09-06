
'use client';

import { useEffect, useState } from 'react';
import { useAppContext } from '@/lib/hooks';
import { Loader2, BookOpen } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  summarizeWeakTopics,
  type SummarizeWeakTopicsOutput,
} from '@/ai/flows/summarize-weak-topics-flow';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export default function MyLearningPage() {
  const { surveyData, user, assessmentResult } = useAppContext();
  const [summaries, setSummaries] = useState<
    SummarizeWeakTopicsOutput['summaries'] | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSummaries = async () => {
      if (assessmentResult?.weakTopics && assessmentResult.weakTopics.length > 0) {
        setIsLoading(true);
        try {
          const result = await summarizeWeakTopics({
            weakTopics: assessmentResult.weakTopics,
          });
          setSummaries(result.summaries);
        } catch (error) {
          console.error('Failed to fetch summaries:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    if (user && assessmentResult) {
        fetchSummaries();
    } else {
        setIsLoading(false);
    }
  }, [user, assessmentResult]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">
          Generating personalized learning materials for your weak topics...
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
              Take a quick diagnostic assessment to identify your strengths and weaknesses.
            </CardDescription>
            <Button asChild className="mt-4">
              <Link href="/assessment">Start Assessment</Link>
            </Button>
          </Card>
      )
  }

  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Personalized Learning Plan
        </h2>
        <p className="text-muted-foreground">
          Here are some resources to help you improve on your identified weak points.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="text-primary" />
            Topic Summaries
          </CardTitle>
          <CardDescription>
            We've generated detailed summaries from Wikipedia for the topics you
            struggled with in the assessment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {summaries && summaries.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {summaries.map((item, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger>{item.topic}</AccordionTrigger>
                  <AccordionContent className="prose prose-sm max-w-none text-muted-foreground">
                    {item.summary}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>All Clear!</AlertTitle>
              <AlertDescription>
                You did great on the assessment! We didn't identify any specific weak topics to summarize. Feel free to explore other content or retake the assessment later.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
