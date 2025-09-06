
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList } from 'recharts';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users2, BarChart3, Trophy, MessageSquare, Search } from 'lucide-react';

const progressData = [
  { name: 'Your Progress', "Study Time (hrs)": 24, "Current Streak (days)": 7, fill: 'hsl(var(--primary))' },
  { name: 'Circle Average', "Study Time (hrs)": 18, "Current Streak (days)": 5, fill: 'hsl(var(--accent))' },
];

const leaderboardData = [
  { rank: 1, name: 'Elena V.', modules: 12, streak: 15, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026704d' },
  { rank: 2, name: 'You', modules: 8, streak: 7, avatar: '' },
  { rank: 3, name: 'Ken M.', modules: 7, streak: 10, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026705d' },
  { rank: 4, name: 'Aisha K.', modules: 5, streak: 5, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026706d' },
];

const feedData = [
    { name: 'David L.', avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026707d', time: '5m ago', message: 'Just finished the "Advanced SEO Techniques" module. Mind-blowing stuff! Has anyone tried implementing the skyscraper technique yet?'},
    { name: 'Maria G.', avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026708d', time: '1h ago', message: 'Feeling a bit stuck on the state management section in the React course. Any tips for understanding reducers better?'},
];

const chartConfig = {
    'Study Time (hrs)': { label: 'Study Time (hrs)', color: 'hsl(var(--primary))' },
    'Current Streak (days)': { label: 'Streak (days)', color: 'hsl(var(--accent))' },
};

export default function CommunityPage() {
  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Community Hub</h2>
        <p className="text-muted-foreground">Connect, compete, and collaborate with your peers.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Users2 className="h-8 w-8 text-primary"/>
                        <div>
                            <CardTitle>Software Engineering Circle</CardTitle>
                            <CardDescription>23 Members Online</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex -space-x-2 overflow-hidden">
                        {[...Array(7)].map((_, i) => (
                           <Avatar key={i}>
                                <AvatarImage src={`https://i.pravatar.cc/40?u=a042581f4e2902670${i}d`} />
                                <AvatarFallback>P{i}</AvatarFallback>
                           </Avatar>
                        ))}
                         <Avatar>
                            <AvatarFallback>+16</AvatarFallback>
                        </Avatar>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input placeholder="Search members..." className="pl-10" />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><BarChart3 className="h-6 w-6 text-primary"/> Progress Sharing</CardTitle>
                    <CardDescription>See how your progress compares to the circle average.</CardDescription>
                </CardHeader>
                <CardContent>
                     <ChartContainer config={chartConfig} className="h-48 w-full">
                        <BarChart data={progressData} layout="vertical" margin={{ left: 20 }}>
                            <CartesianGrid horizontal={false} />
                            <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={10} width={100} />
                            <XAxis type="number" hide />
                            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                            <Bar dataKey="Study Time (hrs)" fill="var(--color-Study Time (hrs))" radius={5}>
                                <LabelList dataKey="Study Time (hrs)" position="right" offset={8} className="fill-foreground" fontSize={12} />
                            </Bar>
                             <Bar dataKey="Current Streak (days)" fill="var(--color-Current Streak (days))" radius={5}>
                                <LabelList dataKey="Current Streak (days)" position="right" offset={8} className="fill-foreground" fontSize={12} />
                            </Bar>
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>

            <Card>
                 <CardHeader>
                    <CardTitle className="flex items-center gap-2"><MessageSquare className="h-6 w-6 text-primary"/> Community Feed</CardTitle>
                 </CardHeader>
                 <CardContent className="space-y-6">
                    {feedData.map((post, i) => (
                         <div key={i} className="flex items-start gap-4">
                             <Avatar>
                                <AvatarImage src={post.avatar} />
                                <AvatarFallback>{post.name[0]}</AvatarFallback>
                             </Avatar>
                             <div className="flex-1">
                                 <div className="flex items-center justify-between">
                                     <p className="font-semibold">{post.name}</p>
                                     <p className="text-xs text-muted-foreground">{post.time}</p>
                                 </div>
                                 <p className="text-sm text-muted-foreground mt-1">{post.message}</p>
                             </div>
                         </div>
                    ))}
                 </CardContent>
                 <CardContent>
                     <div className="flex w-full items-center space-x-2">
                        <Input type="text" placeholder="Share something with the circle..." />
                        <Button type="submit">Post</Button>
                    </div>
                 </CardContent>
            </Card>

        </div>
        <div className="lg:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Trophy className="h-6 w-6 text-primary"/> Leaderboard</CardTitle>
                    <CardDescription>Top learners in your circle this week.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">Rank</TableHead>
                                <TableHead>Learner</TableHead>
                                <TableHead className="text-right">Modules</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {leaderboardData.map(p => (
                                <TableRow key={p.rank} className={p.name === 'You' ? 'bg-primary/10' : ''}>
                                    <TableCell className="font-medium">{p.rank}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage src={p.avatar} />
                                                <AvatarFallback>{p.name[0]}</AvatarFallback>
                                            </Avatar>
                                            <span className="font-medium">{p.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">{p.modules}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
