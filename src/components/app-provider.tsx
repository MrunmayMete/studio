'use client';

import type { User, OnboardingData, Content } from '@/lib/types';
import { createContext, useState, ReactNode, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, onSnapshot, addDoc, query } from 'firebase/firestore';

interface AppContextType {
  user: User | null;
  loading: boolean;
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [contentLibrary, setContentLibrary] = useState<Content[]>([]);
  const [recommendedContent, setRecommendedContent] = useState<string[]>([]);
  const [completedContent, setCompletedContent] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data() as User;
          setUser({ ...userData, id: firebaseUser.uid });
          if(userData.onboardingData) {
            setOnboardingData(userData.onboardingData);
          } else {
            setOnboardingData(null);
          }
          if (userData.completedContent) {
            setCompletedContent(userData.completedContent);
          } else {
            setCompletedContent([]);
          }
        } else {
            console.warn("User exists in Auth but not in Firestore. This may happen during signup before the user doc is created.");
            setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    const q = query(collection(db, 'content'));
    const unsubscribeContent = onSnapshot(q, (querySnapshot) => {
      const content: Content[] = [];
      querySnapshot.forEach((doc) => {
        content.push({ id: doc.id, ...doc.data() } as Content);
      });
      setContentLibrary(content);
    });

    return () => {
        unsubscribeAuth();
        unsubscribeContent();
    };
  }, []);

  const logout = () => {
    auth.signOut();
    setUser(null);
    setOnboardingData(null);
    setCompletedContent([]);
  };

  const saveOnboardingData = async (data: OnboardingData) => {
    if (user) {
        setOnboardingData(data);
        const userRef = doc(db, 'users', user.id!);
        await setDoc(userRef, { onboardingData: data }, { merge: true });
    }
  };

  const addContent = async (content: Omit<Content, 'id'>) => {
    await addDoc(collection(db, 'content'), content);
  };
  
  const toggleCompleteContent = async (contentId: string) => {
      if(user) {
        const newCompleted = completedContent.includes(contentId)
            ? completedContent.filter(id => id !== contentId)
            : [...completedContent, contentId];
        
        setCompletedContent(newCompleted);
        const userRef = doc(db, 'users', user.id!);
        await setDoc(userRef, { completedContent: newCompleted }, { merge: true });
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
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
