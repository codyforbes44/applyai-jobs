import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mic, Video, FileText, CheckCircle, Clock, Briefcase } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from '@/components/ui/responsive';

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
        <ResponsiveContainer maxWidth="lg" padding="md" className="py-12 sm:py-16 text-center">
          <ResponsiveText 
            as="h1" 
            size={{ mobile: '2xl', tabletPortrait: '3xl' }} 
            weight="bold" 
            className="mb-4"
          >
            Authentication Required
          </ResponsiveText>
          <p className="text-muted-foreground mb-8">
            Please log in to access the employer interview recorder.
          </p>
          <Button onClick={() => navigate('/auth')} className="min-h-[44px]">
            Log In
          </Button>
        </ResponsiveContainer>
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
      
      <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
        {/* Hero Section */}
        <div className="text-center mb-8 sm:mb-12">
          <Badge className="mb-4" variant="secondary">
            <Briefcase className="h-3 w-3 mr-1" />
            For Hiring Managers & HR
          </Badge>
          <ResponsiveText 
            as="h1" 
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }} 
            weight="bold" 
            className="mb-4"
          >
            Employer Interview Recorder
          </ResponsiveText>
          <ResponsiveText 
            size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }} 
            className="text-muted-foreground max-w-3xl mx-auto"
          >
            Create a comprehensive job profile by answering guided questions about the role. 
            Your responses help our AI better match candidates to your specific needs.
          </ResponsiveText>
        </div>

        {/* Overview Stats */}
        <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 3 }} gap="md" className="mb-8 sm:mb-12">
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
        </ResponsiveGrid>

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
            <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2 }} gap="sm">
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
            </ResponsiveGrid>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card className="text-center">
          <CardContent className="p-6 sm:p-8">
            <ResponsiveText 
              as="h3" 
              size={{ mobile: 'xl', tabletPortrait: '2xl' }} 
              weight="bold" 
              className="mb-4"
            >
              Ready to Start?
            </ResponsiveText>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Choose a job posting to create a comprehensive interview profile. 
              You can record audio or video responses to each question.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg"
                className="w-full sm:w-auto min-h-[44px] bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                onClick={() => navigate('/employer-dashboard')}
              >
                <Video className="h-4 w-4 mr-2" />
                Select Job & Start Recording
              </Button>
              
              <Button 
                size="lg"
                variant="outline"
                className="w-full sm:w-auto min-h-[44px]"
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
      </ResponsiveContainer>
    </Layout>
  );
};

export default EmployerInterview;
