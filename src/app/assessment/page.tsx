
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/lib/hooks';
import { DUMMY_ASSESSMENT_QUESTIONS } from '@/lib/dummy-data';
import type { AssessmentResult } from '@/lib/types';
import { Target } from 'lucide-react';

export default function AssessmentPage() {
  const router = useRouter();
  const { user, saveAssessmentResult } = useAppContext();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = () => {
    let correctAnswers = 0;
    DUMMY_ASSESSMENT_QUESTIONS.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        correctAnswers++;
      }
    });
    const finalScore = (correctAnswers / DUMMY_ASSESSMENT_QUESTIONS.length) * 100;
    setScore(finalScore);

    const result: AssessmentResult = {
        score: finalScore,
        inferredCompetence: finalScore > 70 ? 'Expert' : finalScore > 40 ? 'Intermediate' : 'Beginner',
    };
    saveAssessmentResult(result);
    setSubmitted(true);
  };

  if (!user) {
    return <p>Please log in to take the assessment.</p>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 text-primary p-3 rounded-full w-fit">
                <Target className="h-8 w-8" />
            </div>
            <CardTitle className="mt-4 text-2xl">Diagnostic Assessment</CardTitle>
            <CardDescription>Let's find out your current skill level.</CardDescription>
        </CardHeader>
        <CardContent>
          {!submitted ? (
            <div className="space-y-8">
              {DUMMY_ASSESSMENT_QUESTIONS.map((q, index) => (
                <div key={q.id} className="space-y-3">
                  <p className="font-medium">{index + 1}. {q.question}</p>
                  <RadioGroup onValueChange={(value) => handleAnswerChange(q.id, value)}>
                    {q.options.map(option => (
                      <div key={option} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`${q.id}-${option}`} />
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
              <p className="text-4xl font-bold my-4 text-primary">{score.toFixed(0)}%</p>
              <p className="text-muted-foreground">We've used this to tailor your learning plan.</p>
            </div>
          )}
        </CardContent>
        <CardFooter>
          {!submitted ? (
            <Button className="w-full" onClick={handleSubmit} disabled={Object.keys(answers).length !== DUMMY_ASSESSMENT_QUESTIONS.length}>
              Submit Assessment
            </Button>
          ) : (
            <Button className="w-full" onClick={() => router.push('/dashboard')}>
              Go to Your Dashboard
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
