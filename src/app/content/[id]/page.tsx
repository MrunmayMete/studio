
'use client';
import { DUMMY_CONTENT_LIBRARY } from "@/lib/dummy-data";
import { useParams, notFound, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, PlayCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function ContentPage() {
    const { id } = useParams();
    const router = useRouter();
    const content = DUMMY_CONTENT_LIBRARY.find(c => c.id === id);
    
    const [videoTime, setVideoTime] = useState(0);
    const [showQuiz, setShowQuiz] = useState(false);
    const [showAssessment, setShowAssessment] = useState(false);

    useEffect(() => {
        if (content?.type !== 'video') return;
        
        const interval = setInterval(() => {
            setVideoTime(prevTime => {
                const newTime = prevTime + 1;
                if (newTime === 180) { // 3 minutes
                    setShowQuiz(true);
                }
                if (newTime >= 300) { // 5 minutes, end of video
                    clearInterval(interval);
                    setShowAssessment(true);
                    return 300;
                }
                return newTime;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [content]);

    if (!content) {
        notFound();
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const renderContent = () => {
        switch (content.type) {
            case 'video':
                return (
                    <div className="relative aspect-video w-full bg-slate-900 rounded-lg flex items-center justify-center text-white">
                        <PlayCircle className="h-16 w-16 text-white/50" />
                        <div className="absolute bottom-4 left-4 bg-black/50 px-2 py-1 rounded">
                           {formatTime(videoTime)} / 05:00
                        </div>
                         <p className="absolute top-4">This is a mock video player. A real implementation would use a library like React Player.</p>
                    </div>
                );
            case 'quiz':
            case 'blog':
                return <p>This is a placeholder for a {content.type}.</p>;
            default:
                return null;
        }
    };

    return (
         <div className="container mx-auto max-w-4xl space-y-8">
            <Button variant="outline" asChild>
                <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4"/> Back to Dashboard</Link>
            </Button>
            <Card>
                <CardHeader>
                    <CardTitle className="text-4xl">{content.title}</CardTitle>
                    <CardDescription className="text-lg">{content.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {renderContent()}
                </CardContent>
                 <CardFooter>
                    <Button className="w-full" onClick={() => setShowAssessment(true)}>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Finish & Take Final Assessment
                    </Button>
                </CardFooter>
            </Card>

            {/* Inline Quiz Popup */}
            <Dialog open={showQuiz} onOpenChange={setShowQuiz}>
                <DialogContent>
                    <DialogHeader>
                    <DialogTitle>Quick Question!</DialogTitle>
                    <DialogDescription>
                        Based on what you've just watched...
                    </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-4">
                        <p className="font-medium">What is the main purpose of a circuit breaker?</p>
                        <RadioGroup>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="a" id="q1a" /><Label htmlFor="q1a">To increase voltage</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="b" id="q1b" /><Label htmlFor="q1b">To protect from overcurrents</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="c" id="q1c" /><Label htmlFor="q1c">To store energy</Label></div>
                        </RadioGroup>
                    </div>
                    <Button onClick={() => setShowQuiz(false)}>Continue Video</Button>
                </DialogContent>
            </Dialog>

            {/* Final Assessment */}
            <Dialog open={showAssessment} onOpenChange={setShowAssessment}>
                <DialogContent>
                    <DialogHeader>
                    <DialogTitle>Final Assessment</DialogTitle>
                    <DialogDescription>
                        Test your knowledge on {content.title}.
                    </DialogDescription>
                    </DialogHeader>
                     <div className="space-y-6 py-4">
                        {[...Array(5)].map((_, i) => (
                             <div key={i} className="space-y-2">
                                <p className="font-medium">{i+1}. Dummy question about the content?</p>
                                <RadioGroup>
                                    <div className="flex items-center space-x-2"><RadioGroupItem value="a" id={`fa${i}a`} /><Label htmlFor={`fa${i}a`}>Option A</Label></div>
                                    <div className="flex items-center space-x-2"><RadioGroupItem value="b" id={`fa${i}b`} /><Label htmlFor={`fa${i}b`}>Option B</Label></div>
                                </RadioGroup>
                            </div>
                        ))}
                    </div>
                    <Button onClick={() => router.push('/dashboard')}>Submit & Return to Dashboard</Button>
                </DialogContent>
            </Dialog>
        </div>
    )
}
