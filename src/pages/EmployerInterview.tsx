import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mic, Video, FileText, CheckCircle, Clock, Briefcase } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const EMPLOYER_INTERVIEW_QUESTIONS = [
  {
    id: 1,
    question: "Describe the ideal candidate for this role",
    duration: "5-8 minutes",
    category: "Candidate Profile"
  },
  {
    id: 2,
    question: "What are the day-to-day responsibilities and typical workday?",
    duration: "5-8 minutes",
    category: "Job Responsibilities"
  },
  {
    id: 3,
    question: "Describe your team culture and management style",
    duration: "5-8 minutes",
    category: "Culture & Environment"
  },
  {
    id: 4,
    question: "What challenges will this person face in their first 90 days?",
    duration: "5-8 minutes",
    category: "Expectations"
  },
  {
    id: 5,
    question: "What does success look like in this role after 6 months and 1 year?",
    duration: "5-8 minutes",
    category: "Success Metrics"
  },
  {
    id: 6,
    question: "What are the career growth opportunities for this position?",
    duration: "5-8 minutes",
    category: "Development"
  },
  {
    id: 7,
    question: "What technical skills are absolutely critical vs nice-to-have?",
    duration: "5-8 minutes",
    category: "Skills Assessment"
  },
  {
    id: 8,
    question: "How does this role collaborate with other teams and stakeholders?",
    duration: "5-8 minutes",
    category: "Collaboration"
  },
  {
    id: 9,
    question: "What are the biggest pain points this hire will solve?",
    duration: "5-8 minutes",
    category: "Business Impact"
  },
  {
    id: 10,
    question: "What separates a good performer from a great performer in this role?",
    duration: "5-8 minutes",
    category: "Performance Excellence"
  }
];

const EmployerInterview = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  if (!user) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold mb-4">Authentication Required</h1>
          <p className="text-muted-foreground mb-8">
            Please log in to access the employer interview recorder.
          </p>
          <Button onClick={() => navigate('/auth')}>
            Log In
          </Button>
        </div>
      </Layout>
    );
  }

  const totalDuration = EMPLOYER_INTERVIEW_QUESTIONS.length * 6.5; // Average 6.5 minutes per question
  const estimatedPages = Math.round(totalDuration * 180 / 60); // ~180 words per minute spoken

  return (
    <Layout>
      <SEO 
        title="Employer Interview Recorder - Apply AI"
        description="Record comprehensive job context interviews to improve candidate matching"
      />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <Badge className="mb-4" variant="secondary">
            <Briefcase className="h-3 w-3 mr-1" />
            For Hiring Managers & HR
          </Badge>
          <h1 className="text-4xl font-bold mb-4">Employer Interview Recorder</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Create a comprehensive job profile by answering guided questions about the role. 
            Your responses help our AI better match candidates to your specific needs.
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <Clock className="h-8 w-8 text-primary mx-auto mb-3" />
              <p className="text-3xl font-bold mb-1">{Math.round(totalDuration)} min</p>
              <p className="text-sm text-muted-foreground">Total Interview Time</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <FileText className="h-8 w-8 text-primary mx-auto mb-3" />
              <p className="text-3xl font-bold mb-1">{estimatedPages} pages</p>
              <p className="text-sm text-muted-foreground">Estimated Transcript</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <CheckCircle className="h-8 w-8 text-success mx-auto mb-3" />
              <p className="text-3xl font-bold mb-1">10</p>
              <p className="text-sm text-muted-foreground">Guided Questions</p>
            </CardContent>
          </Card>
        </div>

        {/* Interview Questions Preview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Interview Questions</CardTitle>
            <CardDescription>
              We'll guide you through these questions to build a comprehensive job profile
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {EMPLOYER_INTERVIEW_QUESTIONS.map((q, index) => (
                <div 
                  key={q.id}
                  className="flex items-start gap-4 p-4 bg-accent/30 rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary">{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4 mb-1">
                      <p className="font-medium">{q.question}</p>
                      <Badge variant="outline" className="flex-shrink-0">
                        {q.duration}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{q.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Benefits Section */}
        <Card className="mb-8 bg-gradient-to-br from-primary/5 to-secondary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              Why This Matters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <div>
                  <p className="font-medium mb-1">Better Candidate Matching</p>
                  <p className="text-sm text-muted-foreground">
                    Cross-reference your 60-120 page transcript with candidate responses for precise matching
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <div>
                  <p className="font-medium mb-1">Reduce Interviewing Time</p>
                  <p className="text-sm text-muted-foreground">
                    Pre-screen candidates more effectively, only interview the best fits
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <div>
                  <p className="font-medium mb-1">Capture Implicit Requirements</p>
                  <p className="text-sm text-muted-foreground">
                    Reveal the unwritten expectations and cultural fit factors that matter
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <div>
                  <p className="font-medium mb-1">Occupancy Protection</p>
                  <p className="text-sm text-muted-foreground">
                    Better matches mean longer retention and protected earnings
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card className="text-center">
          <CardContent className="p-8">
            <h3 className="text-2xl font-bold mb-4">Ready to Start?</h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Choose a job posting to create a comprehensive interview profile. 
              You can record audio or video responses to each question.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg"
                className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                onClick={() => navigate('/employer-dashboard')}
              >
                <Video className="h-4 w-4 mr-2" />
                Select Job & Start Recording
              </Button>
              
              <Button 
                size="lg"
                variant="outline"
                onClick={() => navigate('/employer-partnership')}
              >
                Learn More About the Process
              </Button>
            </div>

            <p className="text-xs text-muted-foreground mt-6">
              Estimated time: {Math.round(totalDuration)} minutes • Saves hours of interviewing time
            </p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default EmployerInterview;
