export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  password?: string; // Only for dummy data purposes
}

export type ProfessionalStatus = 'Student' | 'Working Professional' | 'Freelancer' | 'Other';

export interface SurveyData {
  professionalStatus: ProfessionalStatus;
  otherProfessionalStatus?: string;
  goals: string;
  isPreparingForExam: 'yes' | 'no';
  examName?: string;
  syllabusProficiency?: Record<string, number>;
  academicBackground: string;
  timeAvailability: string;
  motivation: string;
  competency: 'Beginner' | 'Intermediate' | 'Expert';
  skills?: string[];
}

export interface AssessmentResult {
    score: number;
    inferredCompetence: 'Beginner' | 'Intermediate' | 'Expert';
    weakTopics?: string[];
}

export interface Content {
  id: string;
  type: 'video' | 'quiz' | 'blog' | 'flashcard';
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Expert';
  duration?: number;
}

export interface ForumPost {
    id: string;
    user: string;
    avatar: string;
    content: string;
    comments: { user: string; text: string }[];
}
