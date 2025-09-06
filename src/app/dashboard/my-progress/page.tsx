'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Trophy, Star, Zap, Clock, TrendingUp, Award } from 'lucide-react';
import { useAppContext } from '@/lib/hooks';

// Dummy data for demonstration
const MOCK_REWARDS = [
  { title: 'Completed "Intro to Electrical Safety"', date: '2024-07-20', points: 100 },
  { title: 'Scored 90% on "Basic Tools Quiz"', date: '2024-07-18', points: 150 },
  { title: 'Perfect 7-day streak', date: '2024-07-15', points: 200 },
];

export default function MyProgressPage() {
    const { assessmentResult } = useAppContext();

    return (
        <div className="container mx-auto space-y-8">
             <div>
                <h2 className="text-3xl font-bold tracking-tight">My Progress</h2>
                <p className="text-muted-foreground">Track your learning journey, achievements, and stats.</p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
                        <Zap className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">5 Days</div>
                        <p className="text-xs text-muted-foreground">Keep it going!</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Study Time</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">12h 45m</div>
                        <p className="text-xs text-muted-foreground">Across all activities</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Points Earned</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">1,250</div>
                        <p className="text-xs text-muted-foreground">+150 this week</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><TrendingUp />Assessment Scores</CardTitle>
                    <CardDescription>Your performance on diagnostic assessments.</CardDescription>
                </CardHeader>
                <CardContent>
                    {assessmentResult ? (
                        <div className="flex items-center gap-4">
                            <div className="flex flex-col items-center">
                                <p className="text-4xl font-bold text-primary">{assessmentResult.score.toFixed(0)}%</p>
                                <p className="text-sm text-muted-foreground">Latest Score</p>
                            </div>
                            <div className="flex-1 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="font-medium">Inferred Competence</span>
                                     <Badge variant={
                                        assessmentResult.inferredCompetence === 'Beginner' ? 'secondary' :
                                        assessmentResult.inferredCompetence === 'Intermediate' ? 'default' :
                                        'destructive'
                                     }>{assessmentResult.inferredCompetence}</Badge>
                                </div>
                                <Progress value={assessmentResult.score} />
                            </div>
                        </div>
                    ) : (
                        <p className="text-muted-foreground">You haven't taken an assessment yet.</p>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Award />Rewards & Achievements</CardTitle>
                    <CardDescription>Milestones you've reached on your learning path.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Achievement</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Points</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {MOCK_REWARDS.map((reward, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{reward.title}</TableCell>
                                    <TableCell>{reward.date}</TableCell>
                                    <TableCell className="text-right font-semibold text-primary">+{reward.points}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
