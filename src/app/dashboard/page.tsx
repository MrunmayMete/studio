
'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAppContext } from '@/lib/hooks';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BadgeCheck, Clock, Loader2, Star, CheckCircle, Milestone } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SummarizeWeakTopicsOutput } from '@/ai/flows/summarize-weak-topics-flow';
import { summarizeWeakTopics } from '@/ai/flows/summarize-weak-topics-flow';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { GenerateLearningPathOutput } from '@/ai/flows/generate-learning-path-flow';
import { generateLearningPath } from '@/ai/flows/generate-learning-path-flow';

export default function DashboardPage() {
  const { user, surveyData, assessmentResult } = useAppContext();
  const [summaries, setSummaries] = useState<SummarizeWeakTopicsOutput | null>(null);
  const [learningPath, setLearningPath] = useState<GenerateLearningPathOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingPath, setIsLoadingPath] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setIsLoadingPath(true);
      setSummaries(null);
      setLearningPath(null);

      if (surveyData?.goals) {
        // Fetch learning path
        try {
          const pathResult = await generateLearningPath({ goal: surveyData.goals });
          setLearningPath(pathResult);
        } catch (error) {
          console.error("Failed to fetch learning path:", error);
        } finally {
          setIsLoadingPath(false);
        }
        
        // Fetch summaries for weak topics
        if (assessmentResult?.weakTopics && assessmentResult.weakTopics.length > 0) {
          try {
            const result = await summarizeWeakTopics({ 
              weakTopics: assessmentResult.weakTopics,
            });
            setSummaries(result);
          } catch (error) {
            console.error("Failed to fetch summaries:", error);
          }
        }
      }
      setIsLoading(false);
    };

    if (surveyData) {
      fetchData();
    } else {
      setIsLoading(false);
      setIsLoadingPath(false);
    }
  }, [assessmentResult, surveyData]);


  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Welcome back, {user?.name}!</h2>
        <p className="text-muted-foreground">Here is your personalized learning dashboard.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <BadgeCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">65%</div>
            <p className="text-xs text-muted-foreground">+20% from last week</p>
            <Progress value={65} className="mt-4 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Study Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2 hrs</div>
            <p className="text-xs text-muted-foreground">this week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Streaks & Badges</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5 day streak</div>
            <p className="text-xs text-muted-foreground">3 badges earned</p>
          </CardContent>
        </Card>
      </div>
      
      <div>
        <h3 className="text-2xl font-bold mb-4">Your Learning Path</h3>
         {isLoadingPath ? (
           <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
           </div>
        ) : learningPath && learningPath.path.length > 0 ? (
          <Card>
             <CardContent className="p-6">
                <ul className="space-y-4">
                  {learningPath.path.map((step, index) => (
                    <li key={index} className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          {index + 1}
                        </div>
                        {index < learningPath.path.length - 1 && <div className="h-12 w-px bg-border" />}
                      </div>
                      <div className="pt-1">
                        <p className="font-semibold">{step.step}</p>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
             </CardContent>
          </Card>
        ) : (
          <p>Your learning path is being generated. Please complete the survey.</p>
        )}
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold">Learn About Your Weak Topics</h3>
        </div>
        
        {isLoading ? (
           <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
           </div>
        ) : summaries && summaries.summaries.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Personalized Summaries</CardTitle>
              <CardDescription>Based on your assessment, here are some summaries to help you improve.</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {summaries.summaries.map((item, index) => (
                  <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger>{item.topic}</AccordionTrigger>
                    <AccordionContent>
                      <div className="prose prose-sm max-w-none text-foreground">
                        {item.summary.split('\n').map((paragraph, i) => (
                          <p key={i}>{paragraph}</p>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        ) : (
            <Card className="flex flex-col items-center justify-center p-8 text-center">
                 <CardTitle>No weak topics found!</CardTitle>
                 <CardDescription className="mt-2">Great job on your assessment. If you want new recommendations, try taking it again.</CardDescription>
                 <Button asChild className="mt-4">
                    <Link href="/assessment">Take Assessment</Link>
                 </Button>
            </Card>
        )}
      </div>
    </div>
  );
}
