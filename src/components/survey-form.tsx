
'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Book, BrainCircuit, ChevronLeft, Clock, GraduationCap, PersonStanding, Sparkles, Target } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '@/lib/hooks';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { SurveyData } from '@/lib/types';

const surveySchema = z.object({
  domain: z.string().min(3, { message: 'Please enter a subject or domain.' }),
  academicBackground: z.string().min(3, { message: 'Please enter your academic background.' }),
  goals: z.enum(['exam', 'job', 'personal']),
  role: z.enum(['k12', 'highered', 'vocational', 'workforce']),
  timeAvailability: z.string().nonempty({ message: 'Please select your time availability.' }),
  motivation: z.string().min(10, { message: 'Please describe your motivation.' }),
  obstacles: z.string().min(10, { message: 'Please describe potential obstacles.' }),
  competency: z.enum(['Beginner', 'Intermediate', 'Expert']),
});

type SurveyFormValues = z.infer<typeof surveySchema>;

const steps = [
  { id: 'step1', title: 'Your Focus', icon: <Target /> },
  { id: 'step2', title: 'Your Background', icon: <Book /> },
  { id: 'step3', title: 'Your Context', icon: <PersonStanding /> },
  { id: 'step4', title: 'Motivation', icon: <Sparkles /> },
  { id: 'step5', title: 'Commitment', icon: <Clock /> },
  { id: 'step6', title: 'Skill Level', icon: <GraduationCap /> },
];

export function SurveyForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const { saveSurveyData } = useAppContext();
  const router = useRouter();
  const { toast } = useToast();

  const { register, handleSubmit, trigger, watch, setValue, formState: { errors } } = useForm<SurveyFormValues>({
    resolver: zodResolver(surveySchema),
  });

  const processSubmit: SubmitHandler<SurveyFormValues> = (data) => {
    saveSurveyData(data);
    toast({
      title: 'Survey Complete!',
      description: 'Next, a quick assessment to finalize your plan.',
    });
    router.push('/assessment');
  };

  const nextStep = async () => {
    const fieldsPerStep: (keyof SurveyFormValues)[][] = [
      ['domain', 'goals'],
      ['academicBackground'],
      ['role'],
      ['motivation', 'obstacles'],
      ['timeAvailability'],
      ['competency'],
    ];
    const fields = fieldsPerStep[currentStep];
    const isValid = await trigger(fields);
    
    if (isValid && currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => setCurrentStep(prev => prev - 1);
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <Card className="w-full max-w-2xl shadow-2xl">
      <CardHeader>
        <Progress value={progress} className="mb-4" />
        <div className="flex items-center space-x-4">
          <div className="bg-primary/10 text-primary p-3 rounded-full">{steps[currentStep].icon}</div>
          <div>
            <CardTitle className="text-2xl">{steps[currentStep].title}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <form onSubmit={handleSubmit(processSubmit)}>
        <CardContent className="min-h-[300px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              {currentStep === 0 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="domain">Subject/Domain of Interest</Label>
                    <Input id="domain" placeholder="e.g., Electrical Engineering" {...register('domain')} />
                    {errors.domain && <p className="text-sm text-destructive">{errors.domain.message}</p>}
                  </div>
                   <div className="space-y-2">
                    <Label>Primary Goal</Label>
                    <RadioGroup onValueChange={(v) => setValue('goals', v as any)} className="flex gap-4">
                        <Label htmlFor="exam" className="flex items-center gap-2 border rounded-md p-3 w-full hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"><RadioGroupItem value="exam" id="exam"/> Job Prep</Label>
                        <Label htmlFor="job" className="flex items-center gap-2 border rounded-md p-3 w-full hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"><RadioGroupItem value="job" id="job"/> Exam</Label>
                        <Label htmlFor="personal" className="flex items-center gap-2 border rounded-md p-3 w-full hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"><RadioGroupItem value="personal" id="personal"/> Personal</Label>
                    </RadioGroup>
                    {errors.goals && <p className="text-sm text-destructive">{errors.goals.message}</p>}
                  </div>
                </div>
              )}
              {currentStep === 1 && (
                <div className="space-y-2">
                  <Label htmlFor="academicBackground">Academic Background</Label>
                  <Input id="academicBackground" placeholder="e.g., B.S. in Computer Science" {...register('academicBackground')} />
                  {errors.academicBackground && <p className="text-sm text-destructive">{errors.academicBackground.message}</p>}
                </div>
              )}
              {currentStep === 2 && (
                 <div className="space-y-2">
                    <Label>Which best describes you?</Label>
                    <Select onValueChange={(v) => setValue('role', v as any)}>
                        <SelectTrigger><SelectValue placeholder="Select your role..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="k12">K-12 Student</SelectItem>
                            <SelectItem value="highered">Higher Education Student</SelectItem>
                            <SelectItem value="vocational">Vocational Learner</SelectItem>
                            <SelectItem value="workforce">Workforce Professional</SelectItem>
                        </SelectContent>
                    </Select>
                    {errors.role && <p className="text-sm text-destructive">{errors.role.message}</p>}
                </div>
              )}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="motivation">What is your motivation to learn?</Label>
                    <Textarea id="motivation" placeholder="e.g., To get a promotion at my current job..." {...register('motivation')} />
                    {errors.motivation && <p className="text-sm text-destructive">{errors.motivation.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="obstacles">What are your potential obstacles?</Label>
                    <Textarea id="obstacles" placeholder="e.g., Finding enough time to study after work..." {...register('obstacles')} />
                    {errors.obstacles && <p className="text-sm text-destructive">{errors.obstacles.message}</p>}
                  </div>
                </div>
              )}
              {currentStep === 4 && (
                <div className="space-y-2">
                  <Label>How much time can you commit per week?</Label>
                  <Select onValueChange={(v) => setValue('timeAvailability', v)}>
                    <SelectTrigger><SelectValue placeholder="Select time availability" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="< 2 hours">Less than 2 hours</SelectItem>
                      <SelectItem value="2-5 hours">2-5 hours</SelectItem>
                      <SelectItem value="5-10 hours">5-10 hours</SelectItem>
                      <SelectItem value="10+ hours">10+ hours</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.timeAvailability && <p className="text-sm text-destructive">{errors.timeAvailability.message}</p>}
                </div>
              )}
               {currentStep === 5 && (
                <div className="space-y-2">
                  <Label>Self-assessed Competency</Label>
                  <RadioGroup onValueChange={(v) => setValue('competency', v as any)} className="grid grid-cols-3 gap-4">
                    <Label htmlFor="Beginner" className="p-4 border rounded-md text-center hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"><RadioGroupItem value="Beginner" id="Beginner" className="sr-only"/>Beginner</Label>
                    <Label htmlFor="Intermediate" className="p-4 border rounded-md text-center hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"><RadioGroupItem value="Intermediate" id="Intermediate" className="sr-only"/>Intermediate</Label>
                    <Label htmlFor="Expert" className="p-4 border rounded-md text-center hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"><RadioGroupItem value="Expert" id="Expert" className="sr-only"/>Expert</Label>
                  </RadioGroup>
                  {errors.competency && <p className="text-sm text-destructive">{errors.competency.message}</p>}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 0}>
            <ChevronLeft className="mr-2 h-4 w-4" /> Previous
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button type="button" onClick={nextStep}>
              Next
            </Button>
          ) : (
            <Button type="submit">
              Finish & Get Assessed
            </Button>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
