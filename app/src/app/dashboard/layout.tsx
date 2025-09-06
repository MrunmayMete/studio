
'use client'

import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import { useAppContext } from "@/lib/hooks";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    const { user, loading } = useAppContext();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading || !user) {
        return (
             <div className="flex h-screen w-screen items-center justify-center bg-background p-4">
                <div className="flex items-start space-x-4 w-full">
                    <Skeleton className="hidden sm:block h-screen w-64 rounded-lg" />
                    <div className="flex-1 space-y-4">
                         <Skeleton className="h-16 w-full" />
                         <Skeleton className="h-96 w-full" />
                    </div>
                </div>
            </div>
        );
    }
  return (
    <div className="flex min-h-screen w-full bg-background">
      <DashboardSidebar />
      <div className="flex flex-1 flex-col sm:ml-64">
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
