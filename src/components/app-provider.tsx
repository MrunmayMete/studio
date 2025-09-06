'use client';

import type { User, OnboardingData, Content } from '@/lib/types';
import { createContext, useState, ReactNode, useEffect } from 'react';

interface AppContextType {
  user: User | null;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
  onboardingData: OnboardingData | null;
  saveOnboardingData: (data: OnboardingData) => void;
  contentLibrary: Content[];
  addContent: (content: Omit<Content, 'id'>) => void;
  recommendedContent: string[];
  setRecommendedContent: (content: string[]) => void;
  completedContent: string[];
  toggleCompleteContent: (contentId: string) => void;
}

export const AppContext = createContext<AppContextType | null>(null);

const MOCK_CONTENT_LIBRARY: Content[] = [
  { id: '1', title: 'Introduction to React', description: 'Learn the basics of React.', type: 'video', duration: 15 },
  { id: '2', title: 'State Management with Hooks', description: 'Master useState and useEffect.', type: 'video', duration: 25 },
  { id: '3', title: 'Component Styling in Next.js', description: 'Explore CSS modules and Tailwind CSS.', type: 'article', duration: 10 },
  { id: '4', title: 'Advanced SEO Techniques', description: 'Boost your website ranking.', type: 'video', duration: 30 },
  { id: '5', title: 'Content Marketing Strategy', description: 'Create engaging content for your audience.', type: 'article', duration: 20 },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [contentLibrary, setContentLibrary] = useState<Content[]>(MOCK_CONTENT_LIBRARY);
  const [recommendedContent, setRecommendedContent] = useState<string[]>([]);
  const [completedContent, setCompletedContent] = useState<string[]>([]);

  useEffect(() => {
    // Mock loading user from session storage for persistence on refresh
    try {
      const storedUser = sessionStorage.getItem('skill-surge-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      const storedOnboarding = sessionStorage.getItem('skill-surge-onboarding');
      if(storedOnboarding) {
        setOnboardingData(JSON.parse(storedOnboarding));
      }
      const storedCompleted = sessionStorage.getItem('skill-surge-completed');
      if (storedCompleted) {
        setCompletedContent(JSON.parse(storedCompleted));
      }
    } catch (error) {
      console.error("Failed to parse session storage item", error);
    }
    setLoading(false);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    sessionStorage.setItem('skill-surge-user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setOnboardingData(null);
    setCompletedContent([]);
    sessionStorage.removeItem('skill-surge-user');
    sessionStorage.removeItem('skill-surge-onboarding');
    sessionStorage.removeItem('skill-surge-completed');
  };

  const saveOnboardingData = (data: OnboardingData) => {
    setOnboardingData(data);
    sessionStorage.setItem('skill-surge-onboarding', JSON.stringify(data));
  };

  const addContent = (content: Omit<Content, 'id'>) => {
    const newContent = { ...content, id: Date.now().toString() };
    setContentLibrary((prev) => [...prev, newContent]);
  };
  
  const toggleCompleteContent = (contentId: string) => {
    setCompletedContent(prev => {
        const newCompleted = prev.includes(contentId)
            ? prev.filter(id => id !== contentId)
            : [...prev, contentId];
        sessionStorage.setItem('skill-surge-completed', JSON.stringify(newCompleted));
        return newCompleted;
    });
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        onboardingData,
        saveOnboardingData,
        contentLibrary,
        addContent,
        recommendedContent,
        setRecommendedContent,
        completedContent,
        toggleCompleteContent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
