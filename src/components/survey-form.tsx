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
  Loader2,
  ListTodo,
  Briefcase,
  PlusCircle,
  FileText,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '@/lib/hooks';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { SurveyData } from '@/lib/types';
import { identifySkills } from '@/ai/flows/skill-identification-flow';
import { findExamSyllabus } from '@/ai/flows/find-exam-syllabus-flow';
import { Checkbox } from './ui/checkbox';
import { Slider } from './ui/slider';

const surveySchema = z.object({
  professionalStatus: z.enum(['Student', 'Working Professional', 'Freelancer', 'Other']),
  otherProfessionalStatus: z.string().optional(),
  goals: z.string().min(10, { message: 'Please describe your learning goal in more detail.' }),
  isPreparingForExam: z.enum(['yes', 'no']),
  examName: z.string().optional(),
  syllabusProficiency: z.record(z.number()).optional(),
  academicBackground: z.string().min(3, { message: 'Please enter your academic background.' }),
  timeAvailability: z.string().nonempty({ message: 'Please select your time availability.' }),
  motivation: z.string().min(10, { message: 'Please describe your motivation.' }),
  competency: z.enum(['Beginner', 'Intermediate', 'Expert']),
  skills: z.array(z.string()).optional(),
}).refine(data => {
    if (data.professionalStatus === 'Other') {
        return !!data.otherProfessionalStatus && data.otherProfessionalStatus.length > 0;
    }
    return true;
}, {
    message: "Please specify your status",
    path: ['otherProfessionalStatus'],
}).refine(data => {
    if (data.isPreparingForExam === 'yes') {
        return !!data.examName && data.examName.length > 2;
    }
    return true;
}, {
    message: "Please enter the name of the exam",
    path: ['examName']
});


type SurveyFormValues = z.infer<typeof surveySchema>;

const steps = [
  { id: 'step1', title: 'Your Role', icon: <Briefcase /> },
  { id: 'step2', title: 'Your Goal', icon: <Target /> },
  { id: 'step3', title: 'Exam Preparation', icon: <FileText /> },
  { id: 'step4', title: 'Rate Your Skills', icon: <ListTodo /> },
  { id: 'step5', title: 'Your Background', icon: <Book /> },
  { id: 'step6', title: 'Motivation', icon: <Sparkles /> },
  { id: 'step7', title: 'Commitment', icon: <Clock /> },
  { id: 'step8', title: 'Skill Level', icon: <GraduationCap /> },
];

