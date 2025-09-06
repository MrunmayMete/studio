'use client';
import { useAppContext } from "@/lib/hooks";
import { notFound, useParams } from "next/navigation";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";

const MOCK_QUESTIONS = [
    {
        question: "What is the primary function of React components?",
        options: ["To manage application state", "To describe a part of the user interface", "To handle API requests", "To style web pages"],
        answer: "To describe a part of the user interface",
    },
    {
        question: "Which hook is used to manage state in a functional component?",
        options: ["useEffect", "useContext", "useState", "useReducer"],
        answer: "useState",
    }
];

export default function LearnPage() {
    const { slug } = useParams();
    const { contentLibrary, completedContent, toggleCompleteContent } = useAppContext();
    
    const content = contentLibrary.find(c => c.id === slug);

    if (!content) {
        notFound();
    }
    
    const isCompleted = completedContent.includes(content.id);

    return (
         <div className="container mx-auto max-w-4xl space-y-8">
            <Button variant="outline" asChild>
                <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4"/> Back to Dashboard</Link>
            </Button>
            <Card>
                <CardHeader>
                    <div className="relative mb-4">
                        <Image src={`https://picsum.photos/seed/${content.id}/1200/600`} alt={content.title} width={1200} height={600} data-ai-hint="abstract technology" className="w-full rounded-lg aspect-video object-cover" />
                    </div>
                    <CardTitle className="text-4xl">{content.title}</CardTitle>
                    <CardDescription className="text-lg">{content.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <p>
                        This is a placeholder for the main content of the module. For a video, the player would be embedded here. For an article, the text would be displayed.
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Knowledge Check</CardTitle>
                    <CardDescription>Test your understanding of the material.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {MOCK_QUESTIONS.map((q, index) => (
                        <div key={index} className="space-y-3">
                            <p className="font-medium">{index + 1}. {q.question}</p>
                            <div className="space-y-2">
                                {q.options.map(option => (
                                    <div key={option} className="flex items-center space-x-2">
                                        <Checkbox id={`${index}-${option}`} />
                                        <Label htmlFor={`${index}-${option}`}>{option}</Label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </CardContent>
                <CardFooter className="flex-col items-stretch sm:flex-row justify-between gap-4">
                    <Button variant="outline">Check Answers</Button>
                    <Button onClick={() => toggleCompleteContent(content.id)} className="w-full sm:w-auto">
                        {isCompleted ? (
                             <>
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Mark as Incomplete
                            </>
                        ) : (
                            'Mark as Complete'
                        )}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
