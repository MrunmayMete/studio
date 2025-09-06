'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrainCircuit, Users, LayoutDashboard, Settings, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAppContext } from '@/lib/hooks';


export function DashboardSidebar() {
  const pathname = usePathname();
  const { user } = useAppContext();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, role: ['learner', 'admin'] },
    { href: '/dashboard/community', label: 'Community', icon: Users, role: ['learner'] },
    { href: '/dashboard/admin', label: 'Content Admin', icon: BookOpen, role: ['admin'] },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings, role: ['learner', 'admin'] },
  ];

  const filteredNavItems = navItems.filter(item => user?.role && item.role.includes(user.role));

  return (
    <aside className="hidden w-64 flex-col border-r bg-card p-4 sm:flex">
      <div className="flex items-center gap-2 mb-8">
        <BrainCircuit className="h-8 w-8 text-primary" />
        <h1 className="text-2xl font-bold text-primary">SkillSurge</h1>
      </div>

      <nav className="flex-1 space-y-2">
        <TooltipProvider>
            {filteredNavItems.map((item) => {
                 const isActive = pathname === item.href;
                 return (
                    <Tooltip key={item.href}>
                        <TooltipTrigger asChild>
                            <Link
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2 text-card-foreground/70 transition-all hover:bg-accent hover:text-accent-foreground',
                                isActive && 'bg-primary/10 text-primary font-semibold'
                            )}
                            >
                                <item.icon className="h-5 w-5" />
                                <span>{item.label}</span>
                            </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                           <p>{item.label}</p>
                        </TooltipContent>
                    </Tooltip>
                 )
            })}
        </TooltipProvider>
      </nav>
    </aside>
  );
}
