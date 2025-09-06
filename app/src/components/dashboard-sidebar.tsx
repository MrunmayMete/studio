
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrainCircuit, Users, User, BarChart3, GraduationCap, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from './ui/button';
import type { Dispatch, SetStateAction } from 'react';

interface DashboardSidebarProps {
    isCollapsed: boolean;
    setCollapsed: Dispatch<SetStateAction<boolean>>;
}

export function DashboardSidebar({ isCollapsed, setCollapsed }: DashboardSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard/my-learning', label: 'My Learning', icon: GraduationCap },
    { href: '/dashboard/my-progress', label: 'My Progress', icon: BarChart3 },
    { href: '/dashboard/community', label: 'Community', icon: Users },
    { href: '/dashboard/account', label: 'Account', icon: User },
  ];

  return (
    <aside className={cn("hidden flex-col border-r bg-card p-2 sm:flex fixed h-full z-20 transition-[width] duration-300 ease-in-out",
        isCollapsed ? 'w-14' : 'w-64'
    )}>
        <TooltipProvider delayDuration={0}>
          <div className={cn("flex items-center gap-2 mb-8", isCollapsed ? 'justify-center h-[32px]' : 'px-2')}>
            <BrainCircuit className="h-8 w-8 text-primary" />
            <h1 className={cn("text-2xl font-bold text-primary transition-opacity duration-300", isCollapsed && 'opacity-0 w-0')}>SkillSurge</h1>
          </div>

          <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Tooltip key={item.href}>
                            <TooltipTrigger asChild>
                                <Link
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 rounded-lg px-3 py-2 text-card-foreground/70 transition-all hover:bg-accent hover:text-accent-foreground',
                                    isActive && 'bg-primary/10 text-primary font-semibold',
                                    isCollapsed && 'justify-center'
                                )}
                                >
                                    <item.icon className="h-5 w-5" />
                                    <span className={cn('transition-opacity', isCollapsed && 'opacity-0 w-0')}>{item.label}</span>
                                </Link>
                            </TooltipTrigger>
                            {isCollapsed && (
                                <TooltipContent side="right">
                                <p>{item.label}</p>
                                </TooltipContent>
                            )}
                        </Tooltip>
                    )
                })}
          </nav>

          <div className="mt-auto">
             <Button variant="ghost" className="w-full justify-start gap-3 rounded-lg px-3 py-2" onClick={() => setCollapsed(!isCollapsed)}>
                <ChevronLeft className={cn("h-5 w-5 transition-transform", isCollapsed && "rotate-180")} />
                 <span className={cn('transition-opacity', isCollapsed && 'opacity-0 w-0')}>Collapse</span>
            </Button>
          </div>
        </TooltipProvider>
    </aside>
  );
}
