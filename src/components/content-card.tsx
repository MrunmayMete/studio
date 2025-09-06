
'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import type { Content } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Video, FileText, HelpCircle } from 'lucide-react';

interface ContentCardProps {
  content: Content;
}

export function ContentCard({ content }: ContentCardProps) {
    
  const getIcon = (type: Content['type']) => {
      switch(type) {
          case 'video': return <Video className="h-5 w-5"/>;
          case 'blog': return <FileText className="h-5 w-5"/>;
          case 'quiz': return <HelpCircle className="h-5 w-5"/>;
      }
  }

  return (
    <Card className="flex flex-col overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl">
      <CardHeader className="p-0">
         <Image src={`https://picsum.photos/seed/${content.id}/600/400`} alt={content.title} width={600} height={400} data-ai-hint="abstract technology" className="w-full h-48 object-cover" />
      </CardHeader>
      <div className="flex flex-col flex-1 p-6">
        <div className="flex justify-between items-start">
            <CardTitle className="mb-2 pr-4">{content.title}</CardTitle>
            <Badge variant={content.level === 'Beginner' ? 'secondary' : 'default'}>{content.level}</Badge>
        </div>
        <CardDescription className="flex-1">{content.description}</CardDescription>
        <div className="flex items-center text-sm text-muted-foreground mt-4 gap-2">
          {getIcon(content.type)}
          <span className="capitalize">{content.type}</span>
        </div>
      </div>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={`/content/${content.id}`}>
            Start Learning
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
