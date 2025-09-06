
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrainCircuit, Users, LayoutDashboard, User, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function DashboardSidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/my-progress', label: 'My Progress', icon: BarChart3 },
    { href: '/dashboard/community', label: 'Community', icon: Users },
    { href: '/dashboard/account', label: 'Account', icon: User },
  ];

  return (
    <aside className="hidden w-64 flex-col border-r bg-card p-4 sm:flex">
      <div className="flex items-center gap-2 mb-8">
        <BrainCircuit className="h-8 w-8 text-primary" />
        <h1 className="text-2xl font-bold text-primary">SkillSurge</h1>
      </div>

      <nav className="flex-1 space-y-2">
        <TooltipProvider>
            {navItems.map((item) => {
                 const isActive = (pathname === item.href) || (pathname.startsWith(item.href) && item.href !== '/dashboard');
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
