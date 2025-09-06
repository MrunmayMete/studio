
# SkillSurge - Personalized Micro-Learning Engine MVP

This is a React-based MVP prototype for a Personalized Micro-Learning Engine. It uses only temporary in-memory data (no database integration) to demonstrate the full learner journey with dummy data and mock flows.

## Core Features

- **Dummy Login/Signup**: Simple forms that use mock user data.
- **Onboarding Survey**: A multi-step questionnaire to determine learner goals and preferences.
- **Diagnostic Assessment**: A mock test to gauge initial competence.
- **Personalized Dashboard**: Recommends learning content based on survey and assessment results.
- **Micro-Learning Flow**: A simulated video player with pop-up questions and a final assessment.
- **Community Forum**: A temporary forum where users can post and comment during their session.

## Tech Stack

- **Framework**: Next.js (React)
- **Styling**: TailwindCSS with shadcn/ui components
- **State Management**: React Context API
- **Routing**: Next.js App Router

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    ```
2.  Navigate to the project directory:
    ```bash
    cd <project-directory>
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```

### Running the Development Server

To run the app in development mode, execute the following command:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Login Credentials

You can use the following dummy credentials to test the login flow:

- **Email**: `learner@example.com`
- **Password**: `password`

You can also sign up as a new user. All data will be reset when you refresh the page.
