
'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAppContext } from '@/lib/hooks';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BadgeCheck, Clock, Loader2, Star, Youtube, BookOpen, GraduationCap, Library } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SummarizeWeakTopicsOutput } from '@/ai/flows/summarize-weak-topics-flow';
import { summarizeWeakTopics } from '@/ai/flows/summarize-weak-topics-flow';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { GenerateLearningPathOutput } from '@/ai/flows/generate-learning-path-flow';
import { generateLearningPath } from '@/ai/flows/generate-learning-path-flow';
import type { TargetedRecommendationsOutput } from '@/ai/flows/targeted-recommendations-flow';
import { getTargetedRecommendations } from '@/ai/flows/targeted-recommendations-flow';
import type { YoutubeFallbackOutput } from '@/ai/flows/youtube-fallback-flow';
import { getYoutubeFallback } from '@/ai/flows/youtube-fallback-flow';
import { ContentCard } from '@/components/content-card';


export default function DashboardPage() {
  const { user, surveyData, assessmentResult } = useAppContext();
  const [summaries, setSummaries] = useState<SummarizeWeakTopicsOutput | null>(null);
  const [learningPath, setLearningPath] = useState<GenerateLearningPathOutput | null>(null);
  const [recommendations, setRecommendations] = useState<TargetedRecommendationsOutput | null>(null);
  const [youtubeLinks, setYoutubeLinks] = useState<YoutubeFallbackOutput | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      
      if (surveyData?.goals && assessmentResult) {
        // This can run in parallel
        const learningPathPromise = generateLearningPath({ goal: surveyData.goals }).catch(e => {
            console.error("Failed to fetch learning path:", e);
            return null;
        });

        // These depend on weak topics
        const weakTopics = assessmentResult?.weakTopics;
        if (weakTopics && weakTopics.length > 0) {
            const recommendationsPromise = getTargetedRecommendations({ weakTopics, surveyData }).catch(e => {
                console.error("Failed to fetch recommendations:", e);
                return null;
            });
            const summariesPromise = summarizeWeakTopics({ weakTopics }).catch(e => {
                console.error("Failed to fetch summaries:", e);
                return null;
            });
            const [path, recs, sums] = await Promise.all([learningPathPromise, recommendationsPromise, summariesPromise]);
            setLearningPath(path);
            setRecommendations(recs);
            setSummaries(sums);
        } else {
            // If no weak topics, just get learning path and youtube links
            const youtubeLinksPromise = getYoutubeFallback({ goal: surveyData.goals, competency: surveyData.competency }).catch(e => {
                console.error("Failed to fetch youtube links:", e);
                return null;
            });
            const [path, ytLinks] = await Promise.all([learningPathPromise, youtubeLinksPromise]);
            setLearningPath(path);
            setYoutubeLinks(ytLinks);
        }

      }
      setIsLoading(false);
    };

    if (surveyData) {
      fetchData();
    } else {
      setIsLoading(false);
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
      
      {isLoading ? (
           <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
           </div>
      ) : (
        <>
            {learningPath && learningPath.path.length > 0 && (
                <div>
                    <h3 className="text-2xl font-bold mb-4 flex items-center gap-2"><GraduationCap /> Your Learning Path</h3>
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
                </div>
            )}

            <div>
                <h3 className="text-2xl font-bold mb-4">Recommended For You</h3>
                {assessmentResult?.weakTopics && assessmentResult.weakTopics.length > 0 ? (
                    <div className="space-y-6">
                        {recommendations && recommendations.recommendations.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Library /> From Your Library</CardTitle>
                                    <CardDescription>Targeted content from our library to help you improve on your weak areas.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {recommendations.recommendations.map(rec => {
                                            const content = useAppContext().contentLibrary.find(c => c.id === rec.id);
                                            return content ? <ContentCard key={content.id} content={content} /> : null;
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                        {summaries && summaries.summaries.length > 0 && (
                            <Card>
                                <CardHeader>
                                <CardTitle className="flex items-center gap-2"><BookOpen /> Wikipedia Summaries</CardTitle>
                                <CardDescription>Key concepts from Wikipedia related to your weak topics.</CardDescription>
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
                        )}
                    </div>
                ) : (
                     <Card className="flex flex-col items-center justify-center p-8 text-center">
                        <CardTitle>No weak topics found!</CardTitle>
                        <CardDescription className="mt-2">Great job on your assessment. To get new recommendations, you can take it again.</CardDescription>
                        
                        {youtubeLinks && youtubeLinks.recommendations.length > 0 && (
                             <Card className="mt-6 w-full text-left">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg"><Youtube /> External Resources</CardTitle>
                                    <CardDescription>Here are some YouTube links to get you started on your goal.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    {youtubeLinks.recommendations.map((link, i) => (
                                        <Button asChild variant="link" className="p-0 h-auto" key={i}>
                                            <a href={link.url} target="_blank" rel="noopener noreferrer">{link.title}</a>
                                        </Button>
                                    ))}
                                </CardContent>
                            </Card>
                        )}

                         <Button asChild className="mt-4">
                            <Link href="/assessment">Take Assessment</Link>
                         </Button>
                    </Card>
                )}
            </div>
        </>
      )}
    </div>
  );
}

    