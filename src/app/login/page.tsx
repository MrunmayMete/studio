'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAppContext } from '@/lib/hooks';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { BrainCircuit } from 'lucide-react';
import type { User } from '@/lib/types';

export default function LoginPage() {
  const { login } = useAppContext();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password');
  const [role, setRole] = useState<User['role']>('learner');

  const handleLogin = (userRole: User['role']) => {
    const userEmail = userRole === 'admin' ? 'admin@example.com' : 'learner@example.com';
    login({ name: userEmail.split('@')[0], email: userEmail, role: userRole });

    if (userRole === 'admin') {
      router.push('/dashboard/admin');
      return;
    }
    
    const isNewUser = !sessionStorage.getItem('skill-surge-onboarding');
    if (isNewUser) {
      router.push('/onboarding');
    } else {
      router.push('/dashboard');
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleLogin(role);
  };

  const handleGoogleSignIn = () => {
    // Mock Google Sign-In
    handleLogin('learner');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
               <BrainCircuit className="h-8 w-8 text-primary" />
               <h1 className="text-3xl font-bold text-primary">SkillSurge</h1>
            </div>
          <CardTitle className="text-2xl">Welcome Back!</CardTitle>
          <CardDescription>Enter your credentials to access your learning path.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
             <div className="space-y-2">
                <Label>I am a...</Label>
                <RadioGroup defaultValue="learner" name="role" className="grid grid-cols-2 gap-4" onValueChange={(value: User['role']) => setRole(value)}>
                    <div>
                        <RadioGroupItem value="learner" id="learner" className="peer sr-only" />
                        <Label htmlFor="learner" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">Learner</Label>
                    </div>
                     <div>
                        <RadioGroupItem value="admin" id="admin" className="peer sr-only" />
                        <Label htmlFor="admin" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">Admin</Label>
                    </div>
                </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="learner@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
             <Button type="submit" className="w-full">
              Sign In
            </Button>
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>
             <Button variant="outline" className="w-full" type="button" onClick={handleGoogleSignIn}>
                <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 61.9l-76.2 64.5C308.6 102.3 282.7 92 248 92c-71 0-129.5 58.5-129.5 130.3s58.5 130.3 129.5 130.3c52.4 0 96.5-31.7 115.7-75.3H248v-91.8h239.9c1.5 12.8 2.1 26.6 2.1 40.8z"></path></svg>
                Google Sign-In
            </Button>
          </CardContent>
        </form>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              Sign Up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
