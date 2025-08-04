import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useParams, useNavigate } from "react-router-dom";
import { Clock, Shield, Zap, CheckCircle, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAiSettings } from "@/hooks/useAiSettings";
import Layout from "@/components/Layout";

const Apply = () => {
  const { jobId: rawJobId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { settings: aiSettings } = useAiSettings();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    agreedToTerms: false,
    accommodationNeeded: false
  });

  // Clean the job ID by removing any colon prefix
  const jobId = rawJobId?.replace(/^:/, '') || '';

  console.log('Raw jobId from params:', rawJobId);
  console.log('Cleaned jobId:', jobId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    if (!formData.agreedToTerms) {
      toast({
        title: "Terms Required",
        description: "Please agree to the terms and conditions to continue.",
        variant: "destructive"
      });
      return;
    }

    if (!jobId) {
      toast({
        title: "Invalid Job",
        description: "Job ID is missing or invalid.",
        variant: "destructive"
      });
      return;
    }

    setStep(2);

    try {
      console.log('Submitting application for job ID:', jobId);
      
      // Submit application through API
      const response = await fetch(`https://shfmhmreawwfjbaeiogp.supabase.co/functions/v1/submit-application`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: jobId,
          name: formData.name,
          email: formData.email,
          accommodationNeeded: formData.accommodationNeeded
        })
      });

      const result = await response.json();
      console.log('API response:', result);

      if (!result.success) {
        throw new Error(result.error || 'Failed to submit application');
      }

      toast({
        title: "Application Submitted!",
        description: result.message,
        variant: "default"
      });

      // Navigate to interview scheduled page after delay
      setTimeout(() => {
        navigate(`/interview-scheduled/${jobId}`, { 
          state: { 
            applicantName: formData.name, 
            email: formData.email,
            applicationId: result.applicationId,
            interviewReady: result.interviewReady
          } 
        });
      }, 2000);

    } catch (error) {
      console.error('Error submitting application:', error);
      toast({
        title: "Submission Failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
      setStep(1); // Go back to form
    }
  };

  const jobTitles: { [key: string]: string } = {
    "2a8dbc42-9f39-4bdd-a2e5-96c313d820ae": "Senior Frontend Developer",
    "1b2c3d4e-5f6g-7h8i-9j0k-1l2m3n4o5p6q": "AI/ML Engineer",
    "9c8b7a6f-5e4d-3c2b-1a09-8f7e6d5c4b3a": "Product Manager",
    "7f8e9d0c-1b2a-3948-5768-9f8e7d6c5b4a": "UX/UI Designer",
    "5d6c7b8a-9f0e-1d2c-3b4a-5968778695a4": "DevOps Engineer"
  };

  const currentJobTitle = jobTitles[jobId] || "Unknown Position";
  
  // Get dynamic interview duration or fallback to default
  const interviewDuration = aiSettings?.interview_duration || 20;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 sm:mb-2 gap-2">
            <h1 className="text-xl sm:text-2xl font-bold leading-tight">Apply for {currentJobTitle}</h1>
            <div className="text-sm text-muted-foreground">Step {step} of 2</div>
          </div>
          <Progress value={step * 50} className="h-2" />
        </div>

        {step === 1 && (
          <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Application Form */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Quick Application
                </CardTitle>
                <CardDescription>
                  Just your basic information to get started with our AI interview process.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter your email address"
                      required
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="accommodation"
                        checked={formData.accommodationNeeded}
                        onCheckedChange={(checked) => 
                          setFormData({ ...formData, accommodationNeeded: checked as boolean })
                        }
                      />
                      <Label htmlFor="accommodation" className="text-sm">
                        I need accommodations for the interview process
                      </Label>
                    </div>

                    <div className="flex items-start space-x-2">
                      <Checkbox
                        id="terms"
                        checked={formData.agreedToTerms}
                        onCheckedChange={(checked) => 
                          setFormData({ ...formData, agreedToTerms: checked as boolean })
                        }
                        required
                      />
                      <Label htmlFor="terms" className="text-sm leading-5">
                        I agree to the terms and conditions, including the AI interview process, 
                        wage details, and start date requirements. I understand that a response 
                        will be provided within 48 hours.
                      </Label>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" size="lg" variant="gradient">
                    Submit Application
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Process Information */}
            <div className="space-y-6">
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-primary">What Happens Next?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-primary font-semibold text-sm">1</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">AI Interview Invitation</h3>
                      <p className="text-sm text-muted-foreground">
                        You'll receive an email with your personalized AI interview link within 24 hours.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-primary font-semibold text-sm">2</span>
                    </div>
                     <div>
                       <h3 className="font-semibold">Complete AI Interview</h3>
                       <p className="text-sm text-muted-foreground">
                         Take the {interviewDuration}-minute automated interview at your convenience. Available 24/7.
                       </p>
                     </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-primary font-semibold text-sm">3</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">Fast Response</h3>
                      <p className="text-sm text-muted-foreground">
                        Receive your interview results and next steps within 48 hours.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-success" />
                    Privacy & Security
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>• Your data is encrypted and securely stored</p>
                  <p>• AI assessment tools comply with employment regulations</p>
                  <p>• Equal opportunity evaluation process</p>
                  <p>• Interview recordings are confidential</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Interview Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>• Duration: ~{interviewDuration} minutes</p>
                  <p>• Format: Scripted questions + your questions</p>
                  <p>• Requirements: {aiSettings?.voice_enabled ? 'Webcam and microphone' : 'Webcam (voice optional)'}</p>
                  <p>• Available: 24/7, link doesn't expire</p>
                  <p>• Objective scoring based on skills and responses</p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {step === 2 && (
          <Card className="max-w-2xl mx-auto shadow-lg">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-success" />
              </div>
              <CardTitle className="text-2xl">Application Submitted!</CardTitle>
              <CardDescription>
                Thank you for your interest. We're processing your application now.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <div className="bg-accent/30 rounded-lg p-6">
                <h3 className="font-semibold mb-2">What's happening now:</h3>
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-3 text-muted-foreground">Generating your personalized AI interview...</span>
                </div>
              </div>
              
              <div className="text-left space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-success" />
                  <span>Application received and validated</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating personalized interview questions</span>
                </div>
                <div className="flex items-center gap-3 opacity-50">
                  <Clock className="h-5 w-5" />
                  <span>Email invitation will be sent within 24 hours</span>
                </div>
              </div>

              <Button 
                variant="outline" 
                onClick={() => navigate("/jobs")}
                className="w-full"
              >
                Browse More Opportunities
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Apply;
