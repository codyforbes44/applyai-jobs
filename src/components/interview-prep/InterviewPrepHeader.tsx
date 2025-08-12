import { BookOpen } from 'lucide-react';

export const InterviewPrepHeader = () => {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-primary/10 rounded-lg">
          <BookOpen className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Interview Preparation</h1>
          <p className="text-muted-foreground">Master your interview skills with AI-powered guidance</p>
        </div>
      </div>
    </div>
  );
};