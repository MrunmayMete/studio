
'use client';

import { useAppContext } from '@/lib/hooks';
import Link from 'next/link';

export default function Home() {
  const { user, loading } = useAppContext();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to SkillSurge</h1>
        <p className="mb-8 text-muted-foreground">Your personalized micro-learning engine.</p>
        <div className="space-x-4">
          {user ? (
            <Link href="/dashboard/my-learning" className="text-primary hover:underline">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-primary hover:underline">
                Login
              </Link>
              <Link href="/signup" className="text-primary hover:underline">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
