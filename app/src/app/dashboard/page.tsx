
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/hooks';
import { Loader2 } from 'lucide-react';

export default function DashboardRedirect() {
  const router = useRouter();
  const { user, surveyData, assessmentResult, loading } = useAppContext();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!loading) {
      setIsReady(true);
    }
  }, [loading]);

  useEffect(() => {
    if (isReady) {
      if (user) {
        if (!surveyData) {
          router.replace('/survey');
        } else if (!assessmentResult) {
          router.replace('/assessment');
        } else {
          router.replace('/dashboard/my-learning');
        }
      } else {
        router.replace('/login');
      }
    }
  }, [isReady, user, surveyData, assessmentResult, router]);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
