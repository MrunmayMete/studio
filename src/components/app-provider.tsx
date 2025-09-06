'use client';

import type { User, SurveyData, AssessmentResult, ForumPost } from '@/lib/types';
import { createContext, useState, ReactNode, useEffect } from 'react';
import { DUMMY_FORUM_POSTS, DUMMY_CONTENT_LIBRARY } from '@/lib/dummy-data';
import type { Content } from '@/lib/types';

interface AppContextType {
  user: User | null;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
  surveyData: SurveyData | null;
  saveSurveyData: (data: SurveyData) => void;
  assessmentResult: AssessmentResult | null;
  saveAssessmentResult: (data: AssessmentResult) => void;
  forumPosts: ForumPost[];
  setForumPosts: (posts: ForumPost[]) => void;
  contentLibrary: Content[];
  addContent: (content: Omit<Content, 'id'>) => void;
  completedContent: string[];
  toggleCompleteContent: (contentId: string) => void;
}

export const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [surveyData, setSurveyData] = useState<SurveyData | null>(null);
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>(DUMMY_FORUM_POSTS);
  const [contentLibrary, setContentLibrary] = useState<Content[]>(DUMMY_CONTENT_LIBRARY);
  const [completedContent, setCompletedContent] = useState<string[]>([]);

  useEffect(() => {
    try {
      const storedUser = sessionStorage.getItem('skill-surge-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
        console.error("Could not parse user from sessionStorage", error);
        sessionStorage.removeItem('skill-surge-user');
    }
    setLoading(false);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    sessionStorage.setItem('skill-surge-user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setSurveyData(null);
    setAssessmentResult(null);
    setCompletedContent([]);
    sessionStorage.removeItem('skill-surge-user');
  };

  const saveSurveyData = (data: SurveyData) => {
    setSurveyData(data);
  };

  const saveAssessmentResult = (result: AssessmentResult) => {
    setAssessmentResult(result);
  };

  const addContent = (content: Omit<Content, 'id'>) => {
    const newContent = { ...content, id: `c${Date.now()}`, level: 'Beginner' as const };
    setContentLibrary(prev => [...prev, newContent]);
  };

  const toggleCompleteContent = (contentId: string) => {
    setCompletedContent(prev => 
      prev.includes(contentId) 
        ? prev.filter(id => id !== contentId)
        : [...prev, contentId]
    );
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        surveyData,
        saveSurveyData,
        assessmentResult,
        saveAssessmentResult,
        forumPosts,
        setForumPosts,
        contentLibrary,
        addContent,
        completedContent,
        toggleCompleteContent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
