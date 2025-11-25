import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Star, MessageSquare, Home, Search, UserPlus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const InterviewComplete = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const { jobId, completedAt, score, feedback, isAnonymous } = location.state || {
    jobId: "1",
    completedAt: new Date().toISOString(),
    score: null,
    feedback: null,
    isAnonymous: false
  };

  const isAnonymousUser = isAnonymous || !user;

  const jobTitles: { [key: string]: string } = {
    "1": "Senior Software Engineer",
    "2": "Product Manager"
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="shadow-xl">
          <CardHeader className="text-center bg-gradient-to-r from-success/10 to-success/5 border-b">
            <div className="w-24 h-24 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-12 w-12 text-success" />
            </div>
            <CardTitle className="text-4xl text-success mb-2">Interview Complete!</CardTitle>
            <CardDescription className="text-xl">
              Thank you for completing your AI interview for <span className="font-semibold">{jobTitles[jobId] || "the position"}</span>
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-8 space-y-6">
            {/* Interview Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-center">
              <div className="bg-accent/30 rounded-lg p-4">
                <Clock className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="font-semibold">Completed</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(completedAt).toLocaleDateString()} at{" "}
                  {new Date(completedAt).toLocaleTimeString()}
                </p>
              </div>
              
              {score && (
                <div className="bg-success/10 rounded-lg p-4">
                  <Star className="h-6 w-6 text-success mx-auto mb-2" />
                  <p className="font-semibold">Preliminary Score</p>
                  <Badge variant="success" className="text-lg px-3 py-1">
                    {score}/100
                  </Badge>
                </div>
              )}
              
              <div className="bg-primary/10 rounded-lg p-4">
                <MessageSquare className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="font-semibold">Response Time</p>
                <p className="text-sm text-muted-foreground">Within 48 hours</p>
              </div>
            </div>

            {/* AI Feedback */}
            {feedback && (
              <div className="bg-accent/30 rounded-lg p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  Initial AI Feedback
                </h3>
                <p className="text-muted-foreground leading-relaxed">{feedback}</p>
              </div>
            )}

            {/* Anonymous User Conversion CTA */}
            {isAnonymousUser && (
              <Card className="border-primary/50 bg-gradient-to-br from-primary/10 via-primary/5 to-secondary/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserPlus className="h-6 w-6 text-primary" />
                    Create Your Free Account
                  </CardTitle>
                  <CardDescription>
                    Track your applications and get personalized job recommendations
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                      <span>Access all your interview results and feedback</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                      <span>Apply to multiple jobs with one click</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                      <span>Get AI-powered job recommendations based on your skills</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                      <span>Track application status and interview schedules</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                      <span>Receive personalized interview tips and career guidance</span>
                    </li>
                  </ul>
                  <Button 
                    onClick={() => navigate('/auth?returnTo=/dashboard')} 
                    size="lg" 
                    className="w-full"
                    variant="gradient"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Create Free Account - It Takes 30 Seconds
                  </Button>
                  <p className="text-xs text-center text-muted-foreground">
                    No credit card required • Free forever
                  </p>
                </CardContent>
              </Card>
            )}

            {/* What Happens Next */}
            <div className="bg-gradient-to-r from-primary/10 to-secondary/5 border border-primary/20 rounded-xl p-8">
              <h3 className="font-bold text-xl mb-6 text-primary">What happens next?</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary font-semibold text-sm">1</span>
                  </div>
                  <div>
                    <p className="font-medium">Responses Shared with Employer</p>
                    <p className="text-sm text-muted-foreground">
                      Your responses and the specific experiences you shared about your previous employment and applied skills are being assessed
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary font-semibold text-sm">2</span>
                  </div>
                  <div>
                    <p className="font-medium">Human Review</p>
                    <p className="text-sm text-muted-foreground">
                      Our hiring team will review the AI assessment and your interview
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary font-semibold text-sm">3</span>
                  </div>
                  <div>
                    <p className="font-medium">Decision & Next Steps</p>
                    <p className="text-sm text-muted-foreground">
                      You'll receive an email with results and potential next steps within 48 hours
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              {!isAnonymousUser && (
                <Button 
                  onClick={() => navigate("/dashboard")}
                  variant="gradient" 
                  size="lg"
                  className="flex-1"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Track Application Status
                </Button>
              )}
              
              <Button 
                onClick={() => navigate("/jobs")}
                variant="outline" 
                size="lg"
                className="flex-1"
              >
                <Search className="h-4 w-4 mr-2" />
                Explore More Opportunities
              </Button>
              
              <Button 
                onClick={() => navigate("/")}
                variant="ghost" 
                size="lg"
                className="flex-1"
              >
                <Home className="h-4 w-4 mr-2" />
                Return Home
              </Button>
            </div>

            {/* Contact Information */}
            <div className="text-center pt-6 border-t border-border/50">
              <p className="text-sm text-muted-foreground mb-2">
                Have questions about your interview or application?
              </p>
              <p className="text-sm">
                <strong>Email:</strong> support@airecruit.com |{" "}
                <strong>Response time:</strong> Within 2 hours
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default InterviewComplete;