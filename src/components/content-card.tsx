'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import type { Content } from '@/lib/types';
import { CheckCircle2, Clock } from 'lucide-react';
import Image from 'next/image';
import { useAppContext } from '@/lib/hooks';

interface ContentCardProps {
  content: Content;
}

export function ContentCard({ content }: ContentCardProps) {
    const { completedContent } = useAppContext();
    const isCompleted = completedContent.includes(content.id);

  return (
    <Card className="flex flex-col overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl">
      <CardHeader className="p-0">
         <Image src={`https://picsum.photos/seed/${content.id}/600/400`} alt={content.title} width={600} height={400} data-ai-hint="abstract technology" className="w-full h-48 object-cover" />
      </CardHeader>
      <div className="flex flex-col flex-1 p-6">
        <CardTitle className="mb-2">{content.title}</CardTitle>
        <CardDescription className="flex-1">{content.description}</CardDescription>
        <div className="flex items-center text-sm text-muted-foreground mt-4">
          <Clock className="mr-2 h-4 w-4" />
          <span>{content.duration} min</span>
        </div>
      </div>
      <CardFooter>
        <Button asChild className="w-full" variant={isCompleted ? "secondary" : "default"}>
          <Link href={`/dashboard/learn/${content.id}`}>
            {isCompleted && <CheckCircle2 className="mr-2 h-4 w-4" />}
            {isCompleted ? 'Review' : 'Start Learning'}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