export function SurveyForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isFetching, setIsFetching] = useState(false);
  const [identifiedSkills, setIdentifiedSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState("");
  const { saveSurveyData } = useAppContext();
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<SurveyFormValues>({
    resolver: zodResolver(surveySchema),
    defaultValues: {
      skills: [],
      syllabusProficiency: {},
    },
  });

  const professionalStatus = watch('professionalStatus');
  const selectedSkills = watch('skills') || [];
  const isPreparingForExam = watch('isPreparingForExam');
  const syllabusProficiency = watch('syllabusProficiency') || {};

  const handleAddCustomSkill = () => {
    if (customSkill.trim() && !identifiedSkills.includes(customSkill.trim()) && !selectedSkills.includes(customSkill.trim())) {
      const newSkill = customSkill.trim();
      setIdentifiedSkills(prev => [...prev, newSkill]);
      const currentSkills = getValues('skills') || [];
      setValue('skills', [...currentSkills, newSkill], { shouldValidate: true });
      setCustomSkill("");
    }
  };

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
    const fieldsPerStep: (keyof SurveyFormValues)[][] = [
      ['professionalStatus', 'otherProfessionalStatus'],
      ['goals'],
      ['isPreparingForExam', 'examName'],
      ['skills', 'syllabusProficiency'],
      ['academicBackground'],
      ['motivation'],
      ['timeAvailability'],
      ['competency'],
    ];

    // Adjust step indices if not preparing for exam
    const isExamPath = getValues('isPreparingForExam') === 'yes';
    let stepIndex = currentStep;
    if (!isExamPath && stepIndex >= 3) { // After exam question
       // Map non-exam path steps to their fields
       const nonExamStepMap: (keyof SurveyFormValues)[][] = [
           [], // skills
           ['academicBackground'],
           ['motivation'],
           ['timeAvailability'],
           ['competency'],
       ]
       stepIndex = currentStep - 1; // a step is skipped
       const fields = nonExamStepMap[stepIndex];
       const isValid = await trigger(fields);
       if (isValid) {
            if (currentStep < steps.length - 1) {
                 setCurrentStep((prev) => prev + 1);
            }
       }
       return;
    }

    const fields = fieldsPerStep[currentStep];
    const isValid = await trigger(fields);

    if (isValid) {
      if (currentStep === 1) { // After 'Your Goal'
        setIsFetching(true);
        try {
          const goals = getValues('goals');
          const result = await identifySkills({ goal: goals });
          setIdentifiedSkills(result.skills);
        } catch (error) {
          console.error("Failed to fetch skills", error);
          toast({
            variant: 'destructive',
            title: 'Could not fetch skills',
            description: 'There was an error identifying skills. Please add them manually.'
          });
          setIdentifiedSkills([]);
        } finally {
          setIsFetching(false);
        }
      }

      if (currentStep === 2 && getValues('isPreparingForExam') === 'yes') { // After 'Exam Prep'
        setIsFetching(true);
        try {
          const examName = getValues('examName');
          if (examName) {
            const result = await findExamSyllabus({ examName });
            setIdentifiedSkills(result.topics);
            const initialProficiency: Record<string, number> = {};
            result.topics.forEach(topic => {
                initialProficiency[topic] = 3;
            });
            setValue('syllabusProficiency', initialProficiency);
          }
        } catch (error) {
          console.error("Failed to fetch syllabus", error);
          toast({
            variant: 'destructive',
            title: 'Could not fetch syllabus',
            description: 'There was an error finding the syllabus. Please add skills manually.'
          });
          setIdentifiedSkills([]);
        } finally {
          setIsFetching(false);
        }
      }

      if (currentStep < steps.length - 1) {
        let nextStepIndex = currentStep + 1;
        // Skip skill rating step if not preparing for an exam
        if (currentStep === 2 && getValues('isPreparingForExam') === 'no') {
            nextStepIndex = 4; // Skip to "Your Background"
        }
        setCurrentStep(nextStepIndex);
      }
    }
  };

  const prevStep = () => {
    let prevStepIndex = currentStep - 1;
    if (currentStep === 4 && getValues('isPreparingForExam') === 'no') {
        prevStepIndex = 2; // Go back to exam question from background
    }
    setCurrentStep(prevStepIndex);
  }

  const progress = ((currentStep + 1) / (isPreparingForExam === 'no' ? steps.length - 1 : steps.length)) * 100;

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
                        onValueChange={(v) => setValue('professionalStatus', v as any, { shouldValidate: true })}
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
                 <div className="space-y-4">
                    <Label>Are you preparing for a specific exam?</Label>
                    <RadioGroup
                        onValueChange={(v) => setValue('isPreparingForExam', v as any, { shouldValidate: true })}
                        defaultValue={isPreparingForExam}
                        className="flex gap-4"
                    >
                        <Label htmlFor="exam-yes" className="cursor-pointer rounded-md border p-4 text-center hover:bg-accent/50 [&:has([data-state=checked])]:border-primary flex-1">
                            <RadioGroupItem value="yes" id="exam-yes" className="sr-only" />
                            Yes
                        </Label>
                         <Label htmlFor="exam-no" className="cursor-pointer rounded-md border p-4 text-center hover:bg-accent/50 [&:has([data-state=checked])]:border-primary flex-1">
                            <RadioGroupItem value="no" id="exam-no" className="sr-only" />
                            No
                        </Label>
                    </RadioGroup>
                    {errors.isPreparingForExam && <p className="text-sm text-destructive">{errors.isPreparingForExam.message}</p>}

                    {isPreparingForExam === 'yes' && (
                        <div className="space-y-2 pt-4">
                            <Label htmlFor="examName">Name of the Exam</Label>
                            <Input id="examName" {...register('examName')} placeholder="e.g., CompTIA A+ Core 1" />
                             {errors.examName && <p className="text-sm text-destructive">{errors.examName.message}</p>}
                        </div>
                    )}
                 </div>
              )}

              {currentStep === 3 && (
                isFetching ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="mt-4 text-muted-foreground">
                        {isPreparingForExam === 'yes' ? 'Finding syllabus...' : 'Identifying skills...'}
                    </p>
                  </div>
                ) : (
                  isPreparingForExam === 'yes' ? (
                     <div className="space-y-6">
                        <CardDescription>We found the following topics for your exam. Rate your confidence level in each.</CardDescription>
                        {identifiedSkills.map(skill => (
                            <div key={skill} className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <Label>{skill}</Label>
                                    <span className="text-sm font-medium text-primary">
                                        {['', 'Novice', 'Beginner', 'Intermediate', 'Advanced', 'Expert'][syllabusProficiency[skill] || 0]}
                                    </span>
                                </div>
                                <Slider
                                    min={1}
                                    max={5}
                                    step={1}
                                    value={[syllabusProficiency[skill] || 3]}
                                    onValueChange={(value) => {
                                        const newProficiency = { ...syllabusProficiency, [skill]: value[0] };
                                        setValue('syllabusProficiency', newProficiency);
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                  ) : (
                     <div className="space-y-4">
                        <div>
                            <Label>Select the skills most relevant to you</Label>
                            <CardDescription>We've identified these skills based on your goal. Choose the ones you want to focus on, or add your own.</CardDescription>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-4">
                        {identifiedSkills.map((skill) => (
                            <div key={skill} className="flex items-center space-x-2">
                            <Checkbox
                                id={skill}
                                value={skill}
                                checked={selectedSkills.includes(skill)}
                                onCheckedChange={(checked) => {
                                const newSkills = checked
                                    ? [...selectedSkills, skill]
                                    : selectedSkills.filter((s) => s !== skill);
                                setValue('skills', newSkills, { shouldValidate: true });
                                }}
                            />
                            <Label htmlFor={skill} className="font-normal">{skill}</Label>
                            </div>
                        ))}
                        </div>
                        <div className="flex items-center space-x-2 pt-4">
                            <Input 
                                placeholder="Other skill..."
                                value={customSkill}
                                onChange={(e) => setCustomSkill(e.target.value)}
                            />
                            <Button type="button" variant="outline" size="icon" onClick={handleAddCustomSkill}>
                                <PlusCircle className="h-4 w-4" />
                            </Button>
                        </div>
                        {errors.skills && (
                        <p className="text-sm text-destructive">{errors.skills.message}</p>
                        )}
                    </div>
                  )
                )
              )}

              {currentStep === 4 && (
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
              
              {currentStep === 5 && (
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
              
              {currentStep === 6 && (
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

              {currentStep === 7 && (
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
            disabled={currentStep === 0 || isFetching}
          >
            <ChevronLeft className="mr-2 h-4 w-4" /> Previous
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button type="button" onClick={nextStep} disabled={isFetching}>
              {isFetching && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
