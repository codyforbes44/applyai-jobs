import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation, useParams, Link } from "react-router-dom";
import { Calendar, Clock, Video, CheckCircle, MessageSquare, Lightbulb } from "lucide-react";
import Layout from "@/components/Layout";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/ui/responsive";

const InterviewScheduled = () => {
  const { jobId } = useParams();
  const location = useLocation();
  const { applicantName, email, applicationId, interviewReady } = location.state || { 
    applicantName: "Candidate", 
    email: "your.email@example.com",
    applicationId: null,
    interviewReady: true
  };

  const jobTitles: { [key: string]: string } = {
    "1": "Senior Software Engineer at TechCorp Inc.",
    "2": "Product Manager at Innovation Labs"
  };

  return (
    <Layout>
      <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
        {/* Enhanced Success Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
            <CheckCircle className="h-10 w-10 sm:h-12 sm:w-12 text-success" />
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3 sm:mb-4">
            AI Interview Ready!
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
            Hello <span className="font-semibold text-primary">{applicantName}</span>, your personalized AI interview experience is prepared and waiting
          </p>
        </div>

        <ResponsiveGrid cols={{ mobile: 1, desktop: 3 }} gap="md">
          {/* Main Interview Card */}
          <div className="lg:col-span-2">
            <Card className="shadow-2xl border-primary/20 bg-gradient-to-br from-background to-primary/5">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10 border-b">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                     <CardTitle className="text-xl sm:text-2xl">{jobTitles[jobId || "1"]}</CardTitle>
                     <CardDescription className="text-sm sm:text-base mt-2 font-medium">
                       Next-Generation AI Interview • Estimated Duration: 40 minutes
                       {!interviewReady && <span className="text-orange-600 font-semibold"> • Under Review</span>}
                     </CardDescription>
                  </div>
                   <Badge variant="default" className={`px-3 py-1 self-start sm:self-auto ${interviewReady ? "bg-success text-success-foreground" : "bg-orange-500 text-white"}`}>
                     {interviewReady ? "Ready to Start" : "Under Review"}
                   </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-6">
                   {/* Interview Details */}
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="font-medium">Available</p>
                        <p className="text-sm text-muted-foreground">24/7 - Start anytime</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="font-medium">Duration</p>
                        <p className="text-sm text-muted-foreground">~40 minutes</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Video className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="font-medium">Format</p>
                        <p className="text-sm text-muted-foreground">Video + Audio</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <MessageSquare className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="font-medium">Response Time</p>
                        <p className="text-sm text-muted-foreground">Within 48 hours</p>
                      </div>
                    </div>
                  </div>

                  {/* What to Expect */}
                  <div className="bg-gradient-to-r from-accent/30 to-primary/10 rounded-xl p-4 sm:p-6">
                    <h3 className="font-bold text-base sm:text-lg mb-4 flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
                      Advanced AI Interview Features
                    </h3>
                    <ul className="space-y-3 text-sm text-muted-foreground">
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span>Personalized questions generated by AI based on the specific role requirements</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span>Real-time voice conversation with advanced speech recognition</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span>Comprehensive evaluation covering technical skills, communication, and cultural fit</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span>Bias-free assessment using objective AI scoring algorithms</span>
                      </li>
                    </ul>
                  </div>

                   {/* Enhanced CTA Button */}
                   <div className="text-center pt-4 sm:pt-6">
                     {interviewReady ? (
                       <Button 
                         size="lg" 
                         className="w-full sm:w-auto px-8 sm:px-12 py-4 text-base sm:text-lg bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 min-h-[44px]"
                         asChild
                       >
                         <Link 
                           to={`/interview/${jobId}`}
                           state={{ applicationId }}
                         >
                           Start AI Interview Now
                         </Link>
                       </Button>
                     ) : (
                       <div className="text-center">
                         <Button size="lg" variant="outline" disabled className="w-full sm:w-auto px-8 min-h-[44px]">
                           Interview Under Review
                         </Button>
                         <p className="text-sm text-muted-foreground mt-2">
                           We're reviewing your application. You'll be notified when the interview is ready.
                         </p>
                       </div>
                     )}
                     <p className="text-sm text-muted-foreground mt-2">
                       This link doesn't expire - start when you're ready
                     </p>
                   </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4 sm:space-y-6">
            {/* Preparation Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preparation Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <span>Test your camera and microphone</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <span>Find a quiet, well-lit space</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <span>Have your questions ready</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <span>Use Google Chrome for best experience</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <span>Keep your phone on silent</span>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>If you need accommodations or have technical issues:</p>
                <div className="space-y-2">
                  <p><strong>Email:</strong> support@aiapply.dev</p>
                  <p><strong>Response time:</strong> Within 2 hours</p>
                </div>
                <p className="text-xs">
                  Technical support available 24/7 for interview assistance.
                </p>
              </CardContent>
            </Card>

            {/* Email Confirmation */}
            <Card className="border-success/30 bg-success/5">
              <CardHeader>
                <CardTitle className="text-lg text-success">Email Sent</CardTitle>
              </CardHeader>
              <CardContent className="text-sm">
                <p className="text-muted-foreground">
                  A confirmation email with your interview link has been sent to:
                </p>
                <p className="font-medium mt-2 break-all">{email}</p>
              </CardContent>
            </Card>
          </div>
        </ResponsiveGrid>
      </ResponsiveContainer>
    </Layout>
  );
};

export default InterviewScheduled;
