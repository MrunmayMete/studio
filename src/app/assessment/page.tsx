
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/lib/hooks';
import type { AssessmentResult } from '@/lib/types';
import { Loader2, Target } from 'lucide-react';
import {
  generateAssessment,
  type GenerateAssessmentOutput,
} from '@/ai/flows/generate-assessment-flow';
import { useToast } from '@/hooks/use-toast';

type GeneratedQuestion = GenerateAssessmentOutput['questions'][0] & { id: string };

export default function AssessmentPage() {
  const router = useRouter();
  const { user, surveyData, saveAssessmentResult } = useAppContext();
  const { toast } = useToast();

  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    // Redirect if user is not logged in
    if (!user) {
      router.push('/login');
      return;
    }

    if (!surveyData?.goals) {
      toast({
        variant: 'destructive',
        title: 'Survey data not found!',
        description: 'Please complete the survey before the assessment.',
      });
      router.push('/survey');
      return;
    }

    const fetchAssessment = async () => {
      try {
        const result = await generateAssessment({ goal: surveyData.goals });
        if (result.questions) {
          setQuestions(result.questions.map((q, i) => ({ ...q, id: `q${i}` })));
        }
      } catch (error) {
        console.error('Failed to generate assessment:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to generate assessment',
          description: 'Please try again later.',
        });
        router.push('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssessment();
  }, [user, surveyData, router, toast]);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = () => {
    let correctAnswers = 0;
    const incorrectTopics: string[] = [];
    questions.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) {
        correctAnswers++;
      } else {
        // The question text itself can serve as the "weak topic"
        incorrectTopics.push(q.question);
      }
    });
    const finalScore = (correctAnswers / questions.length) * 100;
    setScore(finalScore);

    const result: AssessmentResult = {
      score: finalScore,
      inferredCompetence:
        finalScore > 70 ? 'Expert' : finalScore > 40 ? 'Intermediate' : 'Beginner',
      weakTopics: incorrectTopics,
    };
    saveAssessmentResult(result);
    setSubmitted(true);
  };

  // Render nothing or a loader while redirecting or loading initial data
  if (!user || !surveyData) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
             <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-fit rounded-full bg-primary/10 p-3 text-primary">
            <Target className="h-8 w-8" />
          </div>
          <CardTitle className="mt-4 text-2xl">Diagnostic Assessment</CardTitle>
          <CardDescription>
            Let's find out your current skill level for{' '}
            <span className="font-semibold text-primary">
              {surveyData?.goals}
            </span>
            .
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center space-y-4 p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground">
                Generating your personalized assessment...
              </p>
            </div>
          ) : !submitted ? (
            <div className="space-y-8">
              {questions.map((q, index) => (
                <div key={q.id} className="space-y-3">
                  <p className="font-medium">
                    {index + 1}. {q.question}
                  </p>
                  <RadioGroup
                    onValueChange={(value) => handleAnswerChange(q.id, value)}
                  >
                    {q.options.map((option) => (
                      <div
                        key={option}
                        className="flex items-center space-x-2"
                      >
                        <RadioGroupItem
                          value={option}
                          id={`${q.id}-${option}`}
                        />
                        <Label htmlFor={`${q.id}-${option}`}>{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center">
              <h3 className="text-xl font-bold">Assessment Complete!</h3>
              <p className="my-4 text-4xl font-bold text-primary">
                {score.toFixed(0)}%
              </p>
              <p className="text-muted-foreground">
                We've used this to tailor your learning plan.
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter>
          {!submitted ? (
            <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={
                isLoading || Object.keys(answers).length !== questions.length
              }
            >
              Submit Assessment
            </Button>
          ) : (
            <Button
              className="w-full"
              onClick={() => router.push('/dashboard')}
            >
              Go to Your Dashboard
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
