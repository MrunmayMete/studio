
'use client';

import { useAppContext } from '@/lib/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { User as UserIcon, Mail, Briefcase, Target, GraduationCap, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AccountPage() {
  const { user, surveyData } = useAppContext();

  if (!user) {
    return null; // Layout should handle redirection
  }

  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">My Account</h2>
        <p className="text-muted-foreground">View your account details and survey information.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
           <Card>
                <CardHeader className="items-center text-center">
                    <div className="relative">
                        <Avatar className="h-24 w-24 mb-4">
                          <AvatarImage src={user.avatar} alt={user.name} />
                          <AvatarFallback className="text-4xl">{user.name?.[0].toUpperCase()}</AvatarFallback>
                        </Avatar>
                    </div>
                    <Button variant="outline" size="sm">
                        <Camera className="mr-2 h-4 w-4" />
                        Change Photo
                    </Button>
                    <CardTitle className="text-2xl pt-4">{user.name}</CardTitle>
                    <CardDescription>{user.email}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input id="name" value={user.name} disabled />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input id="email" value={user.email} disabled />
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Your Learning Profile</CardTitle>
                    <CardDescription>This information is used to personalize your learning experience.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {surveyData ? (
                        <>
                             <div className="flex items-start gap-4 p-4 rounded-lg bg-primary/5 border border-primary/20">
                                <Target className="h-6 w-6 text-primary mt-1" />
                                <div>
                                    <p className="font-semibold text-primary">Your Primary Goal</p>
                                    <p className="text-muted-foreground">{surveyData.goals}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <Briefcase className="h-6 w-6 text-primary" />
                                <div>
                                    <p className="font-semibold">Professional Status</p>
                                    <p className="text-muted-foreground">{surveyData.professionalStatus}{surveyData.professionalStatus === 'Other' && ` (${surveyData.otherProfessionalStatus})`}</p>
                                </div>
                            </div>
                             <div className="flex items-center gap-4">
                                <GraduationCap className="h-6 w-6 text-primary" />
                                <div>
                                    <p className="font-semibold">Self-Assessed Competency</p>
                                    <Badge variant={
                                        surveyData.competency === 'Beginner' ? 'secondary' :
                                        surveyData.competency === 'Intermediate' ? 'default' :
                                        'destructive'
                                     }>{surveyData.competency}</Badge>
                                </div>
                            </div>
                        </>
                    ) : (
                        <p className="text-muted-foreground text-center">You haven't completed the survey yet. <a href="/survey" className="text-primary underline">Complete it now</a> to personalize your experience.</p>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
