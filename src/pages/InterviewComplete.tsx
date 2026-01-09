import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Star, MessageSquare, Home, Search, UserPlus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/ui/responsive";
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
      <ResponsiveContainer maxWidth="lg" padding="lg" className="py-6 sm:py-8">
        <Card className="shadow-xl">
          <CardHeader className="text-center bg-gradient-to-r from-success/10 to-success/5 border-b px-4 sm:px-6 py-6 sm:py-8">
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <CheckCircle className="h-8 w-8 sm:h-12 sm:w-12 text-success" />
            </div>
            <CardTitle className="text-2xl sm:text-4xl text-success mb-2">Interview Complete!</CardTitle>
            <CardDescription className="text-base sm:text-xl">
              Thank you for completing your AI interview for <span className="font-semibold">{jobTitles[jobId] || "the position"}</span>
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-4 sm:p-8 space-y-6">
            {/* Interview Summary */}
            <ResponsiveGrid 
              cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }} 
              gap="sm" 
              className="text-center"
            >
              <div className="bg-accent/30 rounded-lg p-4">
                <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-primary mx-auto mb-2" />
                <p className="font-semibold text-sm sm:text-base">Completed</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {new Date(completedAt).toLocaleDateString()} at{" "}
                  {new Date(completedAt).toLocaleTimeString()}
                </p>
              </div>
              
              {score && (
                <div className="bg-success/10 rounded-lg p-4">
                  <Star className="h-5 w-5 sm:h-6 sm:w-6 text-success mx-auto mb-2" />
                  <p className="font-semibold text-sm sm:text-base">Preliminary Score</p>
                  <Badge variant="success" className="text-base sm:text-lg px-3 py-1">
                    {score}/100
                  </Badge>
                </div>
              )}
              
              <div className="bg-primary/10 rounded-lg p-4">
                <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-primary mx-auto mb-2" />
                <p className="font-semibold text-sm sm:text-base">Response Time</p>
                <p className="text-xs sm:text-sm text-muted-foreground">Within 48 hours</p>
              </div>
            </ResponsiveGrid>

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
                    className="w-full min-h-[48px] active:scale-[0.98] transition-transform"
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
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-6">
              {!isAnonymousUser && (
                <Button 
                  onClick={() => navigate("/dashboard")}
                  variant="gradient" 
                  size="lg"
                  className="flex-1 min-h-[48px] active:scale-[0.98] transition-transform"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Track Application Status
                </Button>
              )}
              
              <Button 
                onClick={() => navigate("/jobs")}
                variant="outline" 
                size="lg"
                className="flex-1 min-h-[48px] active:scale-[0.98] transition-transform"
              >
                <Search className="h-4 w-4 mr-2" />
                Explore More Opportunities
              </Button>
              
              <Button 
                onClick={() => navigate("/")}
                variant="ghost" 
                size="lg"
                className="flex-1 min-h-[48px] active:scale-[0.98] transition-transform"
              >
                <Home className="h-4 w-4 mr-2" />
                Return Home
              </Button>
            </div>

            {/* Contact Information */}
            <div className="text-center pt-6 border-t border-border/50">
              <p className="text-xs sm:text-sm text-muted-foreground mb-2">
                Have questions about your interview or application?
              </p>
              <p className="text-xs sm:text-sm">
                <strong>Email:</strong> support@aiapply.dev |{" "}
                <strong>Response time:</strong> Within 2 hours
              </p>
            </div>
          </CardContent>
        </Card>
      </ResponsiveContainer>
    </Layout>
  );
};

export default InterviewComplete;