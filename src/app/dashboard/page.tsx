'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useAppContext } from '@/lib/hooks';
import { ContentCard } from '@/components/content-card';
import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

const competencyData = [
  { skill: 'React Basics', level: 60, fill: "var(--color-react)" },
  { skill: 'State Mgmt', level: 45, fill: "var(--color-state)" },
  { skill: 'Styling', level: 75, fill: "var(--color-styling)" },
  { skill: 'SEO', level: 20, fill: "var(--color-seo)" },
  { skill: 'Marketing', level: 35, fill: "var(--color-marketing)" },
];

const chartConfig = {
  level: {
    label: "Competency Level",
  },
  react: {
    label: "React",
    color: "hsl(var(--chart-1))",
  },
  state: {
    label: "State",
    color: "hsl(var(--chart-2))",
  },
  styling: {
    label: "Styling",
    color: "hsl(var(--chart-3))",
  },
  seo: {
    label: "SEO",
    color: "hsl(var(--chart-4))",
  },
  marketing: {
    label: "Marketing",
    color: "hsl(var(--chart-5))",
  },
}

export default function DashboardPage() {
  const { user, onboardingData, contentLibrary, recommendedContent, setRecommendedContent, completedContent } = useAppContext();
  
  useEffect(() => {
    // If there's no AI recommendations, populate with some from the library
    if (recommendedContent.length === 0 && contentLibrary.length > 0) {
      const defaultRecommendations = contentLibrary.slice(0, 3).map(c => c.title);
      setRecommendedContent(defaultRecommendations);
    }
  }, [recommendedContent, contentLibrary, setRecommendedContent]);
  
  const recommendedCourses = contentLibrary.filter(course => recommendedContent.includes(course.title));
  const completionPercentage = contentLibrary.length > 0 ? (completedContent.length / contentLibrary.length) * 100 : 0;

  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Welcome back, {user?.name}!</h2>
        <p className="text-muted-foreground">Here is your personalized learning dashboard.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Overall Progress</CardTitle>
            <CardDescription>You've completed {completedContent.length} of {contentLibrary.length} modules.</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={completionPercentage} className="h-4" />
            <p className="mt-2 text-right text-sm font-medium">{Math.round(completionPercentage)}%</p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Competency Map</CardTitle>
            <CardDescription>Your estimated skill levels based on completed modules.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-40 w-full">
              <BarChart data={competencyData} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid horizontal={false} />
                <YAxis dataKey="skill" type="category" tickLine={false} axisLine={false} tickMargin={10} width={80}/>
                <XAxis dataKey="level" type="number" hide />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="line" />}
                />
                <Bar dataKey="level" radius={5} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold">Next Recommended Steps</h3>
          <Button variant="link" asChild>
            <Link href="#">See all <ArrowRight className="ml-2 h-4 w-4"/></Link>
          </Button>
        </div>
        
        {recommendedCourses.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {recommendedCourses.map((content) => (
                    <ContentCard key={content.id} content={content} />
                ))}
            </div>
        ) : (
            <Card className="flex flex-col items-center justify-center p-8 text-center">
                 <CardTitle>No recommendations yet!</CardTitle>
                 <CardDescription className="mt-2">Complete your onboarding survey to get personalized content.</CardDescription>
                 <Button asChild className="mt-4">
                    <Link href="/onboarding">Start Onboarding</Link>
                 </Button>
            </Card>
        )}
      </div>
    </div>
  );
}
