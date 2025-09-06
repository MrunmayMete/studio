
'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Book,
  ChevronLeft,
  Clock,
  GraduationCap,
  Sparkles,
  Target,
  Briefcase,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '@/lib/hooks';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { SurveyData } from '@/lib/types';

const surveySchema = z.object({
  professionalStatus: z.enum(['Student', 'Working Professional', 'Freelancer', 'Other']),
  otherProfessionalStatus: z.string().optional(),
  goals: z.string().min(10, { message: 'Please describe your learning goal in more detail.' }),
  academicBackground: z.string().min(3, { message: 'Please enter your academic background.' }),
  timeAvailability: z.string().nonempty({ message: 'Please select your time availability.' }),
  motivation: z.string().min(10, { message: 'Please describe your motivation.' }),
  competency: z.enum(['Beginner', 'Intermediate', 'Expert']),
}).refine(data => {
    if (data.professionalStatus === 'Other') {
        return !!data.otherProfessionalStatus && data.otherProfessionalStatus.length > 0;
    }
    return true;
}, {
    message: "Please specify your status",
    path: ['otherProfessionalStatus'],
});


type SurveyFormValues = z.infer<typeof surveySchema>;

const steps = [
  { id: 'step1', title: 'Your Role', icon: <Briefcase /> },
  { id: 'step2', title: 'Your Goal', icon: <Target /> },
  { id: 'step3', title: 'Your Background', icon: <Book /> },
  { id: 'step4', title: 'Motivation', icon: <Sparkles /> },
  { id: 'step5', 'title': 'Commitment', icon: <Clock /> },
  { id: 'step6', title: 'Skill Level', icon: <GraduationCap /> },
];

