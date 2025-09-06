export interface User {
  name: string;
  email: string;
  avatar?: string;
  role: 'learner' | 'admin';
  age?: number;
  jobProfile?: string;
}

export interface OnboardingData {
  vocationalDomain: string;
  goals: string;
  learningStyle: string;
  timeAvailability: string;
  academicBackground: string;
  latestQualification: string;
  motivation: string;
  skillLevels?: Record<string, number>;
}

export interface Content {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'article' | 'quiz';
  duration: number; // in minutes
  questions?: { question: string; options: string[]; answer: string }[];
}
