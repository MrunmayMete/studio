'use client';

import { useEffect, useState } from 'react';
import {
  generateDynamicRecommendations,
  type GenerateDynamicRecommendationsOutput,
} from '@/ai/flows/generate-dynamic-recommendations-flow';
import { useAppContext } from '@/lib/hooks';
import { Loader2, Video, FileText } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

type Recommendation =
  GenerateDynamicRecommendationsOutput['videos'][0];

const RecommendationCard = ({ item }: { item: Recommendation }) => (
  <Card className="flex flex-col">
    <CardHeader>
      <CardTitle className="text-lg">{item.title}</CardTitle>
      <CardDescription>{item.description}</CardDescription>
    </CardHeader>
    <CardContent className="flex-grow">
      <Button asChild variant="outline" className="w-full">
        <a href={item.url} target="_blank" rel="noopener noreferrer">
          Go to Resource
        </a>
      </Button>
    </CardContent>
  </Card>
);

export default function MyLearningPage() {
  const { surveyData, user } = useAppContext();
  const [recommendations, setRecommendations] =
    useState<GenerateDynamicRecommendationsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (surveyData?.goals) {
        setIsLoading(true);
        try {
          const result = await generateDynamicRecommendations({
            goal: surveyData.goals,
          });
          setRecommendations(result);
        } catch (error) {
          console.error('Failed to fetch dynamic recommendations:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
  }, [surveyData?.goals]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">
          Generating your personalized learning materials...
        </p>
      </div>
    );
  }

  if (!surveyData?.goals) {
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

  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          My Learning for: {surveyData.goals}
        </h2>
        <p className="text-muted-foreground">
          AI-generated recommendations to help you achieve your goal.
        </p>
      </div>

      {recommendations ? (
        <div className="space-y-8">
          <section>
            <h3 className="mb-4 flex items-center gap-2 text-2xl font-bold">
              <Video className="h-6 w-6 text-primary" />
              Video Recommendations
            </h3>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommendations.videos.map((item) => (
                <RecommendationCard key={item.url} item={item} />
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-4 flex items-center gap-2 text-2xl font-bold">
              <FileText className="h-6 w-6 text-primary" />
              Article Recommendations
            </h3>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommendations.articles.map((item) => (
                <RecommendationCard key={item.url} item={item} />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <Card className="flex flex-col items-center justify-center p-8 text-center">
          <CardTitle>Could not generate recommendations.</CardTitle>
          <CardDescription className="mt-2">
            There was an issue generating content for your goal. Please try
            refreshing the page.
          </CardDescription>
        </Card>
      )}
    </div>
  );
}
