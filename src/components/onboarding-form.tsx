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
import { Book, BrainCircuit, ChevronLeft, Clock, GraduationCap, Loader2, Palette, Sparkles, Target, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '@/lib/hooks';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { personalizedContentRecommendations } from '@/ai/flows/personalized-content-recommendations';
import { identifySkills } from '@/ai/flows/skill-identification-flow';
import { Slider } from './ui/slider';
import type { OnboardingData } from '@/lib/types';


const onboardingSchema = z.object({
  academicBackground: z.string().min(3, { message: 'Please enter your academic background.' }),
  latestQualification: z.string().min(3, { message: 'Please enter your latest qualification.' }),
  vocationalDomain: z.string().min(3, { message: 'Please enter your vocational domain.' }),
  goals: z.string().min(10, { message: 'Please describe your goals in more detail.' }),
  motivation: z.string().min(10, { message: 'Please describe your motivation.' }),
  learningStyle: z.enum(['visual', 'auditory', 'kinesthetic'], { required_error: 'Please select a learning style.' }),
  timeAvailability: z.string().nonempty({ message: 'Please select your time availability.' }),
  skillLevels: z.record(z.number()).optional(),
});

type OnboardingFormValues = z.infer<typeof onboardingSchema>;

const steps = [
  { id: 'step1', title: 'Academic Background', description: "What's your educational history?", icon: <Book className="h-6 w-6" /> },
  { id: 'step2', title: 'Highest Qualification', description: 'What is your most recent qualification?', icon: <GraduationCap className="h-6 w-6" /> },
  { id: 'step3', title: 'Your Field', description: 'What is your vocational domain?', icon: <BrainCircuit className="h-6 w-6" /> },
  { id: 'step4', title: 'Your Goals', description: 'What do you want to achieve?', icon: <Target className="h-6 w-6" /> },
  { id: 'step5', title: 'Skill Assessment', description: 'Rate your proficiency in these key areas.', icon: <Star className="h-6 w-6" /> },
  { id: 'step6', title: 'Your Motivation', description: 'What drives you to learn?', icon: <Sparkles className="h-6 w-6" /> },
  { id: 'step7', title: 'Learning Style', description: 'How do you prefer to learn?', icon: <Palette className="h-6 w-6" /> },
  { id: 'step8', title: 'Availability', description: 'How much time can you commit?', icon: <Clock className="h-6 w-6" /> },
];

export function OnboardingForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingSkills, setIsFetchingSkills] = useState(false);
  const [identifiedSkills, setIdentifiedSkills] = useState<string[]>([]);
  const { saveOnboardingData, setRecommendedContent, contentLibrary } = useAppContext();
  const router = useRouter();
  const { toast } = useToast();

  const { register, handleSubmit, trigger, watch, setValue, getValues, formState: { errors } } = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      skillLevels: {},
    }
  });

  const processSubmit: SubmitHandler<OnboardingFormValues> = async (data) => {
    setIsSubmitting(true);
    try {
      const onboardingToSave: OnboardingData = data;
      await saveOnboardingData(onboardingToSave);
      
      const contentLibraryDescription = contentLibrary.map(c => `${c.title}: ${c.description}`).join('\n');
      
      const result = await personalizedContentRecommendations({
          ...data,
          contentLibrary: contentLibraryDescription
      });
      setRecommendedContent(result.recommendations);
      
      toast({
        title: 'Onboarding Complete!',
        description: 'Your personalized learning path is ready.',
      });
      router.push('/dashboard');
    } catch (error) {
      console.error('Error during submission:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred.',
        description: 'Could not save your data or generate recommendations. Please try again.',
      });
      setIsSubmitting(false);
    }
  };

  const nextStep = async () => {
    const fieldsPerStep: (keyof OnboardingFormValues)[][] = [
        ['academicBackground'], 
        ['latestQualification'], 
        ['vocationalDomain'], 
        ['goals'], 
        [], // Skill assessment step has no direct validation field in the same way
        ['motivation'],
        ['learningStyle'], 
        ['timeAvailability']
    ];
    const fields = fieldsPerStep[currentStep];
    const isValid = fields.length > 0 ? await trigger(fields) : true;
    
    if (isValid) {
      if (currentStep === 3) { // After 'Your Goals' step
        setIsFetchingSkills(true);
        try {
            const goals = getValues('goals');
            const result = await identifySkills({ goal: goals });
            setIdentifiedSkills(result.skills);
            const initialSkillLevels: Record<string, number> = {};
            result.skills.forEach(skill => {
                initialSkillLevels[skill] = 3;
            });
            setValue('skillLevels', initialSkillLevels);
        } catch (error) {
            console.error("Failed to fetch skills", error);
            toast({
                variant: 'destructive',
                title: 'Could not fetch skills',
                description: 'There was an error identifying skills for your goal. Using default skills.'
            });
            const defaultSkills = ["Problem Solving", "Teamwork", "Communication", "Adaptability", "Creativity"];
            setIdentifiedSkills(defaultSkills);
             const initialSkillLevels: Record<string, number> = {};
            defaultSkills.forEach(skill => {
                initialSkillLevels[skill] = 3;
            });
            setValue('skillLevels', initialSkillLevels);
        } finally {
            setIsFetchingSkills(false);
        }
      }
      if (currentStep < steps.length -1) {
          setCurrentStep(prev => prev + 1);
      }
    }
  };

  const prevStep = () => setCurrentStep(prev => prev - 1);
  const progress = ((currentStep + 1) / steps.length) * 100;
  
  const skillLevels = watch('skillLevels') || {};

  return (
    <Card className="w-full max-w-2xl shadow-2xl">
      <CardHeader>
        <Progress value={progress} className="mb-4" />
        <div className="flex items-center space-x-4">
          <div className="bg-primary/10 text-primary p-3 rounded-full">{steps[currentStep].icon}</div>
          <div>
            <CardTitle className="text-2xl">{steps[currentStep].title}</CardTitle>
            <CardDescription>{steps[currentStep].description}</CardDescription>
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
                <div className="space-y-2">
                  <Label htmlFor="academicBackground">Academic Background</Label>
                  <Input id="academicBackground" placeholder="e.g., Computer Science, Business Administration" {...register('academicBackground')} />
                  {errors.academicBackground && <p className="text-sm text-destructive">{errors.academicBackground.message}</p>}
                </div>
              )}
               {currentStep === 1 && (
                <div className="space-y-2">
                  <Label htmlFor="latestQualification">Latest Qualification</Label>
                  <Input id="latestQualification" placeholder="e.g., Bachelor's Degree, High School Diploma" {...register('latestQualification')} />
                  {errors.latestQualification && <p className="text-sm text-destructive">{errors.latestQualification.message}</p>}
                </div>
              )}
              {currentStep === 2 && (
                <div className="space-y-2">
                  <Label htmlFor="vocationalDomain">Interested Vocational Domain</Label>
                  <Input id="vocationalDomain" placeholder="e.g., Software Engineering, Digital Marketing" {...register('vocationalDomain')} />
                  {errors.vocationalDomain && <p className="text-sm text-destructive">{errors.vocationalDomain.message}</p>}
                </div>
              )}
              {currentStep === 3 && (
                <div className="space-y-2">
                  <Label htmlFor="goals">Learning Goals</Label>
                  <Textarea id="goals" placeholder="e.g., Learn React for building web apps, Improve SEO skills..." {...register('goals')} />
                  {errors.goals && <p className="text-sm text-destructive">{errors.goals.message}</p>}
                </div>
              )}
              {currentStep === 4 && (
                isFetchingSkills ? (
                    <div className="flex flex-col items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="mt-4 text-muted-foreground">Identifying key skills for your goal...</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {identifiedSkills.map(skill => (
                            <div key={skill} className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <Label>{skill}</Label>
                                    <span className="text-sm font-medium text-primary">
                                        {['', 'Novice', 'Beginner', 'Intermediate', 'Advanced', 'Expert'][skillLevels[skill] || 0]}
                                    </span>
                                </div>
                                <Slider
                                    min={1}
                                    max={5}
                                    step={1}
                                    value={[skillLevels[skill] || 3]}
                                    onValueChange={(value) => {
                                        const newSkillLevels = { ...skillLevels, [skill]: value[0] };
                                        setValue('skillLevels', newSkillLevels);
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                )
              )}
              {currentStep === 5 && (
                <div className="space-y-2">
                  <Label htmlFor="motivation">Motive to use the app</Label>
                  <Textarea id="motivation" placeholder="e.g., Career change, Skill development for current job, Hobby..." {...register('motivation')} />
                  {errors.motivation && <p className="text-sm text-destructive">{errors.motivation.message}</p>}
                </div>
              )}
              {currentStep === 6 && (
                <div className="space-y-2">
                  <Label>Preferred Learning Style</Label>
                  <RadioGroup
                    onValueChange={(value) => setValue('learningStyle', value as 'visual' | 'auditory' | 'kinesthetic', { shouldValidate: true })}
                    defaultValue={watch('learningStyle')}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                  >
                    {['visual', 'auditory', 'kinesthetic'].map(style => (
                        <Label key={style} htmlFor={style} className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary">
                             <RadioGroupItem value={style} id={style} className="sr-only" />
                             <span className="capitalize font-medium">{style}</span>
                             <span className="text-xs text-muted-foreground text-center mt-1">
                                {style === 'visual' && 'Videos, diagrams'}
                                {style === 'auditory' && 'Podcasts, lectures'}
                                {style === 'kinesthetic' && 'Interactive exercises'}
                             </span>
                        </Label>
                    ))}
                  </RadioGroup>
                  {errors.learningStyle && <p className="text-sm text-destructive">{errors.learningStyle.message}</p>}
                </div>
              )}
              {currentStep === 7 && (
                <div className="space-y-2">
                  <Label>Time Availability</Label>
                  <Select onValueChange={(value) => setValue('timeAvailability', value, { shouldValidate: true })} defaultValue={watch('timeAvailability')}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your weekly availability" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="< 2 hours / week">&lt; 2 hours / week</SelectItem>
                      <SelectItem value="2-5 hours / week">2-5 hours / week</SelectItem>
                      <SelectItem value="5-10 hours / week">5-10 hours / week</SelectItem>
                      <SelectItem value="10+ hours / week">10+ hours / week</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.timeAvailability && <p className="text-sm text-destructive">{errors.timeAvailability.message}</p>}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 0 || isFetchingSkills}>
            <ChevronLeft className="mr-2 h-4 w-4" /> Previous
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button type="button" onClick={nextStep} disabled={isFetchingSkills}>
              {isFetchingSkills ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Next
            </Button>
          ) : (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Finish & Build My Path
            </Button>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
