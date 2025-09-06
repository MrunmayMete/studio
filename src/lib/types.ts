
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  password?: string; // Only for dummy data purposes
}

export interface SurveyData {
  domain: string;
  academicBackground: string;
  goals: 'exam' | 'job' | 'personal';
  role: 'k12' | 'highered' | 'vocational' | 'workforce';
  timeAvailability: string;
  motivation: string;
  obstacles: string;
  competency: 'Beginner' | 'Intermediate' | 'Expert';
}

export interface AssessmentResult {
    score: number;
    inferredCompetence: 'Beginner' | 'Intermediate' | 'Expert';
}

export interface Content {
  id: string;
  type: 'video' | 'quiz' | 'blog' | 'flashcard';
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Expert';
  url?: string; // for videos/blogs
}

export interface ForumPost {
    id: string;
    user: string;
    avatar: string;
    content: string;
    comments: { user: string; text: string }[];
}
