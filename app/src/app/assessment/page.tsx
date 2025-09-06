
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
import { Loader2, Target, Check, X } from 'lucide-react';
import {
  generateAssessment,
  type GenerateAssessmentOutput,
} from '@/ai/flows/generate-assessment-flow';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

type GeneratedQuestion = GenerateAssessmentOutput['questions'][0] & { id: string };

export default function AssessmentPage() {
  const router = useRouter();
  const { user, surveyData, saveAssessmentResult } = useAppContext();
  const { toast } = useToast();

  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [score, setScore] = useState(0);
  const [showQuote, setShowQuote] = useState(true);

  useEffect(() => {
    const quoteTimer = setTimeout(() => setShowQuote(false), 3500);
    return () => clearTimeout(quoteTimer);
  }, []);

  useEffect(() => {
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
        router.push('/dashboard/my-learning');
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
    if (questions.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No questions loaded',
        description: 'Cannot submit an empty assessment.',
      });
      return;
    }
    let correctAnswers = 0;
    const incorrectTopics: string[] = [];
    questions.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) {
        correctAnswers++;
      } else {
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

  const handleReviewAnswers = () => {
    setShowAnswers(true);
  };
  
  const handleProceed = () => {
      router.push('/dashboard/my-learning');
  }

  if (!user || !surveyData) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
             <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center space-y-4 p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">
            Generating your personalized assessment...
          </p>
        </div>
      );
    }
    if (submitted && !showAnswers) {
      return (
        <div className="text-center">
          <h3 className="text-xl font-bold">Great job on completing the assessment!</h3>
          <p className="my-4 text-4xl font-bold text-primary">
            {score.toFixed(0)}%
          </p>
          <p className="text-muted-foreground">
            We've used this to tailor your learning plan.
          </p>
        </div>
      );
    }
    if (showAnswers) {
        return (
            <div className="space-y-8">
              {questions.map((q, index) => (
                <div key={q.id} className="space-y-3">
                  <p className="font-medium">
                    {index + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((option) => {
                        const isCorrect = option === q.correctAnswer;
                        const isUserAnswer = answers[q.id] === option;
                        const isIncorrectAndUserAnswer = !isCorrect && isUserAnswer;
                        
                        return (
                            <div
                            key={option}
                            className={cn("flex items-center space-x-3 rounded-md border p-3", 
                                isCorrect && "border-green-500 bg-green-500/10",
                                isIncorrectAndUserAnswer && "border-red-500 bg-red-500/10"
                            )}
                          >
                            {isCorrect ? <Check className="h-4 w-4 text-green-500" /> : isIncorrectAndUserAnswer ? <X className="h-4 w-4 text-red-500" /> : <div className="h-4 w-4" /> }
                            <Label htmlFor={`${q.id}-${option}`}>{option}</Label>
                          </div>
                        )
                    })}
                  </div>
                </div>
              ))}
            </div>
          );
    }
    return (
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
    );
  };
  
  const renderFooter = () => {
      if (submitted && !showAnswers) {
          return (
            <div className="w-full flex flex-col sm:flex-row gap-2">
                <Button className="w-full" onClick={handleProceed}>Go to Your Dashboard</Button>
                <Button variant="outline" className="w-full" onClick={handleReviewAnswers}>Review Answers</Button>
            </div>
          )
      }
      if (showAnswers) {
          return (
            <div className="w-full flex flex-col sm:flex-row gap-2">
                <Button className="w-full" onClick={handleProceed}>Go to Your Dashboard</Button>
                <Button variant="outline" className="w-full" onClick={() => setShowAnswers(false)}>Back to Results</Button>
            </div>
          )
      }
      return (
          <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={isLoading || Object.keys(answers).length !== questions.length}
          >
              Submit Assessment
          </Button>
      )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 relative overflow-hidden">
      <AnimatePresence>
        {showQuote && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.5 }}
            className="absolute top-8 left-1/2 -translate-x-1/2 bg-primary/10 border border-primary/20 p-4 rounded-lg shadow-lg z-10"
          >
            <p className="text-center font-medium text-primary">
              &quot;The journey of a thousand miles begins with a single step.&quot;
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-fit rounded-full bg-primary/10 p-3 text-primary">
            <Target className="h-8 w-8" />
          </div>
          <CardTitle className="mt-4 text-2xl">Diagnostic Assessment</CardTitle>
          <CardDescription>
            {submitted && !showAnswers ? "Here are your results!" :
             showAnswers ? "Review your answers below. Correct answers are highlighted in green." : 
             `Let's find out your current skill level for ${surveyData?.goals}.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
            {renderContent()}
        </CardContent>
        <CardFooter>
            {renderFooter()}
        </CardFooter>
      </Card>
    </div>
  );
}
