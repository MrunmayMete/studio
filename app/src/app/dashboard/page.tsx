
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/hooks';
import { Loader2 } from 'lucide-react';

export default function DashboardRedirect() {
  const router = useRouter();
  const { user, surveyData, assessmentResult, loading } = useAppContext();

  useEffect(() => {
    // We don't want to redirect until the initial loading of context data is complete.
    if (loading) {
      return;
    }

    // If there's no user, redirect to login.
    if (!user) {
      router.replace('/login');
      return;
    }

    // If the user is logged in, check their progress.
    if (!surveyData) {
      router.replace('/survey');
    } else if (!assessmentResult) {
      router.replace('/assessment');
    } else {
      router.replace('/dashboard/my-learning');
    }
  }, [user, surveyData, assessmentResult, loading, router]);

  // Show a loader while the redirect is being processed.
  return (
    <div className="flex h-full w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
