
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/hooks';
import { Loader2 } from 'lucide-react';

export default function DashboardRedirect() {
  const router = useRouter();
  const { user, loading, surveyData, assessmentResult } = useAppContext();

  useEffect(() => {
    // Don't do anything until the initial loading of user data is complete.
    if (loading) {
      return;
    }

    // If there's no user after loading, they shouldn't be here. Send to login.
    if (!user) {
      router.replace('/login');
      return;
    }

    // Now, direct the authenticated user based on their progress.
    if (!surveyData) {
      router.replace('/survey');
    } else if (!assessmentResult) {
      router.replace('/assessment');
    } else {
      router.replace('/dashboard/my-learning');
    }
  }, [user, loading, surveyData, assessmentResult, router]);

  // Display a loading spinner while determining the correct route.
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
