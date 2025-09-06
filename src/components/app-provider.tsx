
'use client';

import type { User, SurveyData, AssessmentResult, ForumPost } from '@/lib/types';
import { createContext, useState, ReactNode, useEffect } from 'react';
import { DUMMY_FORUM_POSTS } from '@/lib/dummy-data';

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
}

export const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [surveyData, setSurveyData] = useState<SurveyData | null>(null);
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>(DUMMY_FORUM_POSTS);

  useEffect(() => {
    // Mock loading and session check
    try {
      const storedUser = localStorage.getItem('skill-surge-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
        console.error("Could not parse user from localStorage", error);
        localStorage.removeItem('skill-surge-user');
    }
    setLoading(false);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('skill-surge-user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setSurveyData(null);
    setAssessmentResult(null);
    localStorage.removeItem('skill-surge-user');
  };

  const saveSurveyData = (data: SurveyData) => {
    setSurveyData(data);
  };

  const saveAssessmentResult = (result: AssessmentResult) => {
    setAssessmentResult(result);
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
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
