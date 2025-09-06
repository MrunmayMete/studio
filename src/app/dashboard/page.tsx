'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardRedirect() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (router) {
      router.replace('/dashboard/my-learning');
    }
  }, [router]);

  if (!isMounted) {
    return <p className="text-center mt-10">Loading dashboard...</p>;
  }

  return null;
}
