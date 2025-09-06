
'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAppContext } from '@/lib/hooks';
import { ContentCard } from '@/components/content-card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, BadgeCheck, Clock, Loader2, Star, Youtube } from 'lucide-react';
import { DUMMY_CONTENT_LIBRARY } from '@/lib/dummy-data';
import { useEffect, useState } from 'react';
import type { Content } from '@/lib/types';
import { getTargetedRecommendations } from '@/ai/flows/targeted-recommendations-flow';
import { getYoutubeFallback, type YoutubeFallbackOutput } from '@/ai/flows/youtube-fallback-flow';

export default function DashboardPage() {
  const { user, surveyData, assessmentResult } = useAppContext();
  const [recommendedContent, setRecommendedContent] = useState<Content[]>([]);
  const [youtubeFallback, setYoutubeFallback] = useState<YoutubeFallbackOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      setIsLoading(true);
      setYoutubeFallback(null);
      setRecommendedContent([]);

      if (assessmentResult?.weakTopics && assessmentResult.weakTopics.length > 0 && surveyData) {
        try {
          const result = await getTargetedRecommendations({ 
            weakTopics: assessmentResult.weakTopics,
            surveyData: surveyData,
          });
          
          if (result.recommendations && result.recommendations.length > 0) {
            const recommendedIds = result.recommendations.map(r => r.id);
            const content = DUMMY_CONTENT_LIBRARY.filter(c => recommendedIds.includes(c.id));
            setRecommendedContent(content);
          } else {
             // No content found, get YouTube fallbacks
            const fallbackResult = await getYoutubeFallback({
              goal: surveyData.goals,
              competency: assessmentResult.inferredCompetence
            });
            setYoutubeFallback(fallbackResult);
          }
        } catch (error) {
          console.error("Failed to fetch recommendations:", error);
          const competence = assessmentResult?.inferredCompetence || surveyData?.competency || 'Beginner';
          setRecommendedContent(DUMMY_CONTENT_LIBRARY.filter(content => content.level === competence).slice(0, 3));
        }
      } else {
        // Fallback for users without assessment results or weak topics
        const competence = surveyData?.competency || 'Beginner';
        setRecommendedContent(DUMMY_CONTENT_LIBRARY.filter(content => content.level === competence).slice(0, 3));
      }
      setIsLoading(false);
    };

    if (surveyData) {
        fetchRecommendations();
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

      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold">Recommended For You</h3>
          <Button variant="link" asChild>
            <Link href="#">See all <ArrowRight className="ml-2 h-4 w-4"/></Link>
          </Button>
        </div>
        
        {isLoading ? (
           <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
           </div>
        ) : recommendedContent.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {recommendedContent.map((content) => (
                    <ContentCard key={content.id} content={content} />
                ))}
            </div>
        ) : youtubeFallback ? (
            <Card>
                <CardHeader>
                    <CardTitle>We couldn't find matching content</CardTitle>
                    <CardDescription>But don't worry! Here are some YouTube resources to get you started on your goal: <span className="font-semibold text-primary">{surveyData?.goals}</span></CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {youtubeFallback.recommendations.map(rec => (
                        <Button asChild key={rec.url} variant="outline" className="w-full justify-start gap-4">
                            <a href={rec.url} target="_blank" rel="noopener noreferrer">
                                <Youtube className="h-6 w-6 text-red-600" />
                                {rec.title}
                            </a>
                        </Button>
                    ))}
                </CardContent>
            </Card>
        ) : (
            <Card className="flex flex-col items-center justify-center p-8 text-center">
                 <CardTitle>No recommendations yet!</CardTitle>
                 <CardDescription className="mt-2">Complete your survey and assessment to get personalized content.</CardDescription>
                 <Button asChild className="mt-4">
                    <Link href="/survey">Start Survey</Link>
                 </Button>
            </Card>
        )}
      </div>
    </div>
  );
}
