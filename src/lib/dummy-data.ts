
import type { User, Content, ForumPost } from './types';

export const DUMMY_USERS: User[] = [
    { 
        id: "u1", 
        name: "Learner User", 
        email: "learner@example.com", 
        password: "password" 
    },
];

export const DUMMY_CONTENT_LIBRARY: Content[] = [
    { id: "c1", type: "video", title: "Intro to Electrical Safety", level: "Beginner", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", description: "Learn the fundamental principles of electrical safety in the workplace." },
    { id: "c2", type: "quiz", title: "Basic Tools Quiz", level: "Beginner", description: "Test your knowledge on common hand and power tools." },
    { id: "c3", type: "blog", title: "Workplace Communication", level: "Intermediate", description: "Effective communication strategies for teams and clients." },
    { id: "c4", type: "video", title: "Advanced Soldering Techniques", level: "Expert", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", description: "Master the art of fine-pitch soldering for complex electronics." },
    { id: "c5", type: "flashcard", title: "Key Terminology Flashcards", level: "Intermediate", description: "Review and memorize important industry terms." },
    { id: "c6", type: "blog", title: "Project Management Basics", level: "Beginner", description: "An overview of agile and waterfall methodologies for projects." },
    { id: "c7", type: "quiz", title: "Advanced Safety Scenarios", level: "Expert", description: "Analyze and solve complex safety challenges." },
];

export const DUMMY_ASSESSMENT_QUESTIONS = [
    {
        id: 'q1',
        question: 'What is the primary purpose of a multimeter?',
        options: ['To measure voltage, current, and resistance', 'To cut wires', 'To supply power', 'To generate signals'],
        correctAnswer: 'To measure voltage, current, and resistance'
    },
    {
        id: 'q2',
        question: 'Which of these is a form of Personal Protective Equipment (PPE)?',
        options: ['Screwdriver', 'Safety Goggles', 'Wrench', 'Laptop'],
        correctAnswer: 'Safety Goggles'
    },
    {
        id: 'q3',
        question: 'In the context of project management, what does "scope" refer to?',
        options: ['The project budget', 'The project timeline', 'The defined features and boundaries of a project', 'The project team members'],
        correctAnswer: 'The defined features and boundaries of a project'
    },
    {
        id: 'q4',
        question: 'What does Ohm\'s Law state?',
        options: ['V = I/R', 'R = V*I', 'P = V*I', 'V = I*R'],
        correctAnswer: 'V = I*R'
    },
    {
        id: 'q5',
        question: 'Which tool is best for tightening nuts and bolts?',
        options: ['Hammer', 'Pliers', 'Wrench', 'Saw'],
        correctAnswer: 'Wrench'
    }
];

export const DUMMY_FORUM_POSTS: ForumPost[] = [
    { 
        id: "p1", 
        user: "Alice", 
        avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026704d',
        content: "How do you manage Pomodoro sessions effectively while studying technical manuals?", 
        comments: [
            { user: 'Charlie', text: "Try the 25-5 rule strictly. No distractions!"}, 
            { user: 'David', text: "I use the Forest app to keep me focused."}
        ] 
    },
    { 
        id: "p2", 
        user: "Bob", 
        avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026705d',
        content: "Any tips for remembering all the different resistor color codes for the final assessment?", 
        comments: [] 
    }
];