export function SurveyForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const { saveSurveyData } = useAppContext();
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SurveyFormValues>({
    resolver: zodResolver(surveySchema),
  });

  const professionalStatus = watch('professionalStatus');
  
  const processSubmit: SubmitHandler<SurveyFormValues> = (data) => {
    const finalData: SurveyData = {
        ...data,
        otherProfessionalStatus: data.professionalStatus === 'Other' ? data.otherProfessionalStatus : undefined,
    }
    saveSurveyData(finalData);
    toast({
      title: 'Survey Complete!',
      description: 'Next, a quick assessment to finalize your plan.',
    });
    router.push('/assessment');
  };

  const nextStep = async () => {
    const allFields: (keyof SurveyFormValues)[][] = [
        ['professionalStatus', 'otherProfessionalStatus'], // 0
        ['goals'], // 1
        ['academicBackground'], // 2
        ['motivation'], // 3
        ['timeAvailability'], // 4
        ['competency'], // 5
    ];
    
    const fieldsToValidate = allFields[currentStep];
    const isValid = await trigger(fieldsToValidate);

    if (isValid) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  }

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <Card className="w-full max-w-2xl shadow-2xl">
      <CardHeader>
        <Progress value={progress} className="mb-4" />
        <div className="flex items-center space-x-4">
          <div className="rounded-full bg-primary/10 p-3 text-primary">
            {steps[currentStep].icon}
          </div>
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
                    <Label>Which of the following best describes you?</Label>
                     <RadioGroup
                        onValueChange={(v) => {
                           const status = v as any;
                           setValue('professionalStatus', status, { shouldValidate: true });
                           if (status !== 'Other') {
                               setValue('otherProfessionalStatus', undefined);
                           }
                        }}
                        defaultValue={watch('professionalStatus')}
                        className="grid grid-cols-2 gap-4"
                     >
                        {(['Student', 'Working Professional', 'Freelancer', 'Other'] as const).map(status => (
                            <Label key={status}
                                htmlFor={status}
                                className="cursor-pointer rounded-md border p-4 text-center hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"
                            >
                                <RadioGroupItem value={status} id={status} className="sr-only" />
                                {status === 'Student' ? 'Student (UG/PG)' : status}
                            </Label>
                        ))}
                     </RadioGroup>
                     {errors.professionalStatus && (
                        <p className="text-sm text-destructive">{errors.professionalStatus.message}</p>
                     )}

                     {professionalStatus === 'Other' && (
                        <div className="space-y-2 pt-4">
                            <Label htmlFor="otherProfessionalStatus">Please specify</Label>
                            <Input 
                                id="otherProfessionalStatus"
                                {...register('otherProfessionalStatus')}
                                placeholder="e.g., Researcher, Homemaker"
                            />
                            {errors.otherProfessionalStatus && (
                                <p className="text-sm text-destructive">{errors.otherProfessionalStatus.message}</p>
                            )}
                        </div>
                     )}
                </div>
              )}
                
              {currentStep === 1 && (
                <div className="space-y-2">
                  <Label htmlFor="goals">What is your primary learning goal?</Label>
                  <Textarea
                    id="goals"
                    placeholder="e.g., Become a proficient web developer, Master digital marketing..."
                    {...register('goals')}
                    className="min-h-[100px]"
                  />
                  {errors.goals && (
                    <p className="text-sm text-destructive">{errors.goals.message}</p>
                  )}
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-2">
                  <Label htmlFor="academicBackground">Academic Background</Label>
                  <Input
                    id="academicBackground"
                    placeholder="e.g., B.S. in Computer Science"
                    {...register('academicBackground')}
                  />
                  {errors.academicBackground && (
                    <p className="text-sm text-destructive">{errors.academicBackground.message}</p>
                  )}
                </div>
              )}
              
              {currentStep === 3 && (
                <div className="space-y-2">
                  <Label htmlFor="motivation">What is your motivation to learn?</Label>
                  <Textarea
                    id="motivation"
                    placeholder="e.g., To get a promotion at my current job..."
                    {...register('motivation')}
                    className="min-h-[100px]"
                  />
                  {errors.motivation && (
                    <p className="text-sm text-destructive">{errors.motivation.message}</p>
                  )}
                </div>
              )}
              
              {currentStep === 4 && (
                <div className="space-y-2">
                  <Label>How much time can you commit per week?</Label>
                  <Select onValueChange={(v) => setValue('timeAvailability', v, { shouldValidate: true })} defaultValue={watch('timeAvailability')}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select time availability" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="< 2 hours">Less than 2 hours</SelectItem>
                      <SelectItem value="2-5 hours">2-5 hours</SelectItem>
                      <SelectItem value="5-10 hours">5-10 hours</SelectItem>
                      <SelectItem value="10+ hours">10+ hours</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.timeAvailability && (
                    <p className="text-sm text-destructive">{errors.timeAvailability.message}</p>
                  )}
                </div>
              )}

              {currentStep === 5 && (
                <div className="space-y-2">
                  <Label>Self-assessed Competency</Label>
                  <RadioGroup
                    onValueChange={(v) => setValue('competency', v as any, { shouldValidate: true })}
                    defaultValue={watch('competency')}
                    className="grid grid-cols-3 gap-4"
                  >
                    <Label
                      htmlFor="Beginner"
                      className="cursor-pointer rounded-md border p-4 text-center hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"
                    >
                      <RadioGroupItem value="Beginner" id="Beginner" className="sr-only" />
                      Beginner
                    </Label>
                    <Label
                      htmlFor="Intermediate"
                      className="cursor-pointer rounded-md border p-4 text-center hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"
                    >
                      <RadioGroupItem value="Intermediate" id="Intermediate" className="sr-only" />
                      Intermediate
                    </Label>
                    <Label
                      htmlFor="Expert"
                      className="cursor-pointer rounded-md border p-4 text-center hover:bg-accent/50 [&:has([data-state=checked])]:border-primary"
                    >
                      <RadioGroupItem value="Expert" id="Expert" className="sr-only" />
                      Expert
                    </Label>
                  </RadioGroup>
                  {errors.competency && (
                    <p className="text-sm text-destructive">{errors.competency.message}</p>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 0}
          >
            <ChevronLeft className="mr-2 h-4 w-4" /> Previous
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button type="button" onClick={nextStep}>
              Next
            </Button>
          ) : (
            <Button type="submit">Finish & Get Assessed</Button>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
